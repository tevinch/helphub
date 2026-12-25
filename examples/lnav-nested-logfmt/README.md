# Inspect nested logfmt and JSON in lnav

Run a short SQL script on the focused log line to see its fields as rows. The script uses lnav's own logfmt parser and shows the result in the SQL view.

## Try it with a sample log

From this directory, run `lnav -N sample.log`. In the log view, move the focus to the record you want. Press `|`, type the command shown below, and press Enter. The `|` in each command is the prompt you opened. Press `q` from the result to return to the log and choose another record.

| Focus in the sample | Command | What to look for |
| --- | --- | --- |
| First line, `Report ready` | `\|./inspect-message.lnav plain` | Outer fields and the original message text |
| Second line, `report-worker` | `\|./inspect-message.lnav logfmt` | `$.msg.err.host` is `db-replica`, and `$.msg.retries` is 3 |
| Third line, `indexer` | `\|./inspect-message.lnav json` | Array entries, booleans and null appear on separate rows |

Use an absolute path when the script is in another directory. For a one-off export in headless mode, this example selects the second line with lnav's zero-based `:goto`.

```sh
lnav -n -N -c ':goto 1' -c '|./inspect-message.lnav logfmt' -c ':write-json-to -' sample.log
```

## Use it with your logs

The outer record must be recognized by lnav as `logfmt_log`. `log_msg_line()` finds the focused message, `all_logs.log_raw_text` supplies its original text, and `logfmt2json()` parses the outer fields. The chosen mode controls the second parse of the `msg` field. `json_tree()` gives each value a path while the `kind` column distinguishes strings, numbers, booleans and null. See [lnav’s SQL functions](https://docs.lnav.org/en/stable/sqlext.html#logfmt2json-str) and [script arguments](https://docs.lnav.org/en/stable/scripts.html).

Choose the encoding your producer uses. The JSON mode expands objects and arrays. The logfmt mode handles a space-separated sequence of `key=value` pairs with bare or double-quoted values. It also splits the sample producer's exact `message: host=NAME` suffix within `msg.err`. Other error text stays on one row. Plain mode keeps the original message. When a nested payload falls outside the selected mode, the original value stays visible.

```sh
python3 verify.py
```

The script was checked with lnav 0.14.1. The verification loads eight sample records, checks the selected row and the interpreted values, and confirms the input file is unchanged.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
