"""Exercise source-only documentation, a temporary HTML build, and cleanup."""
from html.parser import HTMLParser
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from urllib.parse import urljoin
from urllib.request import urlopen


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hrefs = []

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            self.hrefs.append(dict(attrs).get("href"))


def generate(pkg):
    result = subprocess.run(
        ["Rscript", "--vanilla", "-e", "roxygen2::roxygenize(commandArgs(TRUE)[1], roclets='rd')", str(pkg)],
        check=True, capture_output=True, text=True,
    )
    return result.stdout + result.stderr


def pages(pkg):
    return sorted(p.name for p in (pkg / "man").glob("*.Rd"))


with TemporaryDirectory() as root:
    folder = Path(root)
    pkg = folder / "doclinks"
    (pkg / "R").mkdir(parents=True)
    (pkg / "DESCRIPTION").write_text(
        "Package: doclinks\nTitle: Local Help Links\nVersion: 1.0.0\n"
        "Authors@R: person('Example', 'Author', email='example@example.org', role=c('aut','cre'))\n"
        "Description: Example package for two internal functions.\n"
        "License: CC0\nEncoding: UTF-8\nRoxygen: list(markdown = TRUE)\n"
    )
    (pkg / "NAMESPACE").write_text("")
    helpers = pkg / "R/helpers.R"
    source = Path(__file__).with_name("helpers.R").read_text()
    explicit = r"\code{\link{foo2}()}"
    assert explicit in source
    helpers.write_text(source.replace(explicit, "[foo2()]"))
    baseline = generate(pkg)
    assert "Could not resolve link" in baseline and "foo2" in baseline and not pages(pkg), baseline
    print("Markdown baseline: unresolved target recorded, no help files.")

    helpers.write_text(source)
    log = generate(pkg)
    assert "Could not resolve link" not in log and not pages(pkg), log
    print("Source-only: no unresolved target, no help files.")

    helpers.write_text(source.replace("#' @noRd\n", ""))
    log = generate(pkg)
    assert "Could not resolve link" not in log and pages(pkg) == ["foo.Rd", "foo2.Rd"], log
    library = folder / "library"
    library.mkdir()
    subprocess.run(
        ["R", "CMD", "INSTALL", "--html", f"--library={library}", str(pkg)],
        check=True, capture_output=True, text=True,
    )
    html = library / "doclinks/html"
    links = Links()
    links.feed((html / "foo.html").read_text())
    assert any(href.rsplit("/", 1)[-1] == "foo2.html" for href in links.hrefs), links.hrefs
    assert "Second internal helper" in (html / "foo2.html").read_text()
    server = subprocess.Popen(
        ["Rscript", "--vanilla", "-e",
         ".libPaths(c(commandArgs(TRUE)[1], .libPaths())); port <- tools::startDynamicHelp(); "
         "cat(port, '\\n'); flush(stdout()); repeat Sys.sleep(0.05)", str(library)],
        stdout=subprocess.PIPE, text=True,
    )
    try:
        port = int(server.stdout.readline())
        original_url = f"http://127.0.0.1:{port}/library/doclinks/html/foo.html"
        with urlopen(original_url, timeout=10) as page:
            original_html = page.read().decode()
        served = Links()
        served.feed(original_html)
        destination, = [href for href in served.hrefs if href.rsplit("/", 1)[-1] in {"foo2", "foo2.html"}]
        with urlopen(urljoin(original_url, destination), timeout=10) as page:
            assert page.status == 200 and "Second internal helper" in page.read().decode()
    finally:
        server.terminate()
        server.wait(timeout=5)
    subprocess.run(
        ["Rscript", "--vanilla", "-e",
         ".libPaths(c(commandArgs(TRUE)[1], .libPaths()));stopifnot(length(getNamespaceExports('doclinks')) == 0L)", str(library)],
        check=True,
    )
    print("Preview: installed foo.html links to the existing foo2.html, both functions remain unexported.")

    helpers.write_text(source)
    log = generate(pkg)
    assert "Could not resolve link" not in log and not pages(pkg), log
    print("Restored source-only mode: temporary help sources removed.")
