$ErrorActionPreference = "Stop"
$companion = Join-Path $PSScriptRoot ".."
$log = Join-Path $env:RUNNER_TEMP "talqerin-companion-server.log"
$err = Join-Path $env:RUNNER_TEMP "talqerin-companion-server.err"

Remove-Item $log,$err -Force -ErrorAction SilentlyContinue
$env:TALQERIN_COMPANION_NO_OPEN = "1"
$process = $null

function Invoke-LocalRequest {
  param(
    [Parameter(Mandatory=$true)][string]$Method,
    [Parameter(Mandatory=$true)][string]$Uri,
    [hashtable]$Headers = @{},
    [string]$Body = $null
  )
  $requestArgs = @{
    Method = $Method
    Uri = $Uri
    Headers = $Headers
    UseBasicParsing = $true
    TimeoutSec = 8
    SkipHttpErrorCheck = $true
  }
  if ($null -ne $Body) {
    $requestArgs.ContentType = "application/json"
    $requestArgs.Body = $Body
  }
  $response = Invoke-WebRequest @requestArgs
  return [int]$response.StatusCode
}

try {
  $process = Start-Process -FilePath (Get-Command node).Source -ArgumentList "server.mjs" -WorkingDirectory $companion -PassThru -WindowStyle Hidden -RedirectStandardOutput $log -RedirectStandardError $err

  $base = $null
  $deadline = (Get-Date).AddSeconds(15)
  while ((Get-Date) -lt $deadline -and -not $base) {
    if ($process.HasExited) {
      $details = if (Test-Path $err) { Get-Content $err -Raw } else { "" }
      throw "Local Companion exited before starting. $details"
    }
    if (Test-Path $log) {
      $content = Get-Content $log -Raw
      if ($content -match 'Local-only server: (http://127\.0\.0\.1:\d+/)') {
        $base = $Matches[1].TrimEnd("/")
      }
    }
    if (-not $base) { Start-Sleep -Milliseconds 150 }
  }
  if (-not $base) { throw "Local Companion did not publish a loopback URL in 15 seconds." }

  $parsed = [Uri]$base
  if ($parsed.Host -ne "127.0.0.1") { throw "Companion URL is not a literal loopback address." }
  $port = $parsed.Port
  $listener = Get-NetTCPConnection -LocalPort $port -State Listen | Select-Object -First 1
  if (-not $listener -or $listener.LocalAddress -ne "127.0.0.1") {
    throw "Companion listener is not bound exclusively to 127.0.0.1."
  }

  $homeStatus = Invoke-LocalRequest -Method GET -Uri "$base/"
  if ($homeStatus -ne 200) { throw "Local UI returned HTTP $homeStatus." }

  $bootstrap = Invoke-RestMethod -Method GET -Uri "$base/api/bootstrap" -TimeoutSec 8
  if (-not $bootstrap.token -or $bootstrap.token.Length -ne 64) { throw "Session token was not issued correctly." }
  if (-not $bootstrap.nodeReady) { throw "CI Node runtime unexpectedly failed the Companion engine check." }

  $origin = @{ Origin = $base }
  $tokenHeaders = @{
    Origin = $base
    "X-TALQERIN-TOKEN" = $bootstrap.token
    "Sec-Fetch-Site" = "same-origin"
  }

  $wrongHostHeaders = @{
    Host = "evil.example"
    Origin = $base
    "X-TALQERIN-TOKEN" = $bootstrap.token
  }
  $wrongHostStatus = Invoke-LocalRequest -Method POST -Uri "$base/api/browser/targets" -Headers $wrongHostHeaders -Body "{}"
  if ($wrongHostStatus -ne 421) { throw "Wrong Host was not rejected (HTTP $wrongHostStatus)." }

  $unauthorizedStatus = Invoke-LocalRequest -Method POST -Uri "$base/api/browser/targets" -Headers $origin -Body "{}"
  if ($unauthorizedStatus -ne 403) { throw "POST without session token was not rejected (HTTP $unauthorizedStatus)." }

  $missingOriginStatus = Invoke-LocalRequest -Method POST -Uri "$base/api/browser/targets" -Headers @{ "X-TALQERIN-TOKEN" = $bootstrap.token } -Body "{}"
  if ($missingOriginStatus -ne 403) { throw "POST without Origin was not rejected (HTTP $missingOriginStatus)." }

  $foreignOriginStatus = Invoke-LocalRequest -Method POST -Uri "$base/api/browser/targets" -Headers @{
    Origin = "http://evil.example"
    "X-TALQERIN-TOKEN" = $bootstrap.token
  } -Body "{}"
  if ($foreignOriginStatus -ne 403) { throw "Foreign Origin was not rejected (HTTP $foreignOriginStatus)." }

  $crossSiteStatus = Invoke-LocalRequest -Method POST -Uri "$base/api/browser/targets" -Headers @{
    Origin = $base
    "X-TALQERIN-TOKEN" = $bootstrap.token
    "Sec-Fetch-Site" = "cross-site"
  } -Body "{}"
  if ($crossSiteStatus -ne 403) { throw "Cross-site Fetch Metadata was not rejected (HTTP $crossSiteStatus)." }

  $authorizedStatus = Invoke-LocalRequest -Method POST -Uri "$base/api/browser/targets" -Headers $tokenHeaders -Body "{}"
  if ($authorizedStatus -ne 400) {
    throw "Authorized API request did not reach the expected 'browser not started' validation (HTTP $authorizedStatus)."
  }

  $downloadPath = "$base/download/00000000-0000-4000-8000-000000000000/evidence"
  $deniedDownloadStatus = Invoke-LocalRequest -Method GET -Uri $downloadPath -Headers $origin
  if ($deniedDownloadStatus -ne 403) { throw "Artifact download without token was not rejected (HTTP $deniedDownloadStatus)." }

  $missingArtifactStatus = Invoke-LocalRequest -Method GET -Uri $downloadPath -Headers $tokenHeaders
  if ($missingArtifactStatus -ne 404) { throw "Authenticated missing artifact should return 404 (HTTP $missingArtifactStatus)." }

  $foreignBootstrapStatus = Invoke-LocalRequest -Method GET -Uri "$base/api/bootstrap" -Headers @{ Origin = "http://evil.example" }
  if ($foreignBootstrapStatus -ne 403) { throw "Cross-site bootstrap was not rejected (HTTP $foreignBootstrapStatus)." }

  Write-Host "TALQERIN Companion Windows integration checks passed: loopback-only binding, UI, session token, Host, Origin, Fetch Metadata and download authorization."
}
finally {
  if ($process -and -not $process.HasExited) {
    Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
    Wait-Process -Id $process.Id -Timeout 5 -ErrorAction SilentlyContinue
  }
  Remove-Item Env:TALQERIN_COMPANION_NO_OPEN -ErrorAction SilentlyContinue
}
