/** Cursor-reactive spotlight glow for interactive cards. A single delegated
 * pointermove listener updates --spot-x/--spot-y (consumed by the card's
 * ::before radial-gradient in components.css) on whichever card the pointer
 * is currently over — cheap even with hundreds of cards on the page. */
export function initSpotlight() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest?.("a.card, .card.is-interactive");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    card.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  });
}
