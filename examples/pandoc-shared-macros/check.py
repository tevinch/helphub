"""Run from this directory with Python 3 and Pandoc 3.14 on PATH."""
import io
import json
import os
from pathlib import Path
import subprocess
import tempfile
import xml.etree.ElementTree as ET
import zipfile

if not __debug__:
    raise SystemExit("Run without -O")
env = os.environ.copy()
env.pop("MATH_MACROS_FILE", None)


def convert(reader, data, writer, *, filtered=True, extra=()):
    args = ["pandoc", "-f", reader, "-t", writer, "--fail-if-warnings", *extra]
    if filtered:
        args += ["--lua-filter=expand.lua"]
    return subprocess.run(args, input=data, stdout=subprocess.PIPE, check=True, env=env).stdout


for reader, sample in (("commonmark_x", "sample.md"), ("djot", "sample.dj")):
    data = Path(sample).read_bytes()
    baseline = json.loads(convert(reader, data, "json", filtered=False))
    changed = json.loads(convert(reader, data, "json"))
    formulas = [n for p in baseline["blocks"] for n in p["c"] if n["t"] == "Math"]
    assert [n["c"][0]["t"] for n in formulas] == ["InlineMath", "DisplayMath"]
    assert [n["c"][1] for n in formulas] == [r"\sq{x}", r"\ratio{a}{b}"]
    formulas[0]["c"][1] = "x^{2}"
    formulas[1]["c"][1] = r"\frac{a^{2}}{b}"
    assert changed == baseline  # Nothing else in the document should change.

    html = convert(reader, data, "html", extra=("--math-method=mathml",))
    root = ET.fromstring(b"<root>" + html + b"</root>")
    maths = root.findall(".//{*}math")
    assert [e.get("display") for e in maths] == ["inline", "block"]
    assert maths[0].find(".//{*}msup") is not None
    assert maths[1].find(".//{*}mfrac/{*}msup") is not None
    assert root.findtext(".//code") == r"\sq{x}"

    docx = convert(reader, data, "docx")
    with zipfile.ZipFile(io.BytesIO(docx)) as archive:
        doc = ET.fromstring(archive.read("word/document.xml"))
    ns = {"m": "http://schemas.openxmlformats.org/officeDocument/2006/math"}
    equations = doc.findall(".//m:oMath", ns)
    assert len(equations) == 2
    assert equations[0].find("m:sSup", ns) is not None
    frac = doc.find(".//m:oMathPara/m:oMath/m:f", ns)
    assert frac is not None and frac.find("m:num/m:sSup", ns) is not None
    assert ["".join(e.itertext()) for e in equations] == ["x2", "a2b"]

    latex = convert(reader, data, "latex").decode()
    assert r"\(x^{2}\)" in latex and r"\[\frac{a^{2}}{b}\]" in latex
    print(reader, "AST, MathML, DOCX and LaTeX passed")

with tempfile.TemporaryDirectory() as folder:
    path = Path(folder) / "more macros.tex"
    env["MATH_MACROS_FILE"] = str(path)
    path.write_text(r"\newcommand{\sq}[1]{#1^{3}}", encoding="utf8")
    repeated = rb"$\sq{x}$ twice $\sq{x}$ and $x+y$."
    result = convert("commonmark_x", repeated, "latex")
    assert result.count(rb"\(x^{3}\)") == 2 and rb"\(x+y\)" in result
    path.write_text("extra paragraph", encoding="utf8")
    bad = subprocess.run(
        ["pandoc", "-f", "commonmark_x", "-t", "native", "--lua-filter=expand.lua"],
        input=repeated, capture_output=True, env=env,
    )
    assert bad.returncode != 0 and b"Expected one formula" in bad.stderr
    print("Alternate path, repeated formulas, plain math and extra content checks passed")
