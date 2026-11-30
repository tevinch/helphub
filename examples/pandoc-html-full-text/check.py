import argparse
import subprocess
from pathlib import Path


NEWSLETTER = Path(__file__).with_name("newsletter.html")
EXPECTED = [
    "Welcome to the workshop.",
    "We meet at noon.",
    "Read the agenda.",
    "Bring your draft.",
]


def check_equal(label, actual, expected):
    if actual != expected:
        raise SystemExit(f"{label}: expected {expected!r}, got {actual!r}")


def main():
    parser = argparse.ArgumentParser(description="Check Pandoc's HTML reader on a sample newsletter.")
    parser.add_argument("--pandoc", default="pandoc", help="path to the Pandoc executable")
    parser.add_argument("--reader", default="html-native_divs", help="Pandoc input format to check")
    args = parser.parse_args()

    def convert(reader, writer, *, source=None):
        command = [args.pandoc, "-f", reader, "-t", writer, "--wrap=none"]
        if source is None:
            command.append(str(NEWSLETTER))
        return subprocess.run(
            command, input=source, capture_output=True, check=True, encoding="utf-8"
        ).stdout

    def plain(reader, *, source=None):
        return [line for line in convert(reader, "plain", source=source).splitlines() if line]

    original = NEWSLETTER.read_bytes()
    newsletter = original.decode("utf-8")
    check_equal("Newsletter text from file", plain(args.reader), EXPECTED)
    check_equal(
        "Minimal input from stdin",
        plain(args.reader, source="<p>outside</p><main><p>inside</p></main>"),
        ["outside", "inside"],
    )

    role_newsletter = newsletter.replace('<main id="schedule">', '<div id="schedule" role="main">')
    role_newsletter = role_newsletter.replace("</main>", "</div>")
    check_equal("Newsletter with role=main", plain(args.reader, source=role_newsletter), EXPECTED)

    uppercase_newsletter = newsletter.replace("<main ", "<MAIN ").replace("</main>", "</MAIN>")
    check_equal("Newsletter with uppercase MAIN", plain(args.reader, source=uppercase_newsletter), EXPECTED)

    no_landmark = newsletter.replace("<main ", "<div ").replace("</main>", "</div>")
    check_equal("Default reader without main", plain("html", source=no_landmark), EXPECTED)
    check_equal("Reader option without main", plain(args.reader, source=no_landmark), EXPECTED)
    check_equal("Default reader with main", plain("html"), EXPECTED[1:3])
    check_equal("Default reader with role=main", plain("html", source=role_newsletter), EXPECTED[1:3])

    html = convert(args.reader, "html")
    check_equal(
        "HTML writer retains paragraphs, emphasis, and link target after flattening the wrapper",
        html.splitlines(),
        [
            "<p>Welcome to the workshop.</p>",
            "<p>We meet at <em>noon</em>.</p>",
            '<p>Read <a href="https://example.com/agenda">the agenda</a>.</p>',
            "<p>Bring your draft.</p>",
        ],
    )
    check_equal("Newsletter file bytes", NEWSLETTER.read_bytes(), original)
    print("Pandoc checks passed for main, role=main, plain text, HTML output, and source preservation.")


if __name__ == "__main__":
    main()
