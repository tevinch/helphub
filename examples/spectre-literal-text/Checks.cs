using System;
using System.IO;
using Spectre.Console;

static class Checks
{
    public static void Run()
    {
        string[] messages =
        {
            "[warehouse-17]", "[red]x[/]", "[", "]", "[/]", "[[lot]]",
            "items[0] / :rocket:", "a/b", "{0}", "done"
        };
        foreach (var ansi in new[] { AnsiSupport.No, AnsiSupport.Yes })
        {
            using var writer = new StringWriter();
            var console = AnsiConsole.Create(new AnsiConsoleSettings
            {
                Out = new AnsiConsoleOutput(writer),
                Ansi = ansi,
                ColorSystem = ColorSystemSupport.TrueColor
            });
            console.Profile.Width = 100;

            // Compare the actual label and reset sequence with a trusted sample.
            console.Markup("[green]Result[/] ");
            string label = writer.ToString();
            if (ansi == AnsiSupport.Yes
                ? !label.StartsWith("\x1b[") || !label.EndsWith("Result\x1b[0m ")
                : label != "Result ")
                throw new Exception("Unexpected label or terminal mode");

            writer.GetStringBuilder().Clear();
            foreach (string message in messages)
                Output.WriteResult(console, message);
            string expected = string.Concat(Array.ConvertAll(messages,
                message => label + message + Environment.NewLine));
            if (writer.ToString() != expected)
                throw new Exception($"Unexpected result lines with ANSI {ansi}");

            writer.GetStringBuilder().Clear();
            console.Write(Output.MessageTable(messages).Border(TableBorder.Ascii));
            using var rows = new StringReader(writer.ToString());
            int next = 0;
            while (rows.ReadLine() is string line)
            {
                if (!line.StartsWith("| ")) continue;
                string cell = line.Trim('|', ' ');
                if (next > messages.Length || cell != (next == 0 ? "Message" : messages[next - 1]))
                    throw new Exception($"Unexpected table row {line}");
                next++;
            }
            if (next != messages.Length + 1)
                throw new Exception("Missing table rows");
            Console.WriteLine($"ANSI {ansi}: {messages.Length} lines and table cells matched.");
        }
    }
}
