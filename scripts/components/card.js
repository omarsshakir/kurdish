export function cardHtml({ tag = "div", href, className = "", padding = "card-pad", innerHtml = "" }) {
  const classes = `card ${padding} ${href ? "is-interactive" : ""} ${className}`.trim();
  if (href) {
    return `<a class="${classes}" href="${href}">${innerHtml}</a>`;
  }
  return `<${tag} class="${classes}">${innerHtml}</${tag}>`;
}
