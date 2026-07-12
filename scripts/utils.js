export function debounce(fn, delay = 200) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

export function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeAnswer(str) {
  return String(str)
    .trim()
    .toLowerCase()
    .replace(/[ً-ٰٟ]/g, "") // strip Arabic/Kurdish diacritics
    .replace(/[.,!?;:'"]/g, "")
    .replace(/\s+/g, " ");
}

export function isRtlScript(str) {
  return /[؀-ۿ]/.test(str);
}

export function isAnswerCorrect(userAnswer, acceptableAnswers) {
  const normalizedUser = normalizeAnswer(userAnswer);
  if (!normalizedUser) return false;
  return acceptableAnswers.some((a) => normalizeAnswer(a) === normalizedUser);
}

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key === "html") node.innerHTML = value;
    else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value !== undefined && value !== null && value !== false) {
      node.setAttribute(key, value === true ? "" : value);
    }
  }
  for (const child of [].concat(children)) {
    if (child === undefined || child === null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

export function formatCount(n, singular, plural = `${singular}s`) {
  return `${n} ${n === 1 ? singular : plural}`;
}

const ARABIC_INDIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

export function toArabicDigits(n) {
  return String(Math.round(n)).replace(/[0-9]/g, (d) => ARABIC_INDIC_DIGITS[Number(d)]);
}

/** Animates an element's text from 0 to `target` (Arabic-Indic digits), calling
 * onFrame(displayString) each tick. Respects prefers-reduced-motion by jumping
 * straight to the final value. */
export function animateCountUp(target, { duration = 1200, suffix = "", onFrame }) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    onFrame(`${toArabicDigits(target)}${suffix}`);
    return;
  }
  const start = performance.now();
  function tick(now) {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    onFrame(`${toArabicDigits(target * eased)}${suffix}`);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
