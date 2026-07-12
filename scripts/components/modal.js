import { icon } from "../icons.js";

let root = null;

export function initModal(rootEl) {
  root = rootEl;
}

export function openModal({ title, bodyHtml, actions = [] }) {
  if (!root) return () => {};

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";

  const actionsHtml = actions
    .map(
      (a, i) =>
        `<button class="btn ${a.variant === "primary" ? "btn-primary" : "btn-secondary"}" data-action="${i}">${a.label}</button>`
    )
    .join("");

  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-4);">
        <h2 id="modal-title" style="font-size:var(--text-lg);">${title}</h2>
        <button class="btn btn-icon" id="modal-close" aria-label="إغلاق النافذة">${icon("close")}</button>
      </div>
      <div class="modal-body">${bodyHtml}</div>
      ${actions.length ? `<div style="display:flex;gap:var(--space-2);justify-content:flex-end;margin-top:var(--space-6);">${actionsHtml}</div>` : ""}
    </div>
  `;

  function close() {
    overlay.remove();
    document.removeEventListener("keydown", onKeydown);
  }

  function onKeydown(e) {
    if (e.key === "Escape") close();
  }

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });

  overlay.querySelector("#modal-close").addEventListener("click", close);

  actions.forEach((a, i) => {
    overlay.querySelector(`[data-action="${i}"]`).addEventListener("click", () => {
      a.onClick?.();
      if (a.closeOnClick !== false) close();
    });
  });

  document.addEventListener("keydown", onKeydown);
  root.append(overlay);
  overlay.querySelector(".modal").focus?.();

  return close;
}
