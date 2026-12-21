#requires -Version 5.1
# Run with a local Studio ZIP. This test never executes the packaged binary.
param([Parameter(Mandatory)][string] $Archive)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$installer = Join-Path $PSScriptRoot 'Install-FTL.ps1'
$hash = (Get-FileHash -LiteralPath $Archive -Algorithm SHA256).Hash
$original = $env:LOCALAPPDATA
$temp = Join-Path ([IO.Path]::GetTempPath()) ("FTL Test " + [guid]::NewGuid())
[void][IO.Directory]::CreateDirectory($temp)

function Expect-Failure([scriptblock] $Action, [string] $Message) {
    try { & $Action }
    catch {
        if ($_.Exception.Message -like "*$Message*") { return }
        throw
    }
    throw "Expected failure containing $Message"
}

try {
    $env:LOCALAPPDATA = Join-Path $temp 'Test User'
    $installed = Join-Path $env:LOCALAPPDATA 'Programs/FTL Studio'
    $exe = Join-Path $installed 'ftl.exe'
    $work = Join-Path $env:LOCALAPPDATA 'Programs/experiment.json'
    & $installer -Archive $Archive -Sha256 $hash -WhatIf
    if (Test-Path -LiteralPath $installed) { throw '-WhatIf installed files' }
    Expect-Failure { & $installer -Archive $Archive -Sha256 ('0' * 64) } 'SHA-256 mismatch'
    if (Test-Path -LiteralPath $installed) { throw 'Wrong checksum installed files' }
    & $installer -Archive $Archive -Sha256 $hash
    if (-not (Test-Path -LiteralPath $exe)) { throw 'Missing executable' }
    [IO.File]::WriteAllText($work, '{}')
    $lab = Join-Path $installed 'School/labs/ocean/index.html'
    if (-not (Test-Path -LiteralPath $lab)) { $lab = Join-Path $installed 'labs/ocean/index.html' }
    $originalPage = [IO.File]::ReadAllBytes($lab)
    Expect-Failure { & $installer -Archive $Archive -Sha256 ('0' * 64) } 'SHA-256 mismatch'
    if (-not (Test-Path -LiteralPath $exe)) { throw 'Bad update lost the current install' }
    [IO.File]::WriteAllText($lab, 'My edits')
    Expect-Failure { & $installer -Archive $Archive -Sha256 $hash } 'Files have changed'
    if ([IO.File]::ReadAllText($lab) -ne 'My edits') { throw 'Update lost edits' }
    [IO.File]::WriteAllBytes($lab, $originalPage)
    & $installer -Archive $Archive -Sha256 $hash
    $extra = Join-Path $installed 'learner.json'
    [IO.File]::WriteAllText($extra, 'private')
    Expect-Failure { & $installer -Remove } 'Files have changed'
    if ([IO.File]::ReadAllText($extra) -ne 'private') { throw 'Remove lost work' }
    Remove-Item -LiteralPath $extra
    & $installer -Remove
    & $installer -Remove
    if ((Test-Path -LiteralPath $installed) -or [IO.File]::ReadAllText($work) -ne '{}') {
        throw 'Remove should only delete the managed installation'
    }
    [void][IO.Directory]::CreateDirectory($installed)
    Expect-Failure { & $installer -Archive $Archive -Sha256 $hash } 'not managed'
    Expect-Failure { & $installer -Remove } 'not managed'
    Write-Output 'Installer checks passed.'
} finally {
    $env:LOCALAPPDATA = $original
    Remove-Item -LiteralPath $temp -Recurse -Force
}
