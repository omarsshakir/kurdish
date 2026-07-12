const NS = "skk:v1:";

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(NS + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(NS + key, JSON.stringify(value));
  } catch {
    /* localStorage unavailable (private mode / quota) — app keeps working in-memory */
  }
}

const listeners = new Map();

function emit(key, value) {
  (listeners.get(key) || []).forEach((fn) => fn(value));
}

export const store = {
  get(key, fallback) {
    return read(key, fallback);
  },

  set(key, value) {
    write(key, value);
    emit(key, value);
  },

  update(key, fallback, updater) {
    const next = updater(read(key, fallback));
    write(key, next);
    emit(key, next);
    return next;
  },

  subscribe(key, fn) {
    if (!listeners.has(key)) listeners.set(key, new Set());
    listeners.get(key).add(fn);
    return () => listeners.get(key).delete(fn);
  },
};

export function getTheme() {
  return store.get("theme", "system");
}

export function setTheme(theme) {
  store.set("theme", theme);
  applyTheme(theme);
}

export function applyTheme(theme = getTheme()) {
  const root = document.documentElement;
  if (theme === "light" || theme === "dark") {
    root.setAttribute("data-theme", theme);
  } else {
    root.removeAttribute("data-theme");
  }
}

export function toggleTheme() {
  const current = getTheme();
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const effectiveIsDark = current === "dark" || (current === "system" && systemDark);
  setTheme(effectiveIsDark ? "light" : "dark");
}
