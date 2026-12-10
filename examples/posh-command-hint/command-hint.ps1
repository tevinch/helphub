# Load this file after Oh My Posh and PSReadLine in a PowerShell console profile.
Import-Module PSReadLine
if ((Get-Command PSConsoleHostReadLine).ModuleName -ne 'PSReadLine') {
    return
}

function global:PSConsoleHostReadLine {
    [System.Diagnostics.DebuggerHidden()]
    param()

    $line = PSReadLine\PSConsoleHostReadLine
    if (-not [string]::IsNullOrWhiteSpace($line)) {
        try {
            $tokens = $null
            $errors = $null
            $ast = [System.Management.Automation.Language.Parser]::ParseInput(
                $line, [ref] $tokens, [ref] $errors
            )
            # Match a standalone invocation with two literal command tokens.
            $statement = $ast.EndBlock.Statements[0]
            if ($errors.Count -eq 0 -and
                $ast.EndBlock.Statements.Count -eq 1 -and
                $statement -is [System.Management.Automation.Language.PipelineAst] -and
                $statement.PipelineElements.Count -eq 1 -and
                $statement.Extent.Text -match '^git\s+status$') {
                Write-Host 'git status => gs'
            }
        } catch {
            Write-Verbose "Command hint skipped: $_"
        }
    }
    return $line
}
