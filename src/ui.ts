import { escapeHtml, uuid } from "./utils";
import type { Document } from "./utils";
import * as store from "./store";

export function renderToolbar(
  root: HTMLElement,
  onCreate: () => void,
  onToggleView: () => void,
  onSortChange: (k: any) => void,
  onToggleDir: () => void
) {
  let toolbar = document.querySelector<HTMLDivElement>("#toolbar");
  if (!toolbar) {
    toolbar = document.createElement("div");
    toolbar.id = "toolbar";
    root.prepend(toolbar);
  }
  const viewMode = store.getViewMode();
  const { sortKey } = store.getSortSettings();
  toolbar.innerHTML = `
    <div class="toolbar-left">
      <button id="toggleView">View: ${viewMode}</button>
      <label for="sortSelect">Sort:</label>
      <select id="sortSelect">
        <option value="CreatedAt">Date</option>
        <option value="Title">Name</option>
        <option value="Version">Version</option>
      </select>
      <button id="toggleDir">${
        store.getSortSettings().sortAsc ? "Asc" : "Desc"
      }</button>
    </div>
    <div class="toolbar-right">
      <button id="newDoc">+ New document</button>
    </div>
  `;

  const btn = toolbar.querySelector("#toggleView")!;
  btn.addEventListener("click", onToggleView);

  const sortSelect = toolbar.querySelector<HTMLSelectElement>("#sortSelect")!;
  sortSelect.value = sortKey;
  sortSelect.addEventListener("change", () => onSortChange(sortSelect.value));

  const dirBtn = toolbar.querySelector("#toggleDir")!;
  dirBtn.addEventListener("click", onToggleDir);

  const newBtn = toolbar.querySelector("#newDoc")!;
  newBtn.addEventListener("click", onCreate);
}

export function renderDocuments(containerEl?: HTMLElement) {
  let container =
    containerEl || document.querySelector<HTMLDivElement>("#documents");
  if (!container) {
    container = document.createElement("div");
    container.id = "documents";
    document.getElementById("app")!.appendChild(container);
  }
  const viewMode = store.getViewMode();
  container.className = viewMode === "grid" ? "grid" : "list";
  container.innerHTML = "";
  if (viewMode === "list") {
    const header = document.createElement("div");
    header.className = "doc-header-row";
    header.innerHTML = `
    <div class="doc-header-col">Name</div>
    <div class="doc-header-col">Contributors</div>
    <div class="doc-header-col">Attachments</div>
  `;
    container.appendChild(header);
  }

  const merged = store.getMergedSorted();

  if (merged.length === 0) {
    container.innerHTML = '<p class="muted">No documents available.</p>';
  }

  merged.forEach((d: Document) => {
    const el = document.createElement("div");
    el.className = "document";
    el.innerHTML = `
  <div class="doc-row">
    <div class="doc-col name-col">
      <div class="doc-title">${escapeHtml(d.Title)}</div>
      <div class="doc-version">Version ${escapeHtml(d.Version || "")}</div>
    </div>

    <div class="doc-col">
      ${d.Contributors.map(
        (c) => `<div class="doc-line">${escapeHtml(c.Name)}</div>`
      ).join("")}
    </div>

    <div class="doc-col">
      ${d.Attachments.map(
        (a) => `<div class="doc-line">${escapeHtml(a)}</div>`
      ).join("")}
    </div>
  </div>
`;

    container!.appendChild(el);
  });

  const addCard = document.createElement("div");
  addCard.className = "add-card";
  addCard.innerHTML = `<div>+ Add document</div>`;
  addCard.addEventListener("click", () => showCreateForm());
  if (viewMode === "grid") container.appendChild(addCard);
  else {
    const wrapper = document.createElement("div");
    wrapper.style.marginTop = "0.5rem";
    wrapper.appendChild(addCard);
    container.appendChild(wrapper);
  }

  return container;
}

export function showCreateForm(onCreated?: (doc: Document) => void) {
  let modal = document.querySelector<HTMLDivElement>("#createModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "createModal";
    modal.className = "modal";
    modal.innerHTML = `
      <div class="modal-content">
        <h3>Create document</h3>
        <label>Title <input id="docTitle"/></label>
        <label>Version <input id="docVersion"/></label>
        <label>Contributors (separated by commas) <input id="docContribs"/></label>
        <label>Attachments (separated by commas) <input id="docAttach"/></label>
        <div class="modal-actions">
          <button id="cancelCreate">Cancel</button>
          <button id="confirmCreate">Create</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    modal
      .querySelector("#cancelCreate")!
      .addEventListener("click", () => modal!.remove());
    modal.querySelector("#confirmCreate")!.addEventListener("click", () => {
      const titleEl = document.getElementById("docTitle") as HTMLInputElement;
      const versionEl = document.getElementById(
        "docVersion"
      ) as HTMLInputElement;
      const contribEl = document.getElementById(
        "docContribs"
      ) as HTMLInputElement;
      const attachEl = document.getElementById("docAttach") as HTMLInputElement;

      const title = titleEl.value.trim();
      const version = versionEl.value.trim();
      const contribs = contribEl.value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const attach = attachEl.value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      if (!title) {
        alert("Title is required.");
        return;
      }

      const versionRegex = /^\d+\.\d+\.\d+$/;
      if (!versionRegex.test(version)) {
        alert("Version must follow the pattern X.Y.Z (e.g., 1.0.1).");
        return;
      }

      const invalidContrib = contribs.find((c) => /\d/.test(c));
      if (invalidContrib) {
        alert(
          `Contributor '${invalidContrib}' contains numbers, which is not allowed.`
        );
        return;
      }

      const doc: Document = {
        ID: uuid(),
        CreatedAt: new Date().toISOString(),
        UpdatedAt: new Date().toISOString(),
        Title: title,
        Attachments: attach,
        Contributors: contribs.map((n) => ({ ID: uuid(), Name: n })),
        Version: version || "0.0.1",
      };

      store.addLocalDocument(doc);
      renderDocuments();
      modal!.remove();
      if (onCreated) onCreated(doc);
    });
  }
}
