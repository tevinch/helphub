# HandBrake batches in timestamped sibling folders

Encode the MKV files directly inside `D:\Rips\Movie A` into a sibling folder such as `D:\Rips\11-49 Movie A`. The script reads local time once per batch, keeps the movie folder and file names, and uses your own exported MP4 preset. For a folder such as `Movie A`, `title.mkv` becomes `11-49 Movie A\title.mp4` at 11:49.

## Run the batch

Install Python 3.10 or newer and get the official HandBrakeCLI for your OS. Export an MP4 preset from HandBrake's Presets menu to JSON and use its exact name, including case. Give the preset a unique name so it cannot collide with a built-in preset. Use the CLI version that matches HandBrake. [Official CLI downloads](https://handbrake.fr/downloads2.php) · [Preset import and selection](https://handbrake.fr/docs/en/latest/cli/command-line-reference.html)

Save [batch_folders.py](batch_folders.py), then run this in PowerShell from the directory containing the script. Adjust the paths and the preset name to match your setup.

```powershell
py -3 .\batch_folders.py --cli 'C:\Tools\HandBrakeCLI.exe' --preset-file 'D:\Presets\Custom MP4.json' --preset 'Custom MP4' 'D:\Rips\Movie A'
```

- Pass a folder to encode its immediate `.mkv` files in filename order, or pass individual MKV paths to choose the files and order yourself. `.MKV` also works.
- The default prefix is `time`, such as `11-49`. Use `--prefix date` for `2026-11-13` or `--prefix date-time` for `2026-11-13_11-49`. Use date and time together to sort folders across days.
- Each output folder must be new. A same-minute repeat with the `time` or `date-time` prefix is refused if its folder already exists. If an encode fails, completed MP4s stay available, and the failed encode leaves no published MP4.
- With HandBrakeCLI on `PATH`, omit `--cli`. The script uses Python's standard library.
- On macOS or Linux, use an output filesystem that supports hard links. This lets a completed encode appear at its final filename in one operation.

The [tests](test_batch_folders.py) check Windows path spelling, one time reading per batch, folder selection, and collision and failure handling. Run `py -3 -m unittest -v` from this directory. The encode was checked on macOS with HandBrakeCLI 1.11.2 and an MP4 preset exported by that CLI. The Windows checks cover the destination paths.

## Optional coffee

If this saved you some time, you're welcome to buy me a coffee. It's entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
