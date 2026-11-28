using CsvHelper;

if (args.Length != 1 || !Directory.Exists(args[0]) ||
    Directory.EnumerateFileSystemEntries(args[0]).Any())
{
    Console.Error.WriteLine("Pass an existing empty output directory.");
    return 2;
}

var output = args[0];
VendorRow[] source =
[
    new() { Id = "A;\"quoted\"", Name = "internal-a", ExtraProperty = "future-alpha" },
    new() { Id = null, Name = "internal-b", ExtraProperty = "future-beta" },
    new() { Id = "café", Name = "internal-c", ExtraProperty = "future-gamma" },
];

var options = new CsvWriterOptions
{
    Separator = ';',
    NewLine = "\n",
    NullValue = "NULL",
};

using (var writer = CsvWriter.ToFile(Path.Combine(output, "mapped.csv"), options))
{
    writer.WriteRecords(source);
}

WriteExplicit("explicit.csv");
WriteExplicit("repeated.csv");
return 0;

void WriteExplicit(string fileName)
{
    using var writer = CsvWriter.ToFile(Path.Combine(output, fileName), options);
    writer.WriteRecords(source.Select(row => new ExportRow(row.Id)));
}

[CsvRecord]
public sealed partial record ExportRow(string? Id);

// Represents a source type whose vendor added a property.
public sealed class VendorRow
{
    public string? Id { get; set; }
    public string? Name { get; set; }
    public string? ExtraProperty { get; set; }
}

[CsvRecordMap(typeof(VendorRow))]
internal partial class VendorRowMap
{
    internal string? Id { get; set; }

    [CsvIgnore]
    internal string? Name { get; set; }
}
