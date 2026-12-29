"""Show a VisPy line plot and return to the same prompt when the window closes."""
import json
from pathlib import Path
import subprocess
import sys


def show_plot(values, *, check=False):
    """Pass a small 1-D series to a fresh Python interpreter running the GUI."""
    command = [sys.executable, str(Path(__file__).resolve())]
    if check:
        command.append("--check")
    return subprocess.run(
        command,
        input=json.dumps([float(v) for v in values], allow_nan=False),
        text=True,
        capture_output=check,
        timeout=40 if check else None,
        check=True,
    )


def draw(values, *, check):
    import os
    import numpy as np
    from vispy import app

    app.use_app("pyside6")
    from vispy.plot import Fig

    fig = Fig(show=False, size=(460, 320))
    xy = np.column_stack([np.arange(len(values)), values])
    fig[0, 0].plot(xy, color="red", width=3, symbol="o",
                   marker_size=10, face_color="red")
    if check:
        from PySide6.QtCore import QTimer

        report = {"pid": os.getpid(), "closed": False, "draws": 0}

        @fig.events.draw.connect
        def on_draw(event):
            report["draws"] += 1

        @fig.events.close.connect
        def on_close(event):
            report["closed"] = True

        def inspect():
            try:
                pixels = fig.render()
                y, x = np.where((pixels[:, :, 0] > 180)
                                & (pixels[:, :, 1] < 90)
                                & (pixels[:, :, 2] < 90))
                report["red_pixels"] = len(x)
                report["slope"] = float(np.corrcoef(x, y)[0, 1])
            finally:
                fig.close()

        QTimer.singleShot(800, inspect)
    fig.show()
    app.run()
    if check:
        print(json.dumps(report))


if __name__ == "__main__":
    draw(json.load(sys.stdin), check="--check" in sys.argv)
