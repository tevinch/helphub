$(function () {
  const anchor = document.getElementById("project-permalink-button");
  if (!anchor || document.getElementById("project-notes-button")) return;
  const button = document.createElement("button");
  button.id = "project-notes-button";
  button.textContent = "Notes";
  button.className = "button";
  anchor.after(button);

  const box = document.createElement("dialog");
  box.setAttribute("aria-label", "Project notes");
  box.style.cssText = "width:min(680px,85vw); margin:auto; padding:1rem; border:1px solid #aaa";
  box.innerHTML = `
    <label for="project-notes-content">Project notes</label>
    <p>Anyone with the project may read this text, including saved filters.</p>
    <textarea id="project-notes-content" rows="14"
      style="width:100%;box-sizing:border-box;padding:8px;line-height:1.4"></textarea>
    <p role="status"></p>
    <button class="button">Append current permalink</button>
    <button class="button">Save notes</button>
    <button class="button">Cancel</button>`;
  document.body.append(box);
  const text = box.querySelector("textarea");
  const status = box.querySelector('[role="status"]');
  const [append, save, cancel] = box.querySelectorAll("button");
  let original, project;

  async function read() {
    const response = await fetch("command/core/get-project-metadata?" +
      new URLSearchParams({project}), {cache: "no-store"});
    if (!response.ok) throw new Error("Project unavailable.");
    // The write command replaces the entire custom metadata map.
    const data = JSON.parse(await response.text(), (key, value, context) => {
      if (typeof value === "number" && context?.source !== JSON.stringify(value)) {
        throw new Error("Cannot round-trip a number safely.");
      }
      return value;
    });
    if (!data.name || data.code === "error" || data.status === "error") {
      throw new Error("Cannot read the project notes.");
    }
    const meta = data.customMetadata;
    if (!meta || typeof meta !== "object" || Array.isArray(meta) ||
        (Object.hasOwn(meta, "projectNotes") && typeof meta.projectNotes !== "string")) {
      throw new Error("Unexpected custom metadata.");
    }
    return meta;
  }

  button.onclick = async () => {
    if (!window.theProject?.metadata || !window.ui?.browsingEngine) return;
    button.disabled = true;
    project = theProject.id;
    try {
      original = await read();
      text.value = original.projectNotes ?? "";
      status.textContent = "";
      box.showModal();
      text.focus();
      text.setSelectionRange(text.value.length, text.value.length);
    } catch {
      alert("Cannot safely edit these notes. Check Custom Metadata and browser support.");
    } finally {
      button.disabled = false;
    }
  };

  append.onclick = () => {
    const link = new URL(Refine.getPermanentLink(), location.href);
    const prefix = text.value && !text.value.endsWith("\n") ? "\n" : "";
    text.value += prefix + link.href + "\n";
    text.focus();
    text.setSelectionRange(text.value.length, text.value.length);
    text.scrollTop = text.scrollHeight;
  };
  cancel.onclick = () => box.close();
  box.oncancel = event => { if (save.disabled) event.preventDefault(); };

  save.onclick = async () => {
    const value = text.value;
    text.readOnly = append.disabled = cancel.disabled = save.disabled = true;
    status.textContent = "Saving…";
    try {
      if (JSON.stringify(await read()) !== JSON.stringify(original)) {
        status.textContent = "Metadata changed elsewhere. Copy your edits, cancel and reopen.";
        return;
      }
      await new Promise((resolve, reject) => {
        const timer = setTimeout(reject, 15000);
        Refine.postCSRF("command/core/set-project-metadata",
          {project, name: "customMetadata", value: JSON.stringify({...original, projectNotes: value})},
          reply => {
            clearTimeout(timer);
            if (reply.code === "error") reject();
            else resolve();
          }, "json", reject);
      });
      const stored = await read();
      if (stored.projectNotes.replace(/\r\n/g, "\n") !== value) throw new Error();
      theProject.metadata.customMetadata = stored;
      box.close();
    } catch {
      status.textContent = "Save unconfirmed. Copy your edits before reopening to check.";
    } finally {
      text.readOnly = append.disabled = cancel.disabled = save.disabled = false;
    }
  };
});
