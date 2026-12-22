using Spectre.Console;

if (args is ["--check"])
{
    Checks.Run();
    return;
}

string[] messages = { "[warehouse-17]", "[red]x[/]", "items[0] / :rocket:", "done" };
foreach (string message in messages)
    Output.WriteResult(AnsiConsole.Console, message);

AnsiConsole.Write(Output.MessageTable(messages));

static class Output
{
    public static void WriteResult(IAnsiConsole console, string message)
    {
        console.Markup("[green]Result[/] ");
        console.WriteLine(message);
    }

    public static Table MessageTable(string[] messages)
    {
        var table = new Table().AddColumn("Message");
        foreach (string message in messages)
            table.AddRow(new Text(message));
        return table;
    }
}
