$port = 5500
$root = "c:\Users\Lenovo\Desktop\v77asiaserver"

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Output "Server started at http://localhost:$port/"

function Write-Json($context, $obj) {
  $json = ConvertTo-Json $obj -Depth 5
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
  $context.Response.ContentType = 'application/json'
  $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $context.Response.OutputStream.Close()
}

try {
  while ($true) {
    $context = $listener.GetContext()
    $request = $context.Request
    $path = $request.Url.LocalPath

    # Endpoint API KYC
    if ($path -eq '/api/kyc' -and $request.HttpMethod -eq 'POST') {
      try {
        $reader = New-Object System.IO.StreamReader($request.InputStream)
        $body = $reader.ReadToEnd()
        $data = $body | ConvertFrom-Json

        $saveDir = Join-Path $root 'data/kyc-submissions'
        if (-not (Test-Path $saveDir)) { New-Item -ItemType Directory -Path $saveDir | Out-Null }

        $id = [Guid]::NewGuid().ToString()
        $jsonPath = Join-Path $saveDir ("$id.json")

        # Simpan JSON mentah
        [System.IO.File]::WriteAllText($jsonPath, $body)

        # Optional: ekstrak dan simpan file base64 sebagai svg/png jika diperlukan
        # (di sini kita tetap menyimpan di JSON saja untuk kesederhanaan)

        Write-Json $context @{ status = 'ok'; id = $id }
      }
      catch {
        $context.Response.StatusCode = 500
        Write-Json $context @{ status = 'error'; message = 'failed to save' }
      }
      continue
    }

    # Static file serving
    $localPath = $path.TrimStart('/')
    if ([string]::IsNullOrWhiteSpace($localPath)) { $localPath = 'index.html' }

    $filePath = Join-Path $root $localPath

    if (Test-Path $filePath -PathType Container) { $filePath = Join-Path $filePath 'index.html' }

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