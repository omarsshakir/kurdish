let root = null;

export function initToasts(rootEl) {
  root = rootEl;
}

export function showToast(message, { duration = 2600 } = {}) {
  if (!root) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.textContent = message;
  root.append(toast);

  const timer = setTimeout(() => {
    toast.classList.add("is-leaving");
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
  }, duration);

  toast.addEventListener("click", () => {
    clearTimeout(timer);
    toast.remove();
  });
}
