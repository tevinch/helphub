"""Join labeled, same-source clips from a single LosslessCut export."""
import os
from pathlib import Path
import queue
import re
import shutil
import subprocess
import tempfile
import threading
import tkinter as tk
from tkinter import filedialog, messagebox, ttk


def read_groups(folder):
    groups = {}
    seen = set()
    for path in sorted(folder.iterdir()):
        if not path.is_file() or not path.name.startswith("lc-"):
            continue
        match = re.fullmatch(r"lc-(\d+)-(.+)\.(mp4|mkv|mov)", path.name, re.I)
        if not match or any(ord(c) < 32 for c in str(path)):
            raise ValueError(f"Check the label, filename and format of {path.name}")
        number, label, _ = match.groups()
        if int(number) in seen:
            raise ValueError(f"Duplicate segment number in {path.name}. Use a fresh export folder.")
        seen.add(int(number))
        groups.setdefault(label, []).append((int(number), path))
    if not groups:
        raise ValueError("No labeled clips found. Use the filename template in the guide.")
    ordered = {label: [p for _, p in sorted(items)] for label, items in groups.items()}
    return dict(sorted(ordered.items(), key=lambda item: int(item[1][0].name.split("-")[1])))


def merge(folder, groups, ffmpeg):
    # Keep every run separate and make the finished folder visible only after all groups succeed.
    with tempfile.TemporaryDirectory(prefix=".joining-", dir=folder) as workspace:
        stage = Path(workspace)
        outputs = stage / "outputs"
        outputs.mkdir()
        listing = stage / "clips.ffconcat"
        for number, (label, clips) in enumerate(groups.items(), 1):
            suffix = clips[0].suffix.lower()
            if any(p.suffix.lower() != suffix for p in clips):
                raise ValueError(f"Mixed containers in group {label}. Use one export format.")
            lines = ["ffconcat version 1.0"]
            for path in clips:
                quoted = path.resolve().as_posix().replace("'", "'\\''")
                lines.append(f"file '{quoted}'")
            listing.write_text("\n".join(lines) + "\n", encoding="utf-8")
            output = outputs / f"{number:02d}-{label}{suffix}"
            process = subprocess.run(
                [str(ffmpeg), "-nostdin", "-v", "error", "-xerror", "-n",
                 "-protocol_whitelist", "file", "-f", "concat", "-safe", "0",
                 "-i", str(listing), "-map", "0", "-map_chapters", "-1",
                 "-c", "copy", str(output)],
                capture_output=True, **({"creationflags": subprocess.CREATE_NO_WINDOW} if os.name == "nt" else {})
            )
            if process.returncode:
                raise ValueError(process.stderr.decode(errors="replace")[-1600:])
        # mkdtemp reserves a name for this run. Move the complete directory below it.
        final = Path(tempfile.mkdtemp(prefix="Merged groups ", dir=folder))
        try:
            outputs.rename(final / "Videos")
        except OSError:
            final.rmdir()
            raise
        return final / "Videos"


class GroupWindow:
    def __init__(self, window):
        self.window = window
        window.title("Merge LosslessCut label groups")
        self.folder = None
        self.paths = {}
        self.results = queue.Queue()
        self.busy = False
        self.load_button = ttk.Button(window, text="Choose exported clips…", command=self.load)
        self.load_button.pack(anchor="w", padx=8, pady=6)
        self.tree = ttk.Treeview(window, show="tree", selectmode="browse", height=14)
        self.tree.pack(fill="both", expand=True, padx=8)
        bar = ttk.Frame(window)
        bar.pack(fill="x", padx=8, pady=8)
        self.up_button = ttk.Button(bar, text="Move clip up", command=lambda: self.move(-1))
        self.up_button.pack(side="left")
        ttk.Button(bar, text="Move clip down", command=lambda: self.move(1)).pack(side="left")
        self.merge_button = ttk.Button(bar, text="Merge all groups", command=self.start)
        self.merge_button.pack(side="right")
        self.status = tk.StringVar(value="Choose clips from one LosslessCut export.")
        ttk.Label(window, textvariable=self.status).pack(anchor="w", padx=8, pady=4)
        window.protocol("WM_DELETE_WINDOW", self.close)

    def close(self):
        if self.busy:
            messagebox.showinfo("Merge in progress", "Wait for the current groups to finish.")
        else:
            self.window.destroy()

    def load(self):
        name = filedialog.askdirectory(title="Select the folder of labeled clips")
        if not name:
            return
        try:
            groups = read_groups(Path(name))
        except (ValueError, OSError) as error:
            messagebox.showerror("Cannot load clips", str(error))
            return
        self.folder = Path(name)
        self.paths.clear()
        self.tree.delete(*self.tree.get_children())
        for label, clips in groups.items():
            parent = self.tree.insert("", "end", text=label, open=True)
            for clip in clips:
                self.paths[self.tree.insert(parent, "end", text=clip.name)] = clip
        self.status.set(f"{len(self.paths)} clips in {len(groups)} groups. Check the order before merging.")

    def move(self, offset):
        selection = self.tree.selection()
        if not selection or self.busy:
            return
        item = selection[0]
        parent = self.tree.parent(item)
        if parent:
            index = self.tree.index(item) + offset
            if 0 <= index < len(self.tree.get_children(parent)):
                self.tree.move(item, parent, index)

    def start(self):
        if not self.folder or self.busy:
            return
        ffmpeg = shutil.which("ffmpeg")
        if not ffmpeg:
            ffmpeg = filedialog.askopenfilename(title="Choose FFmpeg from your installed copy of LosslessCut")
        if not ffmpeg:
            return
        groups = {self.tree.item(group, "text"): [self.paths[k] for k in self.tree.get_children(group)]
                  for group in self.tree.get_children()}
        self.busy = True
        self.load_button.state(["disabled"])
        self.merge_button.state(["disabled"])
        self.status.set("Joining the groups…")
        def work():
            try:
                self.results.put((True, str(merge(self.folder, groups, ffmpeg))))
            except (OSError, ValueError) as error:
                self.results.put((False, str(error)))
        threading.Thread(target=work).start()
        self.window.after(100, self.finish)

    def finish(self):
        try:
            ok, result = self.results.get_nowait()
        except queue.Empty:
            self.window.after(100, self.finish)
            return
        self.busy = False
        self.load_button.state(["!disabled"])
        self.merge_button.state(["!disabled"])
        self.status.set("Finished." if ok else "Merge stopped.")
        if ok:
            messagebox.showinfo("Finished", f"Your grouped videos are in\n{result}")
        else:
            messagebox.showerror("Cannot merge clips", result)


if __name__ == "__main__":
    root = tk.Tk()
    GroupWindow(root)
    root.mainloop()
