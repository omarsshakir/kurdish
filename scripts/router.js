const routes = [];
let container = null;
let onNavigate = null;
let activeCleanup = null;

export function registerRoute(pattern, render) {
  const paramNames = [];
  const regex = new RegExp(
    "^" +
      pattern
        .split("/")
        .map((segment) => {
          if (segment.startsWith(":")) {
            paramNames.push(segment.slice(1));
            return "([^/]+)";
          }
          return segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        })
        .join("/") +
      "$"
  );
  routes.push({ regex, paramNames, render });
}

function matchRoute(path) {
  for (const route of routes) {
    const match = path.match(route.regex);
    if (match) {
      const params = {};
      route.paramNames.forEach((name, i) => {
        params[name] = decodeURIComponent(match[i + 1]);
      });
      return { render: route.render, params };
    }
  }
  return null;
}

function currentPath() {
  const hash = window.location.hash.slice(1) || "/";
  return hash.split("?")[0];
}

async function handleRouteChange() {
  const path = currentPath();
  const match = matchRoute(path);

  if (typeof activeCleanup === "function") {
    try {
      activeCleanup();
    } catch {
      /* page cleanup should not block navigation */
    }
    activeCleanup = null;
  }

  if (onNavigate) onNavigate(path);

  if (!match) {
    container.innerHTML = `<div class="page"><div class="empty-state"><h2>الصفحة غير موجودة</h2><p><a class="btn btn-secondary" href="#/">العودة إلى الرئيسية</a></p></div></div>`;
    return;
  }

  container.innerHTML = "";
  const result = await match.render(container, match.params);
  if (typeof result === "function") activeCleanup = result;
  window.scrollTo(0, 0);
}

export function initRouter(rootEl, { onRouteChange } = {}) {
  container = rootEl;
  onNavigate = onRouteChange;
  window.addEventListener("hashchange", handleRouteChange);
  handleRouteChange();
}

export function navigate(path) {
  window.location.hash = path;
}
