const STORAGE_KEY = "researchtrace.notebook.v1";
const emptyNotebook = () => ({
  task: { title: "", question: "" },
  activities: [],
  sources: [],
  checkpoint: null
});

const elements = {
  storageMessage: document.getElementById("storage-message"),
  taskForm: document.getElementById("task-form"),
  taskTitle: document.getElementById("task-title"),
  researchQuestion: document.getElementById("research-question"),
  taskSaveStatus: document.getElementById("task-save-status"),
  activityForm: document.getElementById("activity-form"),
  activityType: document.getElementById("activity-type"),
  activityLabel: document.getElementById("activity-label"),
  activityText: document.getElementById("activity-text"),
  activitySaveStatus: document.getElementById("activity-save-status"),
  sourceForm: document.getElementById("source-form"),
  sourceSaveStatus: document.getElementById("source-save-status"),
  sourceCount: document.getElementById("source-count"),
  sourcesList: document.getElementById("sources-list"),
  summaryTitle: document.getElementById("summary-title"),
  summaryQuestion: document.getElementById("summary-question"),
  progressTrack: document.querySelector(".progress-track"),
  progressBar: document.getElementById("progress-bar"),
  progressCaption: document.getElementById("progress-caption"),
  activityCount: document.getElementById("activity-count"),
  summarySourceCount: document.getElementById("summary-source-count"),
  milestones: document.getElementById("milestones"),
  warningCard: document.getElementById("warning-card"),
  warningText: document.getElementById("warning-text"),
  healthyCard: document.getElementById("healthy-card"),
  activityList: document.getElementById("activity-list"),
  checkpointName: document.getElementById("checkpoint-name"),
  saveCheckpoint: document.getElementById("save-checkpoint"),
  restoreCheckpoint: document.getElementById("restore-checkpoint"),
  checkpointStatus: document.getElementById("checkpoint-status"),
  resetNotebook: document.getElementById("reset-notebook")
};

function showStorageError(message) {
  elements.storageMessage.textContent = message;
  elements.storageMessage.hidden = false;
}

function clearStorageError() {
  elements.storageMessage.textContent = "";
  elements.storageMessage.hidden = true;
}

function normalizeNotebook(value) {
  if (!value || typeof value !== "object" || !value.task ||
      typeof value.task.title !== "string" ||
      typeof value.task.question !== "string" ||
      !Array.isArray(value.activities) || !Array.isArray(value.sources)) {
    throw new Error("The saved notebook does not have the expected format.");
  }

  const activities = value.activities.map((item) => {
    if (!item || typeof item.type !== "string" ||
        typeof item.text !== "string" || typeof item.at !== "string") {
      throw new Error("A saved activity could not be read.");
    }
    return {
      id: typeof item.id === "string" ? item.id : createId(),
      type: item.type,
      text: item.text,
      at: item.at
    };
  });
  const sources = value.sources.map((item) => {
    if (!item || typeof item.title !== "string") {
      throw new Error("A saved source could not be read.");
    }
    return {
      id: typeof item.id === "string" ? item.id : createId(),
      title: item.title,
      author: typeof item.author === "string" ? item.author : "",
      year: typeof item.year === "string" ? item.year : "",
      url: typeof item.url === "string" ? item.url : "",
      note: typeof item.note === "string" ? item.note : ""
    };
  });

  return {
    task: { title: value.task.title, question: value.task.question },
    activities,
    sources
  };
}

function loadNotebook() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return emptyNotebook();

    const value = JSON.parse(saved);
    const notebook = normalizeNotebook(value);
    if (value.checkpoint !== null && value.checkpoint !== undefined) {
      if (typeof value.checkpoint.name !== "string" ||
          typeof value.checkpoint.savedAt !== "string") {
        throw new Error("The saved checkpoint could not be read.");
      }
      notebook.checkpoint = {
        name: value.checkpoint.name,
        savedAt: value.checkpoint.savedAt,
        snapshot: normalizeNotebook(value.checkpoint.snapshot)
      };
    } else {
      notebook.checkpoint = null;
    }
    return notebook;
  } catch (error) {
    showStorageError(
      `The saved notebook could not be loaded (${error.message}). A blank notebook is open; your stored data has not been removed.`
    );
    return emptyNotebook();
  }
}

let notebook = loadNotebook();

function persistNotebook() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notebook));
    clearStorageError();
    return true;
  } catch (error) {
    showStorageError(
      `Your changes are visible for now, but this browser could not save them (${error.message}).`
    );
    return false;
  }
}

function createId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function record(type, text) {
  notebook.activities.push({
    id: createId(),
    type,
    text,
    at: new Date().toISOString()
  });
}

function normalizeSearch(text) {
  return text.trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

function findSearchLoop() {
  let latestEvidence = -1;
  notebook.activities.forEach((item, index) => {
    if (item.type === "source" || item.type === "source-update") latestEvidence = index;
  });

  const counts = new Map();
  for (const item of notebook.activities.slice(latestEvidence + 1)) {
    if (item.type !== "search") continue;
    const query = normalizeSearch(item.text);
    if (!query) continue;
    const count = (counts.get(query) || 0) + 1;
    counts.set(query, count);
    if (count >= 3) return { query: item.text.trim(), count };
  }
  return null;
}

function completedMilestones() {
  return [
    { label: "Research task defined", complete: notebook.task.title.trim().length > 0 },
    { label: "First search recorded", complete: notebook.activities.some((item) => item.type === "search") },
    { label: "A source saved", complete: notebook.sources.length > 0 },
    { label: "Research note recorded", complete: notebook.activities.some((item) => item.type === "note") }
  ];
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function safeHttpUrl(rawUrl) {
  if (!rawUrl) return null;
  try {
    const url = new URL(rawUrl);
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

function renderSources() {
  elements.sourceCount.textContent = `${notebook.sources.length} saved`;
  elements.summarySourceCount.textContent = String(notebook.sources.length);
  elements.sourcesList.replaceChildren();

  if (notebook.sources.length === 0) {
    elements.sourcesList.className = "empty-state";
    elements.sourcesList.textContent = "No sources yet. Add a source you have checked yourself.";
    return;
  }

  elements.sourcesList.className = "sources-list";
  for (const source of [...notebook.sources].reverse()) {
    const item = makeElement("article", "source-item");
    const main = makeElement("div", "source-main");
    main.append(makeElement("h3", "source-title", source.title));
    const metadata = [source.author, source.year].filter(Boolean).join(" · ");
    if (metadata) main.append(makeElement("p", "source-meta", metadata));
    if (source.note) main.append(makeElement("p", "source-note", source.note));
    const url = safeHttpUrl(source.url);
    if (url) {
      const link = makeElement("a", "source-link", source.url);
      link.href = url.href;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.textContent = "Open source ↗";
      main.append(link);
    }

    const remove = makeElement("button", "remove-source", "Remove");
    remove.type = "button";
    remove.setAttribute("aria-label", `Remove source: ${source.title}`);
    remove.addEventListener("click", () => {
      notebook.sources = notebook.sources.filter((candidate) => candidate.id !== source.id);
      record("source-update", `Removed source: ${source.title}`);
      persistNotebook();
      render();
    });
    item.append(main, remove);
    elements.sourcesList.append(item);
  }
}

function activityTypeLabel(type) {
  return ({
    task: "TASK",
    search: "SEARCH",
    note: "NOTE",
    other: "LOG",
    source: "SOURCE",
    "source-update": "SOURCE",
    checkpoint: "SAVE",
    restore: "RESTORE"
  })[type] || "LOG";
}

function renderActivities() {
  const visibleActivities = notebook.activities.slice().reverse();
  elements.activityList.replaceChildren();
  if (visibleActivities.length === 0) {
    elements.activityList.className = "activity-list empty-state";
    elements.activityList.textContent = "Your recorded activity will appear here.";
    return;
  }

  elements.activityList.className = "activity-list";
  for (const activity of visibleActivities) {
    const entry = makeElement("div", "activity-entry");
    entry.append(makeElement("span", "activity-marker", activityTypeLabel(activity.type)));
    const detail = makeElement("div", "activity-detail");
    detail.append(makeElement("p", "", activity.text));
    const date = new Date(activity.at);
    const time = makeElement(
      "time",
      "",
      Number.isNaN(date.getTime()) ? activity.at : date.toLocaleString()
    );
    if (!Number.isNaN(date.getTime())) time.dateTime = date.toISOString();
    detail.append(time);
    entry.append(detail);
    elements.activityList.append(entry);
  }
}

function render() {
  const milestones = completedMilestones();
  const completed = milestones.filter((item) => item.complete).length;
  const percent = Math.round((completed / milestones.length) * 100);

  elements.summaryTitle.textContent = notebook.task.title || "No task saved yet";
  elements.summaryQuestion.textContent = notebook.task.question || (
    notebook.task.title ? "Add a research question if you want to narrow the focus." : "Save a research task to begin your trail."
  );
  elements.progressTrack.setAttribute("aria-valuenow", String(completed));
  elements.progressBar.style.width = `${percent}%`;
  elements.progressCaption.textContent = `${completed} of ${milestones.length} milestones`;
  elements.activityCount.textContent = String(
    notebook.activities.filter((item) => ["search", "note", "other"].includes(item.type)).length
  );

  elements.milestones.replaceChildren();
  for (const milestone of milestones) {
    const item = makeElement("li", milestone.complete ? "complete" : "");
    item.append(
      makeElement("span", "milestone-dot", milestone.complete ? "✓" : ""),
      makeElement("span", "", milestone.label)
    );
    elements.milestones.append(item);
  }

  const loop = findSearchLoop();
  elements.warningCard.hidden = !loop;
  elements.healthyCard.hidden = Boolean(loop);
  elements.warningText.textContent = loop
    ? `“${loop.query}” has been recorded ${loop.count} times since the last source was added or removed. Try a different query, or save relevant evidence.`
    : "";
  elements.restoreCheckpoint.disabled = !notebook.checkpoint;
  elements.checkpointStatus.textContent = notebook.checkpoint
    ? `Saved: ${notebook.checkpoint.name} · ${new Date(notebook.checkpoint.savedAt).toLocaleString()}`
    : "No checkpoint saved yet.";
  if (notebook.checkpoint && elements.checkpointName.value === "") {
    elements.checkpointName.value = notebook.checkpoint.name;
  }

  renderSources();
  renderActivities();
}

function hydrateTaskForm() {
  elements.taskTitle.value = notebook.task.title;
  elements.researchQuestion.value = notebook.task.question;
}

elements.taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = elements.taskTitle.value.trim();
  if (!title) {
    elements.taskTitle.focus();
    return;
  }
  const question = elements.researchQuestion.value.trim();
  const changed = title !== notebook.task.title || question !== notebook.task.question;
  notebook.task = { title, question };
  if (changed) record("task", `Research task saved: ${title}`);
  persistNotebook();
  elements.taskSaveStatus.textContent = changed ? "Task saved." : "No changes to save.";
  render();
});

elements.activityType.addEventListener("change", () => {
  const labels = {
    search: ["What did you search for?", "Enter your search query"],
    note: ["What did you learn or want to remember?", "Write a brief research note"],
    other: ["What did you do?", "Describe the activity"]
  };
  const [label, placeholder] = labels[elements.activityType.value];
  elements.activityLabel.textContent = label;
  elements.activityText.placeholder = placeholder;
});

elements.activityForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = elements.activityText.value.trim();
  if (!text) {
    elements.activityText.focus();
    return;
  }
  const type = elements.activityType.value;
  record(type, text);
  persistNotebook();
  elements.activityForm.reset();
  elements.activityType.dispatchEvent(new Event("change"));
  elements.activitySaveStatus.textContent = "Activity recorded.";
  render();
});

elements.sourceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(elements.sourceForm);
  const title = String(formData.get("title") || "").trim();
  if (!title) return;

  const rawUrl = String(formData.get("url") || "").trim();
  if (rawUrl && !safeHttpUrl(rawUrl)) {
    const urlField = elements.sourceForm.elements.namedItem("url");
    urlField.setCustomValidity("Enter a valid http or https link.");
    urlField.reportValidity();
    return;
  }
  elements.sourceForm.elements.namedItem("url").setCustomValidity("");

  const source = {
    id: createId(),
    title,
    author: String(formData.get("author") || "").trim(),
    year: String(formData.get("year") || "").trim(),
    url: rawUrl,
    note: String(formData.get("note") || "").trim()
  };
  notebook.sources.push(source);
  record("source", `Saved source: ${source.title}`);
  persistNotebook();
  elements.sourceForm.reset();
  elements.sourceSaveStatus.textContent = "Source added.";
  render();
});

elements.sourceForm.elements.namedItem("url").addEventListener("input", (event) => {
  event.currentTarget.setCustomValidity("");
});

elements.saveCheckpoint.addEventListener("click", () => {
  const name = elements.checkpointName.value.trim() || "Research checkpoint";
  const snapshot = normalizeNotebook(notebook);
  notebook.checkpoint = { name, savedAt: new Date().toISOString(), snapshot };
  record("checkpoint", `Checkpoint saved: ${name}`);
  persistNotebook();
  elements.checkpointStatus.textContent = `Saved: ${name} · ${new Date(notebook.checkpoint.savedAt).toLocaleString()}`;
  render();
});

elements.restoreCheckpoint.addEventListener("click", () => {
  if (!notebook.checkpoint) return;
  const checkpoint = notebook.checkpoint;
  notebook = normalizeNotebook(checkpoint.snapshot);
  notebook.checkpoint = checkpoint;
  record("restore", `Restored checkpoint: ${checkpoint.name}`);
  persistNotebook();
  hydrateTaskForm();
  elements.taskSaveStatus.textContent = "";
  elements.activitySaveStatus.textContent = "";
  elements.sourceSaveStatus.textContent = "";
  render();
});

elements.resetNotebook.addEventListener("click", () => {
  if (!window.confirm("Reset this notebook and remove its saved data from this browser?")) return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    clearStorageError();
  } catch (error) {
    showStorageError(`The notebook could not be removed from this browser (${error.message}).`);
    return;
  }
  notebook = emptyNotebook();
  elements.activityForm.reset();
  elements.sourceForm.reset();
  elements.activityType.dispatchEvent(new Event("change"));
  elements.checkpointName.value = "";
  elements.taskSaveStatus.textContent = "";
  elements.activitySaveStatus.textContent = "";
  elements.sourceSaveStatus.textContent = "";
  hydrateTaskForm();
  render();
});

hydrateTaskForm();
render();
