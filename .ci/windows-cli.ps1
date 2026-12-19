# Run from a trusted repo root on Windows x64 with Go 1.26+ and Node 22+.
# This runs the actual README snippets. Only the network and browser are mocked.
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false  # The unfinished lab exits 1.
$repo = (Get-Location).Path
$docs = Get-Content -LiteralPath cli/README.md -Raw -Encoding UTF8
$blocks = [regex]::Matches($docs, '(?ms)^```powershell\r?\n(.*?)^```\r?$')
$install = [scriptblock]::Create($blocks[0].Groups[1].Value)
$reopen = [scriptblock]::Create($blocks[1].Groups[1].Value)
$play = [scriptblock]::Create($blocks[2].Groups[1].Value)
$work = Join-Path $env:TEMP ('ftl smoke #1 ' + [guid]::NewGuid().ToString('N'))
$saved = @{}
foreach ($key in 'LOCALAPPDATA','TEMP','TMP','FTL_HOME','GOTOOLCHAIN','GOPROXY','CGO_ENABLED') {
    $saved[$key] = [Environment]::GetEnvironmentVariable($key)
}
function Invoke-WebRequest {
    [CmdletBinding()]
    param([switch]$UseBasicParsing, [string]$Uri, [string]$OutFile)
    if ($Uri -ceq "$origin/$archive") { Copy-Item -LiteralPath $archive -Destination $OutFile }
    elseif ($Uri -ceq "$origin/checksums.txt") { Set-Content -LiteralPath $OutFile -Encoding ASCII -Value "$digest  $archive" }
    else { throw "Unexpected download $Uri" }
}
function Start-Process([string]$FilePath) {
    if (!(Test-Path -LiteralPath $FilePath -PathType Leaf)) { throw "Missing HTML $FilePath" }
    $script:opened = $FilePath
}
$null = New-Item -ItemType Directory -Path $work
Push-Location -LiteralPath $work
try {
    $env:GOTOOLCHAIN = 'local'
    $env:GOPROXY = 'off'
    $env:CGO_ENABLED = '0'
    $env:LOCALAPPDATA = $work
    $env:TEMP = $env:TMP = (New-Item -ItemType Directory -Path 'Temp #1').FullName
    $env:FTL_HOME = Join-Path $work 'Personal'
    go -C (Join-Path $repo 'cli') build -trimpath -o (Join-Path $work 'ftl.exe') ./cmd/ftl
    if ($LASTEXITCODE -ne 0) { throw 'Go build failed' }
    $build = .\ftl.exe version --json | ConvertFrom-Json
    if ($build.platform -ne 'windows/amd64') { throw 'Expected a Windows x64 build' }
    $archive = "ftl_$($build.version)_windows_amd64.zip"
    $origin = "https://github.com/itsHabib/free-to-learn/releases/download/v$($build.version)"
    Compress-Archive -LiteralPath .\ftl.exe -DestinationPath $archive
    Remove-Item -LiteralPath .\ftl.exe
    $digest = '0' * 64
    try { & $install; throw 'Bad checksum accepted' }
    catch { if ($_.Exception.Message -notlike 'Checksum failed for *') { throw } }
    if (Test-Path 'Programs\FreeToLearn\*') { throw 'Partial install after bad checksum' }
    $digest = (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant()
    $log = (. $install) -join "`n"
    if ($LASTEXITCODE -or $log -notmatch 'windows/amd64' -or $log -notmatch 'Keep the encore selected') { throw $log }
    try { & $install; throw 'Existing install overwritten' }
    catch { if ($_.Exception.Message -notlike 'Already present.*') { throw } }
    if (Get-ChildItem -LiteralPath $env:TEMP -Filter 'ftl-*') { throw 'Download files left behind' }
    Remove-Item Alias:ftl
    Remove-Variable ftl
    . $reopen | Out-Null
    if ($LASTEXITCODE -or (Get-Alias ftl).Definition -ne $ftl -or $env:FTL_HOME -ne (Join-Path $work 'FreeToLearn\Agent')) { throw 'New shell setup failed' }
    . $play
    if ($script:opened -ne '.\Encore demo\index.html') { throw 'Expected the local example' }
    node '.\Encore demo\check.mjs'
    if ($LASTEXITCODE) { throw 'Setlist failed' }
    $health = ftl doctor --json | ConvertFrom-Json
    if ($LASTEXITCODE -or !$health.healthy -or $health.hashes_verified -ne 66) { throw 'Check the Node runtime and LF lab files' }
    $git = ftl play git --no-open
    if ($LASTEXITCODE -or $git -ne 'https://freetolearn.world/git-github.html') { throw 'Wrong Git course' }
    $guide = ftl play agent-team --lang zh-Hans --no-open
    if ($LASTEXITCODE -or $guide -ne 'https://freetolearn.world/learn/agent-team/zh-Hans/01.html') { throw 'Wrong practice guide' }
    $lab = "Sam's lab #1"
    $steps = (ftl jam agent-team --case 1 --dir $lab) -join "`n"
    if ($LASTEXITCODE) { throw 'Lab creation failed' }
    $path = (Resolve-Path -LiteralPath $lab).Path
    $command = "ftl verify --dir '" + $path.Replace("'", "''") + "'"
    if (!$steps.Contains($command)) { throw 'Verification hint does not preserve the workspace path' }
    $result = ftl verify --dir $path --json | ConvertFrom-Json
    if ($LASTEXITCODE -ne 1 -or !$result.tamper_verified -or $result.passed_count -ne 2 -or $result.failed_count -ne 2) { throw "Wrong starter outcome $($result.message)" }
    # A successful final native call clears the expected status 1 for Actions.
    $current = ftl version --json | ConvertFrom-Json
    if ($LASTEXITCODE -or $current.version -ne $build.version) { throw 'Wrong installed version' }
    if (Test-Path 'Personal') { throw 'Personal progress changed' }
    Write-Host "Windows CLI $($build.version) passed the offline smoke test"
} finally {
    Pop-Location
    foreach ($key in $saved.Keys) { [Environment]::SetEnvironmentVariable($key, $saved[$key]) }
    Remove-Item -LiteralPath $work -Force -Recurse
}
