export function renderTabs(container, { tabs, activeId, onChange }) {
  container.innerHTML = `
    <div class="tabs" role="tablist">
      ${tabs
        .map(
          (t) =>
            `<button class="tab ${t.id === activeId ? "is-active" : ""}" role="tab" aria-selected="${t.id === activeId}" data-id="${t.id}">${t.label}</button>`
        )
        .join("")}
    </div>
  `;

  container.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      container.querySelectorAll(".tab").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      onChange(btn.dataset.id);
    });
  });
}
