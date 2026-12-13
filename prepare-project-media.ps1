param(
    [Parameter(Mandatory = $true)][string]$ProjectSlug,
    [Parameter(Mandatory = $true)][string]$VideoFile,
    [Parameter(Mandatory = $true)][string]$ModelImage,
    [Parameter(Mandatory = $true)][string]$OverviewImage,
    [string]$OutputDirectory = (Join-Path $env:USERPROFILE 'Desktop\1'),
    [string]$FfmpegDirectory,
    [switch]$Overwrite
)

$ErrorActionPreference = 'Stop'
if ($ProjectSlug -notmatch '^[a-z0-9]+(-[a-z0-9]+)*$') {
    throw 'ProjectSlug must use lowercase letters, numbers and hyphens, for example motor-disassembly.'
}

$videoPath = (Resolve-Path -LiteralPath $VideoFile).ProviderPath
$modelPath = (Resolve-Path -LiteralPath $ModelImage).ProviderPath
$overviewPath = (Resolve-Path -LiteralPath $OverviewImage).ProviderPath
$outputPath = [System.IO.Path]::GetFullPath($OutputDirectory)

if ($FfmpegDirectory) {
    $bin = (Resolve-Path -LiteralPath $FfmpegDirectory).ProviderPath
} elseif (Get-Command ffmpeg.exe -ErrorAction SilentlyContinue) {
    $bin = Split-Path (Get-Command ffmpeg.exe).Source
} else {
    $candidates = @(
        (Join-Path $PSScriptRoot 'tools\ffmpeg\bin'),
        (Join-Path $env:USERPROFILE 'AppData\Local\Temp\ffmpeg-portable\ffmpeg-9.1-essentials_build\bin'),
        (Join-Path $env:LOCALAPPDATA 'Temp\ffmpeg-portable\ffmpeg-9.1-essentials_build\bin'),
        (Join-Path $env:TEMP 'ffmpeg-portable\ffmpeg-9.1-essentials_build\bin')
    )
    $bin = $candidates | Where-Object {
        (Test-Path -LiteralPath (Join-Path $_ 'ffmpeg.exe')) -and
        (Test-Path -LiteralPath (Join-Path $_ 'ffprobe.exe'))
    } | Select-Object -First 1
}
if (!$bin) { throw 'FFmpeg and FFprobe were not found. Pass -FfmpegDirectory with the folder containing both EXE files.' }
$ffmpeg = Join-Path $bin 'ffmpeg.exe'
$ffprobe = Join-Path $bin 'ffprobe.exe'
if (!(Test-Path -LiteralPath $ffmpeg) -or !(Test-Path -LiteralPath $ffprobe)) {
    throw "FFmpeg and FFprobe were not found in $bin. Pass -FfmpegDirectory with the folder containing both EXE files."
}
Write-Host "Using FFmpeg from $bin"

function Read-MediaInfo([string]$path) {
    $json = & $ffprobe -v error -show_entries 'format=duration,size:stream=codec_type,width,height,avg_frame_rate:stream_tags=rotate:stream_side_data=rotation' -of json -i $path | Out-String
    if ($LASTEXITCODE -ne 0) { throw "Could not inspect media: $path" }
    return ConvertFrom-Json -InputObject $json
}

$source = Read-MediaInfo $videoPath
$videoStream = @($source.streams | Where-Object { $_.codec_type -eq 'video' })[0]
if (!$videoStream) { throw 'The selected video file has no video stream.' }
$duration = [double]::Parse([string]$source.format.duration, [Globalization.CultureInfo]::InvariantCulture)
if ($duration -le 0) { throw 'The video duration is invalid.' }
$hasAudio = @($source.streams | Where-Object { $_.codec_type -eq 'audio' }).Count -gt 0
$rotation = 0
if ($videoStream.tags -and $videoStream.tags.rotate) { $rotation = [int]$videoStream.tags.rotate }
foreach ($side in @($videoStream.side_data_list)) {
    if ($side -and $null -ne $side.rotation) { $rotation = [int]$side.rotation }
}
$sourceWidth = [int]$videoStream.width
$sourceHeight = [int]$videoStream.height
if ([Math]::Abs($rotation) % 180 -eq 90) {
    $sourceWidth, $sourceHeight = $sourceHeight, $sourceWidth
}

# Leave room below GitHub's 25 MiB browser-upload limit.
$targetBytes = 22 * 1MB
$audioKbps = if ($hasAudio) { 96 } else { 0 }
$videoKbps = [int][Math]::Floor($targetBytes * 8 / $duration / 1000 - $audioKbps - 32)
$videoKbps = [Math]::Min(2500, $videoKbps)
if ($videoKbps -lt 350) {
    throw 'This video is too long for a readable file below 25 MiB. Use another hosting method or provide separate clips.'
}

$maxLong, $maxShort = 1280, 720
if ($videoKbps -lt 550) { $maxLong, $maxShort = 640, 360 }
elseif ($videoKbps -lt 900) { $maxLong, $maxShort = 960, 540 }
$scale = [Math]::Min(1.0, [Math]::Min($maxLong / [Math]::Max($sourceWidth, $sourceHeight), $maxShort / [Math]::Min($sourceWidth, $sourceHeight)))
$width = 2 * [int][Math]::Floor($sourceWidth * $scale / 2)
$height = 2 * [int][Math]::Floor($sourceHeight * $scale / 2)
if ($width -lt 2 -or $height -lt 2) { throw 'The video dimensions are invalid.' }
$videoFilter = "scale=${width}:${height}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2"
$frameRate = [string]$videoStream.avg_frame_rate
if ($frameRate -match '^(\d+)/(\d+)$' -and [int]$Matches[2] -gt 0 -and ([double]$Matches[1] / [double]$Matches[2]) -gt 30) {
    $videoFilter += ',fps=30'
}

$names = @(
    "${ProjectSlug}-cad.png",
    "${ProjectSlug}-overview.jpg",
    "${ProjectSlug}-operation.mp4"
)
New-Item -ItemType Directory -Path $outputPath -Force | Out-Null
foreach ($name in $names) {
    $destination = Join-Path $outputPath $name
    if ((Test-Path -LiteralPath $destination) -and !$Overwrite) {
        throw "Output already exists: $destination. Use -Overwrite only if you intend to replace it."
    }
}

$work = Join-Path $outputPath ('.processing-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
try {
    $modelOutput = Join-Path $work $names[0]
    $overviewOutput = Join-Path $work $names[1]
    $videoOutput = Join-Path $work $names[2]
    $imageFilter = "[0:v]split=2[base][main];[base]scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},boxblur=30:1[bg];[main]scale=${width}:${height}:force_original_aspect_ratio=decrease:flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2[out]"

    Write-Host "Preparing images at ${width}x${height} without stretching or cutting the equipment..."
    & $ffmpeg -y -hide_banner -loglevel error -i $modelPath -filter_complex $imageFilter -map '[out]' -frames:v 1 $modelOutput
    if ($LASTEXITCODE -ne 0) { throw 'Could not prepare the 3D model image.' }
    & $ffmpeg -y -hide_banner -loglevel error -i $overviewPath -filter_complex $imageFilter -map '[out]' -frames:v 1 -q:v 2 $overviewOutput
    if ($LASTEXITCODE -ne 0) { throw 'Could not prepare the overview image.' }

    $passLog = Join-Path $work 'video-pass'
    $firstPass = @('-y', '-hide_banner', '-loglevel', 'error', '-i', $videoPath, '-map', '0:v:0', '-vf', $videoFilter, '-c:v', 'libx264', '-preset', 'fast', '-b:v', "${videoKbps}k", '-pix_fmt', 'yuv420p', '-pass', '1', '-passlogfile', $passLog, '-an', '-f', 'null', 'NUL')
    Write-Host "Compressing video without speeding up or shortening its ${duration}-second playback (pass 1 of 2)..."
    & $ffmpeg @firstPass
    if ($LASTEXITCODE -ne 0) { throw 'Video compression failed in pass 1.' }
    $secondPass = @('-y', '-hide_banner', '-loglevel', 'error', '-i', $videoPath, '-map', '0:v:0')
    if ($hasAudio) { $secondPass += @('-map', '0:a:0') }
    $secondPass += @('-vf', $videoFilter, '-c:v', 'libx264', '-preset', 'fast', '-b:v', "${videoKbps}k", '-pix_fmt', 'yuv420p', '-pass', '2', '-passlogfile', $passLog)
    if ($hasAudio) { $secondPass += @('-c:a', 'aac', '-b:a', '96k') }
    else { $secondPass += '-an' }
    $secondPass += @('-movflags', '+faststart', $videoOutput)
    Write-Host 'Compressing video (pass 2 of 2)...'
    & $ffmpeg @secondPass
    if ($LASTEXITCODE -ne 0) { throw 'Video compression failed in pass 2.' }

    $result = Read-MediaInfo $videoOutput
    $resultDuration = [double]::Parse([string]$result.format.duration, [Globalization.CultureInfo]::InvariantCulture)
    $resultSize = (Get-Item -LiteralPath $videoOutput).Length
    if ([Math]::Abs($resultDuration - $duration) -gt 0.15) { throw "Output duration changed: $duration to $resultDuration seconds." }
    if ($resultSize -gt 25 * 1MB) { throw 'Output video exceeds GitHub browser upload limit (25 MiB).' }

    foreach ($name in $names) {
        Copy-Item -LiteralPath (Join-Path $work $name) -Destination (Join-Path $outputPath $name) -Force
    }
    Write-Host "Ready for upload to GitHub assets/ (video: $([Math]::Round($resultSize / 1MB, 1)) MiB, duration: $resultDuration seconds):"
    foreach ($name in $names) { Write-Host "  $(Join-Path $outputPath $name)" }
} finally {
    Get-ChildItem -LiteralPath $work -File | Remove-Item -Force
    Remove-Item -LiteralPath $work -Force
}
