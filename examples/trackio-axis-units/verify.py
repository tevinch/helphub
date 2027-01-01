"""Exercise real local logging, query the scalars and inspect the linked SVG."""
import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from xml.etree import ElementTree

with TemporaryDirectory() as tmp:
    env = {**os.environ, "TRACKIO_DIR": tmp, "HF_HUB_OFFLINE": "1"}
    subprocess.run([sys.executable, "demo.py"], check=True, env=env)
    cli = Path(sys.executable).with_name("trackio.exe" if os.name == "nt" else "trackio")
    result = subprocess.check_output(
        [str(cli), "query", "project", "--project", "unit-demo", "--sql",
         "SELECT step, metrics FROM metrics ORDER BY step", "--json"], env=env)
    rows = json.loads(result)["rows"]
    assert [row["step"] for row in rows] == [0, 1, 2]
    values = [json.loads(row["metrics"]) for row in rows]
    assert [v["eval/latency"] for v in values] == [18.5, 17.0, 15.5]
    assert [v["train/gpu_mem"] for v in values] == [12.4, 12.6, 12.2]
    report = values[-1]["report/units"]
    assert report["_type"] == "trackio.html"
    html = (Path(tmp) / "media" / report["file_path"]).read_text(encoding="utf8")
    svg = ElementTree.fromstring(html[html.index("<svg"):html.index("</svg>") + 6])
    axes = [e for e in svg.iter() if e.get("id", "").startswith("axes_")]
    assert len(axes) == 2
    for axis, key, unit in zip(axes, ["eval/latency", "train/gpu_mem"], ["Latency (ms)", "VRAM (GB)"]):
        assert key in list(axis.itertext())
        y_axis = next(e for e in axis.iter() if e.get("id", "").startswith("matplotlib.axis_") and unit in list(e.itertext()))
        assert any(e.text == unit and "rotate" in e.get("transform", "") for e in y_axis.iter())
    print("Three queryable steps and two labeled y-axes in the stored report.")
