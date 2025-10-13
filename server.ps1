$port = 5500
$root = "c:\Users\Lenovo\Desktop\v77asiaserver"

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Output "Server started at http://localhost:$port/"

try {
  while ($true) {
    $context = $listener.GetContext()
    $request = $context.Request
    $localPath = $request.Url.LocalPath.TrimStart('/')

    if ([string]::IsNullOrWhiteSpace($localPath)) {
      $localPath = 'index.html'
    }

    $filePath = Join-Path $root $localPath

    if (Test-Path $filePath -PathType Container) {
      $filePath = Join-Path $filePath 'index.html'
    }

    if (-not (Test-Path $filePath)) {
      $context.Response.StatusCode = 404
      $bytes = [System.Text.Encoding]::UTF8.GetBytes('Not Found')
      $context.Response.ContentType = 'text/plain'
      $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
      $context.Response.OutputStream.Close()
      continue
    }

    $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
    $contentType = 'application/octet-stream'
    switch ($ext) {
      '.html' { $contentType = 'text/html' }
      '.css'  { $contentType = 'text/css' }
      '.js'   { $contentType = 'application/javascript' }
      '.svg'  { $contentType = 'image/svg+xml' }
      '.json' { $contentType = 'application/json' }
      '.txt'  { $contentType = 'text/plain' }
    }

    $bytes = [System.IO.File]::ReadAllBytes($filePath)
    $context.Response.ContentType = $contentType
    $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    $context.Response.OutputStream.Close()
  }
}
finally {
  $listener.Stop()
  $listener.Close()
}