# Keep an explicit CSV export schema in CsvHelper 34

A `CsvRecordMap` supplies attributes for a source type. CsvHelper maps eligible public properties by default, including those without a matching declaration in the map. When a vendor adds a property, that property can appear in the CSV on the next build. [Types you cannot change](https://joshclose.github.io/CsvHelper/records.html#types-you-cannot-change-csvrecordmap)

For an export that must keep its exact columns, define a separate `[CsvRecord]` containing the fields you want to write. Project the source objects into it at the export call.

```csharp
using CsvHelper;

// In the export method, with source and options from your application.
using var writer = CsvWriter.ToFile("explicit.csv", options);
writer.WriteRecords(source.Select(row => new ExportRow(row.Id)));

// Declare this at file scope.
[CsvRecord]
public sealed partial record ExportRow(string? Id);
```

Include your existing column names, formats, or converters on the export record where needed. Keep the same `CsvWriterOptions` to retain file settings. `WriteRecords` uses the generated writer for `ExportRow`, so the export shape comes from that small record even after the source type gains properties. [Writing records](https://joshclose.github.io/CsvHelper/records.html#writing-records)

## Run the example

Use the .NET 8 SDK and Python 3. The project pins CsvHelper 34.1.0. Run these commands from this directory.

```sh
dotnet restore --locked-mode
output=$(mktemp -d)
dotnet run --no-restore -- "$output"
python3 verify.py "$output"
```

The same three source records go through both exports. `mapped.csv` includes the new `ExtraProperty` even though the map names only `Id` and the ignored `Name`. Both projected exports contain exactly the `Id` column and the same three values. The independent check reads every field and also compares the projected bytes, including the quoted semicolon, embedded quotes, null marker, accented text, and LF line endings.

## Optional coffee

If this example saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
