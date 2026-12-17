# Build a smaller Jailer model for live demos

Keep a full model for analysis and create a separate model for each presentation. You can change the table list between demos without rescanning the database. The first analysis still covers the full schemas.

## Try it with the bundled Scott model

Use the [Jailer 17.3.5 ZIP](https://github.com/Wisser/Jailer/releases/tag/v17.3.5) and a JDK 21. Place [Subset.java](Subset.java) beside `jailer.jar`. Close Jailer and run these commands from that directory with a POSIX shell.

```sh
printf '%s\n' EMPLOYEE DEPARTMENT > keep.txt
CP='jailer.jar:config:lib/*'
java -Dfile.encoding=UTF-8 -cp "$CP" Subset.java datamodel/Demo-Scott keep.txt datamodel/MyDemo
```

On Windows use `;` between classpath entries. The new model contains `EMPLOYEE`, `DEPARTMENT`, the employee's department relationship and the self-reference to the employee's boss.

## Use your own two schemas

1. Start with one complete model. If you still need to analyze a second schema, keep **Remove existing tables** unchecked when adding it. Save custom relationships in the full model.
2. In a plain UTF-8 text file, put one table name per line exactly as Jailer knows it. If the default schema contains `ORDERS` and the other schema contains `ARCHIVE.ORDERS`, use both names, including the prefix only where it appears in the model. Use the underlying identifiers here, even if the browser shows custom labels. Include any intermediate tables needed to navigate a multi-step relationship.
3. Replace `datamodel/Demo-Scott`, `keep.txt` and `datamodel/MyDemo` in the command with your model directory, list and a new sibling directory. Use a fresh destination for each run. The source stays untouched. A missing name or missing column record stops the copy.
4. Reopen Jailer, choose the new model in the Data Browser and use your usual connection. Filter a row and follow a relationship. If the schema changes, refresh the full model and repeat the copy.

[The Jailer reader](https://github.com/Wisser/Jailer/blob/v17.3.5/src/main/engine/net/sf/jailer/util/CsvFile.java) decodes the fields. The script keeps each selected row intact, including quoted identifiers, hand-written joins and escaped semicolons. An association survives only when **both** ends are selected. Display names are filtered by table. Global priorities, comments and exclusion lists are copied as-is and may still mention other tables.

This is a browsing convenience for local models in Jailer’s usual single-block UTF-8 format without a BOM. It does not limit database access or remove sensitive metadata. Keep both copies private. Review any extraction, deletion or export settings separately before using those features.

## Check the result on synthetic data

Place [Check.java](Check.java) next to `Subset.java`. From the same shell, run

```sh
javac -proc:none -cp "$CP" Subset.java Check.java
java -Dfile.encoding=UTF-8 -cp ".:$CP" Check
```

The check creates 6,002 table definitions across two schemas and opens a 20-table copy with Jailer’s `DataModel`. It uses the retained custom join to follow row 1 to row 9 in an in-memory H2 database. It also checks the inverse association, a self-join, column order, the display name, a second selection, a typo, overwrite protection and unchanged inputs. Tested on JDK 21 with Jailer 17.3.5. This checks model loading and queries independently of the graphical interface.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
