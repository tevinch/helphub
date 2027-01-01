"""Log normal scalar history plus one labeled summary in the same run."""
from matplotlib import rc_context
from matplotlib.figure import Figure
import trackio


def summary(samples, labels):
    figure = Figure(figsize=(6, 2.7 * len(labels)), layout="constrained")
    axes = figure.subplots(len(labels), 1, squeeze=False)
    for (key, title), (axis,) in zip(labels.items(), axes):
        axis.plot([step for step, _ in samples], [values[key] for _, values in samples],
                  marker="o")
        axis.set(xlabel="Step", ylabel=title, title=key)
    with rc_context({"svg.fonttype": "none"}):
        return trackio.Html(figure, caption="Latency and memory by step")


if __name__ == "__main__":
    labels = {"eval/latency": "Latency (ms)", "train/gpu_mem": "VRAM (GB)"}
    samples = []
    trackio.init(project="unit-demo", auto_log_gpu=False, auto_log_cpu=False)
    try:
        for step, (ms, gb) in enumerate([(18.5, 12.4), (17.0, 12.6), (15.5, 12.2)]):
            values = {"eval/latency": ms, "train/gpu_mem": gb}
            samples.append((step, values))
            payload = dict(values)
            if step == 2:
                payload["report/units"] = summary(samples, labels)
            trackio.log(payload, step=step)
    finally:
        trackio.finish()
