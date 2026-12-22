# Show square brackets literally in Spectre.Console

If an incoming message contains `[warehouse-17]`, sending it to `MarkupLine` can throw a colour lookup error. A message like `[red]x[/]` can be harder to spot. It parses successfully and displays only `x`.

Spectre.Console 0.57.2 has no delimiter option in [AnsiConsoleSettings](https://github.com/spectreconsole/spectre.console/blob/0.57.2/src/Spectre.Console/AnsiConsoleSettings.cs). For a plain line, call `AnsiConsole.WriteLine(message)`. To keep a styled label, pass only the label to the markup parser.

```csharp
using Spectre.Console;

string message = "[warehouse-17] [red]x[/] :rocket:";
AnsiConsole.Markup("[green]Result[/] ");
AnsiConsole.WriteLine(message);
```

The label is green on a colour terminal. The rest of the line uses the default style.

```text
Result [warehouse-17] [red]x[/] :rocket:
```

Keep the label and the original value separate where you build the message. Once they share a single string, the parser has no way to tell whether a valid tag came from the template or the data. Pass the original value to `WriteLine` without escaping it first.

The label and value above are two writes. If you need a single renderable, build a paragraph with a style on the label alone.

```csharp
AnsiConsole.Write(new Paragraph()
    .Append("Result", new Style(Color.Green))
    .Append(" " + message + System.Environment.NewLine));
```

## Table cells

The string overload of `AddRow` parses markup. Use the [Text widget](https://spectreconsole.net/console/widgets/text/) for data and `Markup` for any cells that contain your own formatting.

```csharp
var table = new Table().AddColumns("Source", "Message");
table.AddRow(new Markup("[green]Import[/]"), new Text(message));
AnsiConsole.Write(table);
```

## When to use interpolation

For a **string** value in a fixed template, `AnsiConsole.MarkupLineInterpolated($"[green]Result[/] {message}")` [escapes brackets in the value](https://spectreconsole.net/console/how-to/escaping-markup/). Ordinary `MarkupLine($"...{message}")` receives a string that's already been combined.

On [0.57.2](https://www.nuget.org/packages/Spectre.Console/0.57.2), the interpolated version still expands `:rocket:` to an emoji. Use the plain output paths above if those characters matter. Spectre can still wrap long text to fit. These examples cover printable text and do not filter terminal control sequences.

## Run the example

From this directory with the .NET 10 SDK, run the demo and then the checks.

```sh
dotnet run
dotnet run -- --check
```

[Program.cs](Program.cs) writes the same values as labelled lines and table cells. [Checks.cs](Checks.cs) captures ten consecutive lines and ten table cells in each of two modes, with ANSI enabled and disabled. It checks the label, the reset before the value, the order and the text of every message. A mismatch exits with an error.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
