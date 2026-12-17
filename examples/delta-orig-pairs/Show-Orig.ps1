#requires -Version 7.4
[CmdletBinding()]
param([Parameter(Position=0)][string]$Root = '.')

$ErrorActionPreference = 'Stop'
# Git uses exit status 1 for a successful comparison with differences.
$PSNativeCommandUseErrorActionPreference = $false

Get-ChildItem -LiteralPath $Root -File -Recurse -Filter '*.orig' |
    ForEach-Object {
        $before = $_.FullName
        $after = $before -replace '\.orig$', ''
        if (Test-Path -LiteralPath $after -PathType Leaf) {
            git --no-pager -c core.quotepath=false diff --no-index --no-color --no-ext-diff --no-textconv -- $before $after
            if ($LASTEXITCODE -notin 0, 1) { throw "Cannot compare $before (Git exit $LASTEXITCODE)" }
        } else {
            Write-Warning "Skipping unpaired $before"
        }
    } | delta

if ($LASTEXITCODE -ne 0) { throw "Delta exited with $LASTEXITCODE" }
