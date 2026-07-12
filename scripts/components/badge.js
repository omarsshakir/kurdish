export function badgeHtml(label, variant = "") {
  const cls = variant ? `badge badge-${variant}` : "badge";
  return `<span class="${cls}">${label}</span>`;
}
