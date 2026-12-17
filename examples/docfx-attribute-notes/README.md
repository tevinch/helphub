# Show C# parameter and return attributes in DocFX

DocFX 2.82.0 can extract attributes from method parameters and return values into [ManagedReference YAML](https://dotnet.github.io/docfx/reference/docfx-json-reference.html#outputformat). Its [HTML build model](https://github.com/dotnet/docfx/blob/v2.82.0/src/Docfx.Build.ManagedReference/BuildOutputs/ApiParameterBuildOutput.cs#L23-L55) leaves those lists out of the template input. This example appends their type names to the descriptions before the build.

For [Names.Label](src/Names.cs), the generated page shows the following.

| Location | Existing description | Added type names |
| --- | --- | --- |
| Parameter `name` | The input text. | `Example.FormatAttribute` |
| Parameter `prefix` | An optional prefix. | None |
| Return value | The completed label. | `Example.FormatAttribute`, `Example.DisplayAttribute` |

## Try the example

Use a .NET SDK with the .NET Standard 2.1 targeting pack, DocFX 2.82.0 on your path, Node.js 18 or newer and npm. From this folder run the commands in order.

```sh
npm install --ignore-scripts
dotnet build src/Example.csproj
docfx metadata docfx.json
node annotate.mjs api
docfx build docfx.json
```

Open `_site/api/Example.Names.html` and look at the Parameters and Returns sections. The script should report two changed descriptions. It preserves the existing XML comments and leaves the displayed C# signature alone.

## Use it in another project

1. Generate fresh metadata using `outputFormat` set to `mref`. Check the method's `syntax.parameters[].attributes` and `syntax.return.attributes` entries. The [C# visitor](https://github.com/dotnet/docfx/blob/v2.82.0/src/Docfx.Dotnet/ManagedReference/Visitors/SymbolVisitorAdapter.cs#L690-L713) populates these when the attributes pass the configured filters.
2. Install `yaml@2.9.1` alongside [annotate.mjs](annotate.mjs). Pass your generated metadata folder to the script. It walks subdirectories and rewrites affected ManagedReference YAML files in place, which can change whitespace. Use it only on disposable build output.
3. Run `docfx build` directly. A combined metadata-and-build command can regenerate the files and undo the change.

Only distinct type names are shown for each parameter or return value. Arguments and duplicate applications aren't displayed. The script cannot recover missing or filtered attributes. Other output formats, including `apiPage`, use a different model.

For just a few APIs, or to describe what the arguments mean, put that information in [XML documentation](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/xmldoc/recommended-tags) instead.

```csharp
/// <param name="name"><c>[Format("input")]</c> The input text.</param>
/// <param name="prefix">An optional prefix.</param>
/// <returns><c>[Format("output"), Display]</c> The completed label.</returns>
```

## Verify

After installing the dependency, run `node check.mjs` here. It builds the sample assembly, checks the original metadata and HTML, runs the script twice, then checks the resulting page and compares all other metadata. Run this only in the sample directory because it regenerates `api` and `_site`.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
