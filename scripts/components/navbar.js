import { icon } from "../icons.js";
import { getTheme, setTheme, applyTheme } from "../store.js";

const NAV_ITEMS = [
  { path: "/alphabet", label: "الأبجدية" },
  { path: "/vocabulary", label: "المفردات" },
  { path: "/grammar", label: "القواعد" },
  { path: "/numbers", label: "الأرقام" },
  { path: "/listening", label: "الاستماع" },
];

function isActive(currentPath, itemPath) {
  return currentPath === itemPath || currentPath.startsWith(itemPath + "/");
}

function themeButtonMarkup() {
  const theme = getTheme();
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = theme === "dark" || (theme === "system" && systemDark);
  return icon(isDark ? "sun" : "moon");
}

function navLinksMarkup() {
  return NAV_ITEMS.map(
    (item) => `<a class="navbar-link" data-path="${item.path}" href="#${item.path}">${item.label}</a>`
  ).join("");
}

export function renderNavbar(root) {
  // The mobile menu panel is deliberately a SIBLING of <nav>, not a descendant —
  // <nav> has backdrop-filter, which makes it the containing block for any
  // position:fixed descendant, breaking full-height inset positioning.
  root.innerHTML = `
    <nav class="navbar" aria-label="Primary">
      <div class="navbar-inner">
        <a class="navbar-brand" href="#/">
          <span class="brand-mark">ز</span>
          <span>Zanist</span>
        </a>
        <div class="navbar-links" id="navbar-links">
          <span class="navbar-pill" aria-hidden="true"></span>
          ${navLinksMarkup()}
        </div>
        <div class="navbar-actions">
          <button class="btn btn-icon" id="theme-toggle" type="button" aria-label="تبديل المظهر الداكن/الفاتح">
            ${themeButtonMarkup()}
          </button>
          <button class="btn btn-icon navbar-toggle" id="nav-toggle" type="button" aria-label="فتح القائمة" aria-expanded="false">
            ${icon("menu")}
          </button>
        </div>
      </div>
    </nav>
    <div class="mobile-nav-panel" id="mobile-nav-panel">
      ${navLinksMarkup()}
    </div>
  `;

  const navToggle = root.querySelector("#nav-toggle");
  const mobilePanel = root.querySelector("#mobile-nav-panel");
  const themeToggle = root.querySelector("#theme-toggle");
  const navLinksEl = root.querySelector("#navbar-links");
  const pill = root.querySelector(".navbar-pill");
  const desktopLinks = [...navLinksEl.querySelectorAll(".navbar-link")];

  let activeLink = null;

  function movePillTo(link) {
    if (!link || !pill) return;
    pill.style.opacity = "1";
    pill.style.width = `${link.offsetWidth}px`;
    pill.style.transform = `translateY(-50%) translateX(${link.offsetLeft}px)`;
  }

  function updateActive(path) {
    root.querySelectorAll(".navbar-link").forEach((link) => {
      link.classList.toggle("is-active", isActive(path, link.dataset.path));
    });
    activeLink = desktopLinks.find((l) => l.classList.contains("is-active")) || null;
    if (activeLink) movePillTo(activeLink);
    else if (pill) pill.style.opacity = "0";
  }

  desktopLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => movePillTo(link));
  });

  navLinksEl.addEventListener("mouseleave", () => {
    if (activeLink) movePillTo(activeLink);
  });

  window.addEventListener("resize", () => {
    if (activeLink) movePillTo(activeLink);
  });

  function closeMobileNav() {
    mobilePanel.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.innerHTML = icon("menu");
  }

  navToggle.addEventListener("click", () => {
    const open = mobilePanel.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.innerHTML = icon(open ? "close" : "menu");
  });

  mobilePanel.addEventListener("click", (e) => {
    if (e.target.closest("a")) closeMobileNav();
  });

  themeToggle.addEventListener("click", () => {
    const current = getTheme();
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = current === "dark" || (current === "system" && systemDark);
    setTheme(isDark ? "light" : "dark");
    themeToggle.innerHTML = themeButtonMarkup();
  });

  applyTheme();

  return { updateActive };
}
