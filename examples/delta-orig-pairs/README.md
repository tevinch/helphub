# Review every .orig pair in one Delta view

When a directory holds `A.md.orig` next to `A.md`, compare the backup with the current file. [Show-Orig.ps1](Show-Orig.ps1) finds these pairs recursively and sends all changed files to a single Delta process.

## Run

Put Git, [Delta](https://dandavison.github.io/delta/installation.html) and PowerShell 7.4 or newer on your path. Run from this directory, passing the directory to review.

```powershell
./Show-Orig.ps1 -Root '../docs [copy]'
```

Without `-Root`, it starts in the working directory. For example, a tree with three changed files might contain these paths.

```text
1/A.md                 1/A.md.orig
1/1.1/B [draft].md     1/1.1/B [draft].md.orig
2/C.md                 2/C.md.orig
```

You'll see three sections together. Matching uses the final `.orig` suffix, so `A'.md` doesn't pair with `A.md`. A missing sibling produces a warning. Identical contents produce no diff.

## Why it works

[Delta's two file arguments](https://dandavison.github.io/delta/full---help-output.html) compare one pair. Its standard input accepts a stream containing multiple patches. PowerShell visits each backup and calls [git diff --no-index](https://git-scm.com/docs/git-diff) once per pair, even outside a repository. Git returns 1 when files differ and 0 when they match. The script checks for other exit codes and leaves Delta's own display preferences alone.

Use this for regular UTF-8 text files in a trusted tree. The PowerShell pipeline processes lines, so use the result for review. Binary files can show a difference summary. The search uses the normal visibility rules of `Get-ChildItem`, so hidden files are skipped. The command doesn't change the files or stage anything.

## Check

Run `python3 check.py` with Python 3.9 or newer. It builds a temporary tree, runs the command with three changed pairs, checks old and new lines in the rendered output, then repeats and compares the input bytes. It also checks an empty tree, an unchanged pair and a missing sibling. Tested with PowerShell 7.7.1, Git 2.39.3 and Delta 0.24.0 on macOS.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
