"""Opens and closes two real windows. Requires a working desktop OpenGL backend."""
import json
import os
import subprocess
from plot_once import show_plot

parent = os.getpid()
children = set()
values = [1, 2, 3]
for series, direction in [(values, -1), (values[::-1], 1)]:
    try:
        result = show_plot(series, check=True)
    except subprocess.CalledProcessError as exc:
        print(exc.stderr)
        raise
    for message in ("Failed to make context current", "Failed to create QRhi", "Traceback"):
        assert message not in result.stderr, result.stderr
    report = json.loads(result.stdout.strip().splitlines()[-1])
    print(report)
    assert os.getpid() == parent and report["pid"] != parent
    assert report["draws"] > 0 and report["closed"]
    assert report["red_pixels"] > 100 and direction * report["slope"] > 0.7
    children.add(report["pid"])

assert len(children) == 2 and values == [1, 2, 3]
print("Two distinct plots closed. The caller and its data survived.")
