# Show author initials in Delta blame

For a small team, shortening the **name before Delta formats it** leaves space for both the commit and more of the code. For example, John Doe becomes JD and Mary Ann Lee becomes MAL. Delta still draws the separators, groups consecutive lines and highlights the code.

Save [initials.py](initials.py) outside your working tree. From a repository, replace the two paths in this command.

```sh
git blame --date=iso --no-show-email --no-show-name -- src/example.py |
  python3 /path/to/initials.py |
  delta --blame-format='{author:<2} {commit:<8}'
```

The author field has a **minimum** width of two. A third initial stays visible. For the first two words only, change `for word in words` to `for word in words[:2]`. To keep the date, try `'{timestamp:<15} {author:<2} {commit:<8}'`. Keep the commit in the format so adjacent changes by people with matching initials remain distinguishable.

## What the filter reads

Use ordinary uncolored UTF-8 blame output with ISO dates. The filter reads the author at the start of each record, takes the first character of each whitespace-separated word and preserves case. A one-word handle contributes its first two characters. A single-letter name stays unchanged and can appear as a raw line because [Delta 0.24.0's blame parser](https://github.com/dandavison/delta/blob/0.24.0/src/handlers/blame.rs#L203-L231) expects at least two characters. The English label for uncommitted changes stays intact.

The script passes unrecognized rows through. Keep the standard blame layout. Extra filename columns, custom dates, color escapes and porcelain output are outside this example. The filter preserves source bytes. Delta itself can expand tabs or misread code that contains a second complete blame timestamp and line-number pattern. Initials can collide and are only a display hint. Use plain `git blame` to confirm an author.

## Check it

With Python 3 and Delta on your path, run `python3 check.py` next to the filter. It checks six names and passes a sample through the real viewer.

I also compared the normal and shortened output twice on a 1,433-line Rust file with four authors using Git 2.39.3, Python 3.12.4 and Delta 0.24.0 on macOS. The line numbers, short commit IDs and displayed code matched. No changes to Git configuration, author records or tracked files are needed.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
