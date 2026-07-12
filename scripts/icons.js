// Small hand-authored inline SVG icon set — no icon font or CDN dependency.
const wrap = (paths, viewBox = "0 0 24 24") =>
  `<svg viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

export const icons = {
  sun: wrap(
    `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>`
  ),
  moon: wrap(`<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5Z"/>`),
  menu: wrap(`<path d="M4 7h16M4 12h16M4 17h16"/>`),
  close: wrap(`<path d="M6 6l12 12M18 6L6 18"/>`),
  search: wrap(`<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>`),
  play: wrap(`<path d="M8 5.5v13l11-6.5-11-6.5Z"/>`),
  pause: wrap(`<path d="M8 5.5v13M16 5.5v13"/>`),
  volume: wrap(
    `<path d="M4 9.5v5h4l5 4V5.5l-5 4H4Z"/><path d="M17 9a4 4 0 0 1 0 6"/>`
  ),
  volumeOff: wrap(`<path d="M4 9.5v5h4l5 4V5.5l-5 4H4Z"/><path d="M22 9l-5 6M17 9l5 6"/>`),
  heart: wrap(
    `<path d="M12 20.5s-7.4-4.6-9.8-9A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.8 5.5c-2.4 4.4-9.8 9-9.8 9Z"/>`
  ),
  heartFilled: wrap(
    `<path d="M12 20.5s-7.4-4.6-9.8-9A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.8 5.5c-2.4 4.4-9.8 9-9.8 9Z" fill="currentColor"/>`
  ),
  check: wrap(`<path d="M5 12.5l4.5 4.5L19 7"/>`),
  x: wrap(`<path d="M6 6l12 12M18 6L6 18"/>`),
  chevronRight: wrap(`<path d="M9 6l6 6-6 6"/>`),
  chevronLeft: wrap(`<path d="M15 6l-6 6 6 6"/>`),
  book: wrap(
    `<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>`
  ),
  grid: wrap(
    `<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>`
  ),
  pencil: wrap(
    `<path d="M4 20.5l.9-3.6L15.6 6.2a1.6 1.6 0 0 1 2.3 0l1.9 1.9a1.6 1.6 0 0 1 0 2.3L9.1 20.1l-3.6.9Z"/>`
  ),
  headphones: wrap(
    `<path d="M4 13.5v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/>`
  ),
  refresh: wrap(
    `<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>`
  ),
  filter: wrap(`<path d="M4 5h16M7 12h10M10 19h4"/>`),
  arrowRight: wrap(`<path d="M5 12h14M13 6l6 6-6 6"/>`),
  star: wrap(
    `<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z"/>`
  ),
  alphabet: wrap(`<path d="M4 19V9a4 4 0 0 1 8 0v10M4 14h8"/><path d="M15 19l3-9 3 9M16.5 15.5h3"/>`),
  layers: wrap(
    `<path d="M12 3l9 5-9 5-9-5 9-5Z"/><path d="M3 13l9 5 9-5"/>`
  ),
  loader: wrap(`<path d="M12 3v3M12 18v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M3 12h3M18 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>`),
};

export function icon(name, extraClass = "") {
  const svg = icons[name] || "";
  if (!extraClass) return svg;
  return svg.replace("<svg ", `<svg class="${extraClass}" `);
}
