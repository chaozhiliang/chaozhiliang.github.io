$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot 'assets\content.json'
$destination = Join-Path $PSScriptRoot 'assets\content-local.js'
$content = [System.IO.File]::ReadAllText($source, [System.Text.Encoding]::UTF8)
$null = ConvertFrom-Json -InputObject $content
$output = "window.__SITE_CONTENT__ = $content`n"
if (Test-Path -LiteralPath $destination) {
    $existing = [System.IO.File]::ReadAllText($destination, [System.Text.Encoding]::UTF8)
    if (($existing -replace "`r`n", "`n").TrimEnd("`n") -eq ($output -replace "`r`n", "`n").TrimEnd("`n")) {
        Write-Host 'Local preview content is already current'
        exit 0
    }
}
[System.IO.File]::WriteAllText($destination, $output, [System.Text.UTF8Encoding]::new($false))
Write-Host 'Updated assets/content-local.js'
