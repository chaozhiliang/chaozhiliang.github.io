$ErrorActionPreference = 'Stop'

$root = [IO.Path]::GetFullPath($PSScriptRoot).TrimEnd('\') + '\'
$port = 4174
$listener = $null

while ($null -eq $listener -or -not $listener.IsListening) {
    $candidate = $null
    try {
        $candidate = New-Object System.Net.HttpListener
        $candidate.Prefixes.Add("http://127.0.0.1:$port/")
        $candidate.Start()
        $listener = $candidate
    } catch {
        if ($candidate) { try { $candidate.Close() } catch {} }
        $port++
        if ($port -gt 4190) {
            throw 'No available local port found between 4174 and 4190.'
        }
    }
}

$mime = @{
    '.html' = 'text/html; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.js'   = 'text/javascript; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
    '.jpg'  = 'image/jpeg'
    '.jpeg' = 'image/jpeg'
    '.png'  = 'image/png'
    '.mp4'  = 'video/mp4'
    '.svg'  = 'image/svg+xml'
}

Write-Host "Local website: http://127.0.0.1:$port/index.html?lang=en" -ForegroundColor Green
Write-Host 'Keep this PowerShell window open. Press Ctrl+C to stop the server.'

try {
    while ($listener.IsListening) {
        try { $context = $listener.GetContext() } catch { break }
        try {
            $requestPath = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath)
            if ($requestPath -eq '/') { $requestPath = '/index.html' }
            $relative = $requestPath.TrimStart('/') -replace '/', '\'
            $file = [IO.Path]::GetFullPath((Join-Path $root $relative))

            if (-not $file.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $file -PathType Leaf)) {
                $context.Response.StatusCode = 404
                $bytes = [Text.Encoding]::UTF8.GetBytes('Not found')
            } else {
                $bytes = [IO.File]::ReadAllBytes($file)
                $ext = [IO.Path]::GetExtension($file).ToLowerInvariant()
                if ($mime.ContainsKey($ext)) { $context.Response.ContentType = $mime[$ext] }
            }

            $context.Response.ContentLength64 = $bytes.Length
            try { $context.Response.OutputStream.Write($bytes, 0, $bytes.Length) } catch {}
        } catch {
            try { $context.Response.StatusCode = 500 } catch {}
        } finally {
            try { $context.Response.Close() } catch {}
        }
    }
} finally {
    if ($listener) { $listener.Stop(); $listener.Close() }
}
