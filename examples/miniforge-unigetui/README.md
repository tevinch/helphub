# Keeping Miniforge base out of UniGetUI's Pip updates

If UniGetUI still offers Python packages after `conda update --all`, leave those updates unchecked for Miniforge base. A newer wheel can exist on PyPI even when conda has picked a consistent set of packages from its channels. Installing the wheel over a conda package can replace files that conda manages, including dependencies of conda itself.

## Find the exact interpreter

Open **Miniforge Prompt** and run these read-only commands.

```bat
conda info --base
conda run -n base python -c "import sys; print(sys.executable)"
```

The first line identifies the installation root. On Windows the second normally prints the path to `python.exe` in that directory. If it points at another installation, check which prompt you opened before changing any settings.

In UniGetUI's **Pip** settings, look for **Python environments** and compare the full path. A Miniforge base interpreter may appear as **System Python**. UniGetUI v2027.1.0 [recognizes named conda environments under an envs directory](https://github.com/Devolutions/UniGetUI/blob/v2027.1.0/src/UniGetUI.PackageEngine.Managers.Pip/Pip.cs#L1240-L1249). Its [tests cover the different label for base](https://github.com/Devolutions/UniGetUI/blob/v2027.1.0/src/UniGetUI.PackageEngine.Tests/PipManagerTests.cs#L75-L94).

1. Clear **Manage** for the matching Miniforge path. [The checkbox reloads the package manager](https://github.com/Devolutions/UniGetUI/blob/v2027.1.0/src/UniGetUI.Avalonia/Views/Pages/SettingsPages/PackageManagerPage.axaml.cs#L695-L730).
2. Refresh available updates. Check which interpreter is now **In use**, because UniGetUI can [select a different Python](https://github.com/Devolutions/UniGetUI/blob/v2027.1.0/src/UniGetUI.PackageEngine.Tests/PipManagerTests.cs#L157-L172).
3. If your version lacks that control, or you have no other Python to manage, leave the Pip manager disabled. You can keep using other package managers in UniGetUI.

## Check one package

Here the package to check is pip itself. Substitute another package name in the last position on each line.

```bat
conda list -n base --no-pip --full-name pip
conda run -n base python -m pip show pip
```

[Conda's `--no-pip`](https://docs.conda.io/projects/conda/en/stable/commands/list.html) excludes pip-only installs. Check the channel in the first result and the install location in the second. A match in both lists is normal. If the names or locations differ, check the package's conda name and environment before drawing conclusions. An empty first result alone does not establish that a pip upgrade is safe.

In an isolated [Miniforge 26.9.4-2](https://github.com/conda-forge/miniforge/releases/tag/26.9.4-2) install on macOS arm64 I saw the following results for pip.

| Check | Result |
| --- | --- |
| Conda record | 26.2.2 from conda-forge |
| pip show | 26.2.2 in the same base environment |
| pip list --outdated, checking only pip | 26.3.1 available as a wheel |

The conda metadata stayed unchanged across two passes. This illustrates the overlap on a fresh installation. Your package versions may differ. I checked the Windows settings against the linked source and tests, without running UniGetUI on Windows.

## Keep updates separate

Use conda to maintain base. If a project requires a pip-only dependency, [conda recommends an isolated environment](https://docs.conda.io/projects/conda/en/stable/user-guide/tasks/manage-environments.html#using-pip-in-an-environment). Install conda dependencies first, then add the remaining pip packages there. Keep a record of both so you can recreate the project environment when the requirements change.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
