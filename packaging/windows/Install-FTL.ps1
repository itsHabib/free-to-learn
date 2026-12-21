#requires -Version 5.1
# Install, update or remove a local Studio ZIP for the current user.
[CmdletBinding(DefaultParameterSetName = 'Install', SupportsShouldProcess = $true)]
param(
    [Parameter(Mandatory, ParameterSetName = 'Install')]
    [string] $Archive,
    [Parameter(Mandatory, ParameterSetName = 'Install')]
    [ValidatePattern('^[0-9a-fA-F]{64}$')]
    [string] $Sha256,
    [Parameter(Mandatory, ParameterSetName = 'Remove')]
    [switch] $Remove
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
if (-not $env:LOCALAPPDATA -or -not [IO.Path]::IsPathRooted($env:LOCALAPPDATA)) {
    throw 'A Windows user profile with LOCALAPPDATA is required.'
}
$Programs = Join-Path $env:LOCALAPPDATA 'Programs'
$Destination = Join-Path $Programs 'FTL Studio'
$Marker = '.ftl-installed.txt'

# Refuse to remove user files, edited lessons, or links in an existing install.
function Get-Inventory([string] $Root, [string] $Folder) {
    foreach ($item in Get-ChildItem -LiteralPath $Folder -Force | Sort-Object Name) {
        if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) {
            throw "Move this link outside the installation first: $($item.FullName)"
        }
        $name = $item.FullName.Substring($Root.Length + 1)
        if ($name -eq $Marker) { continue }
        if ($item.PSIsContainer) {
            "dir  $name"
            Get-Inventory $Root $item.FullName
        } else {
            $hash = (Get-FileHash -LiteralPath $item.FullName -Algorithm SHA256).Hash
            "$hash  $name"
        }
    }
}

function Assert-Managed([string] $Root) {
    $record = Join-Path $Root $Marker
    if (((Get-Item -LiteralPath $Root -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) -or
        -not (Test-Path -LiteralPath $record -PathType Leaf)) {
        throw "This folder is not managed by Install-FTL.ps1. Leave it intact and use a portable copy: $Root"
    }
    $actual = (Get-Inventory $Root $Root) -join [Environment]::NewLine
    if (-not $actual -or $actual -cne [IO.File]::ReadAllText($record)) {
        throw "Files have changed. Save your work elsewhere and restore the original files before updating or removing $Root"
    }
}

$exists = Test-Path -LiteralPath $Destination
if ($exists) { Assert-Managed $Destination }
if ($PSCmdlet.ParameterSetName -eq 'Remove') {
    if (-not $Remove) { throw 'Use -Remove to uninstall.' }
    if (-not $exists) {
        Write-Output 'FTL Studio is already absent.'
    } elseif ($PSCmdlet.ShouldProcess($Destination, 'Remove the managed copy of FTL Studio')) {
        Remove-Item -LiteralPath $Destination -Recurse -Force
        Write-Output 'Removed FTL Studio. Your progress and separate workspaces are unchanged.'
    }
    return
}

if (-not $PSCmdlet.ShouldProcess($Destination, 'Install or update FTL Studio from a local archive')) { return }
[void][IO.Directory]::CreateDirectory($Programs)
$stage = Join-Path $Programs ("ftl-stage-" + [guid]::NewGuid())
[void][IO.Directory]::CreateDirectory($stage)
try {
    $zip = Join-Path $stage 'studio.zip'
    Copy-Item -LiteralPath $Archive -Destination $zip
    if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $Sha256) {
        throw 'SHA-256 mismatch. Check your archive and the trusted checksum. Nothing installed.'
    }
    $next = Join-Path $stage 'next'
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [IO.Compression.ZipFile]::ExtractToDirectory($zip, $next)
    $school = Test-Path -LiteralPath (Join-Path $next 'School') -PathType Container
    $expected = @('ftl.exe','studio.json')
    if ($school) {
        $expected += @('Open School.cmd', 'School/ftl-files.json', 'School/index.html', 'School/Start.html',
            'School/examples/index.html', 'School/examples/index.json', 'School/interface-studio/index.html', 'School/library/index.html',
            'School/labs/ocean/index.html','School/labs/workshop/index.html','School/labs/living-coast/index.html',
            'School/labs/replay-booth/index.html', 'School/tools.html','School/follow-spot/index.html',
            'School/algo/index.html','School/algo/kids/index.html','School/algo/river/index.html',
            'School/algo/arena/index.html','School/algo/thinking/index.html')
    } else {
        $expected += @('labs/ocean/index.html', 'labs/workshop/index.html')
    }
    foreach ($file in $expected) {
        if (-not (Test-Path -LiteralPath (Join-Path $next $file) -PathType Leaf)) {
            throw "Incomplete Windows Studio archive. Missing $file"
        }
    }
    $manifest = Get-Content -LiteralPath (Join-Path $next 'studio.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    $cpu = $env:PROCESSOR_ARCHITEW6432
    if (-not $cpu) { $cpu = $env:PROCESSOR_ARCHITECTURE }
    if ($manifest.edition -ne 'studio' -or $manifest.os -ne 'windows' -or
        $manifest.arch -notin 'amd64', 'arm64' -or $manifest.arch -ne $cpu) {
        throw "Choose the Windows Studio archive for $cpu."
    }
    if ($school) {
        $actual = (Get-FileHash -LiteralPath (Join-Path $next 'School/ftl-files.json') -Algorithm SHA256).Hash
        if ($manifest.school -ne 'School' -or $actual -ne $manifest.school_files_sha256) {
            throw 'School file list does not match the installed manifest.'
        }
    }
    $inventory = (Get-Inventory $next $next) -join [Environment]::NewLine
    [IO.File]::WriteAllText((Join-Path $next $Marker), $inventory)

    # Keep the original copy until its replacement is in place.
    $backup = Join-Path $Programs ("ftl-backup-" + [guid]::NewGuid())
    if ($exists) {
        Assert-Managed $Destination
        if ($school -and (Test-Path -LiteralPath (Join-Path $Destination 'labs') -PathType Container)) {
            Write-Warning 'School uses a new browser address. To see earlier notes, use the original browser profile and run play with --previous after updating. See Start Here.txt.'
        }
        [IO.Directory]::Move($Destination, $backup)
    }
    try {
        [IO.Directory]::Move($next, $Destination)
    } catch {
        if ($exists) { [IO.Directory]::Move($backup, $Destination) }
        throw
    }
    if ($exists) { Remove-Item -LiteralPath $backup -Recurse -Force }
    Write-Output "Installed FTL Studio $($manifest.version). Run this in PowerShell:"
    Write-Output ('& "' + (Join-Path $Destination 'ftl.exe') + '" version')
    $start = if ($school) { 'school' } else { 'ocean' }
    Write-Output ('& "' + (Join-Path $Destination 'ftl.exe') + '" play ' + $start)
} finally {
    Remove-Item -LiteralPath $stage -Recurse -Force
}
