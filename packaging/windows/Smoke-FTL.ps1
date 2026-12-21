#requires -Version 5.1
# Runs the supplied local Studio ZIP. Check both scripts against trusted hashes first.
param(
    [Parameter(Mandatory)][string] $Archive,
    [Parameter(Mandatory)][ValidatePattern('^[0-9a-fA-F]{64}$')][string] $Sha256
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$installer = Join-Path $PSScriptRoot 'Install-FTL.ps1'
$oldLocal = $env:LOCALAPPDATA
$oldHome = $env:FTL_HOME
$temp = Join-Path ([IO.Path]::GetTempPath()) ("FTL rehearsal " + [guid]::NewGuid())
Add-Type -AssemblyName System.Net.Http

function Read-PlayerLine([Diagnostics.Process] $Player, [string] $Pattern) {
    for ($i = 0; $i -lt 8; $i++) {
        $pending = $Player.StandardOutput.ReadLineAsync()
        if (-not $pending.Wait(10000)) { throw "Timed out waiting for $Pattern" }
        $line = $pending.Result
        if ($null -eq $line) { throw 'Player exited before the requested reading.' }
        if ($line -match $Pattern) { return $line }
    }
    throw "Missing player output matching $Pattern"
}

function Test-BrowserLab([string] $Exe, [string] $Lab, [string] $Experiment) {
    if ($Lab -notin 'ocean', 'workshop', 'living-coast', 'replay-booth', 'school', 'agent-team', 'interface-studio', 'examples', 'library', 'post', 'dispatch', 'reply', 'soundcheck', 'spotlight', 'midnight', 'cinema', 'parade', 'updraft', 'git', 'jobs', 'algo', 'kids', 'river', 'arena', 'algo-thinking') {
        throw "Unknown Studio lab $Lab"
    }
    $player = [Diagnostics.Process]::new()
    $player.StartInfo.FileName = $Exe
    $player.StartInfo.Arguments = "play $Lab --no-open"
    if ($Lab -eq 'ocean') {
        $player.StartInfo.Arguments += ' --experiment "' + $Experiment + '"'
    }
    $player.StartInfo.UseShellExecute = $false
    $player.StartInfo.RedirectStandardOutput = $true
    $player.StartInfo.CreateNoWindow = $true
    $handler = [Net.Http.HttpClientHandler]::new()
    $handler.UseProxy = $false
    $handler.AllowAutoRedirect = $false
    $client = [Net.Http.HttpClient]::new($handler)
    $client.Timeout = [TimeSpan]::FromSeconds(10)
    $started = $false
    try {
        $started = $player.Start()
        if (-not $started) { throw "Could not start $Lab" }
        $url = Read-PlayerLine $player '^http://127\.0\.0\.1:\d+/[a-zA-Z0-9._/-]*\?ftl=1(#(dispatch|git|jobs))?$'
        if ($Lab -in 'git', 'jobs' -and ([uri] $url).Fragment -ne "#$Lab") {
            throw "Player did not open the requested $Lab lesson."
        }
        $base = ([uri] $url).GetLeftPart([UriPartial]::Authority)
        $page = $client.GetStringAsync($url).GetAwaiter().GetResult()
        if ($page -notmatch '<html\b|<!doctype html') { throw "No HTML page for $Lab" }
        if ($Lab -eq 'ocean') {
            $body = $client.GetStringAsync("$base/__ftl/experiment").GetAwaiter().GetResult()
            if ($body -cne [IO.File]::ReadAllText($Experiment)) { throw 'Experiment did not load.' }
            $client.DefaultRequestHeaders.Add('Origin', $base)
            $event = '{"track":"jump","timeMs":400,"launch":2.45,"lane":0,"point":"base"}'
            $content = [Net.Http.StringContent]::new($event, [Text.Encoding]::UTF8, 'application/json')
            $reply = $client.PostAsync("$base/__ftl/measure", $content).GetAwaiter().GetResult()
            if ([int] $reply.StatusCode -ne 204) { throw 'Ocean reading was rejected.' }
            $reading = Read-PlayerLine $player '^Jump 400ms .*base@400ms -2\.4cm .*return 2\.00m .*clip$'
            Write-Output $reading
        }
        Write-Output "Opened $Lab on loopback."
    } finally {
        $client.Dispose()
        if ($started -and -not $player.HasExited) {
            $player.Kill()
            $player.WaitForExit()
        }
        $player.Dispose()
    }
}

[void][IO.Directory]::CreateDirectory($temp)
try {
    # Only the rehearsal and its children see these temporary profile paths.
    $env:LOCALAPPDATA = Join-Path $temp 'Local AppData'
    $env:FTL_HOME = Join-Path $temp 'Practice progress'
    $installed = Join-Path $env:LOCALAPPDATA 'Programs\FTL Studio'
    $exe = Join-Path $installed 'ftl.exe'
    $experiment = Join-Path $temp 'experiment.json'
    $edit = '{"launch":2.45,"lane":0,"point":"base"}'
    [IO.File]::WriteAllText($experiment, $edit)
    & $installer -Archive $Archive -Sha256 $Sha256 | Out-Null
    $manifest = Get-Content -LiteralPath (Join-Path $installed 'studio.json') -Raw | ConvertFrom-Json
    $version = & $exe version --json | ConvertFrom-Json
    if ($LASTEXITCODE -ne 0 -or $version.edition -ne 'studio' -or
        $version.platform -ne "windows/$($manifest.arch)" -or $version.commit -ne $manifest.commit) {
        throw 'Expected the matching Windows Studio build.'
    }
    $list = & $exe list --json | ConvertFrom-Json
    $labs = @('ocean', 'workshop', 'living-coast', 'replay-booth')
    $school = Test-Path -LiteralPath (Join-Path $installed 'School') -PathType Container
    if ($LASTEXITCODE -ne 0 -or $list.course_count -notin 23, 25, 27) { throw 'Unexpected course pack count.' }
    if ($school) {
        if ($list.course_count -ne 27) { throw 'Expected 27 school packs.' }
        $labs += @('school', 'agent-team', 'interface-studio', 'examples','library','post','dispatch','reply','soundcheck', 'spotlight', 'midnight', 'algo', 'kids', 'river', 'arena', 'algo-thinking')
        if (Test-Path -LiteralPath (Join-Path $installed 'School\parade\index.html') -PathType Leaf) {
            $labs += @('parade')
            $mask = & $exe example toy-bot --file NEXT.md
            if ($LASTEXITCODE -ne 0 -or -not ($mask -match 'festival mask')) { throw 'Missing lighting assignment.' }
        }
        if (Test-Path -LiteralPath (Join-Path $installed 'School\updraft\index.html') -PathType Leaf) {
            $labs += @('updraft')
            $layout = & $exe example night-bloom --file rule.js
            if ($LASTEXITCODE -ne 0 -or -not ($layout -match 'function arrange')) { throw 'Missing row layout example.' }
            if (-not (Test-Path -LiteralPath (Join-Path $installed 'School\updraft\direct-a-screen.zip') -PathType Leaf)) { throw 'Missing design starter.' }
        }
        $filmClub = Test-Path -LiteralPath (Join-Path $installed 'School\cinema\index.html') -PathType Leaf
        if ($filmClub) {
            $labs += @('cinema')
            $lesson = & $exe example radio-dial --file NEXT.md
            if ($LASTEXITCODE -ne 0 -or -not ($lesson -match 'concert guide')) { throw 'Missing second project.' }
        }
        if (Test-Path -LiteralPath (Join-Path $installed 'School\examples\moonrise\HANDOFF.md') -PathType Leaf) {
            $labs += @('git', 'jobs')
            $pattern = & $exe example moonrise --pattern
            if ($LASTEXITCODE -ne 0 -or -not ($pattern -match 'function shotOrder')) { throw 'Missing moonrise pattern.' }
            $job = & $exe example moonrise --file HANDOFF.md
            if ($LASTEXITCODE -ne 0 -or -not ($job -match 'function cueOrder')) { throw 'Missing encore assignment.' }
        }
        $copy = Join-Path $temp 'Example with spaces'
        & $exe example radio-dial --out $copy --edited | Out-Null
        if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath (Join-Path $copy 'index.html'))) {
            throw 'Could not make an edited example.'
        }
        foreach ($course in 'agent-team', 'interface-studio') {
            & $exe practice $course --question 1 --json | Out-Null
            if ($LASTEXITCODE -ne 0) { throw "No practice for $course" }
        }
    }
    foreach ($lab in $labs) {
        Test-BrowserLab $exe $lab $experiment
    }
    $mark = & $exe learn workshop --complete 1 --json | ConvertFrom-Json
    if ($LASTEXITCODE -ne 0 -or $mark.completed_now -ne 1 -or $mark.slug -ne 'specialist-cascade-lab') {
        throw 'Workshop progress could not be recorded.'
    }
    $progress = Join-Path $env:FTL_HOME 'progress.json'
    $before = (Get-FileHash -LiteralPath $progress -Algorithm SHA256).Hash
    & $installer -Archive $Archive -Sha256 $Sha256 | Out-Null
    if (-not (Test-Path -LiteralPath $exe) -or
        (Get-FileHash -LiteralPath $progress -Algorithm SHA256).Hash -ne $before) {
        throw 'Update did not preserve the installation and progress.'
    }
    & $installer -Remove | Out-Null
    if ((Test-Path -LiteralPath $installed) -or [IO.File]::ReadAllText($experiment) -cne $edit -or
        (Get-FileHash -LiteralPath $progress -Algorithm SHA256).Hash -ne $before) {
        throw 'Removal did not preserve the project and progress.'
    }
    Write-Output "Passed Windows Studio $($version.platform) rehearsal. No browser was opened."
} finally {
    $env:LOCALAPPDATA = $oldLocal
    $env:FTL_HOME = $oldHome
    Remove-Item -LiteralPath $temp -Recurse -Force
}
