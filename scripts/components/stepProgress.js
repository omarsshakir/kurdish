/** A segmented progress strip (one segment per exercise) plus small numbered
 * step chips — used by any topic/practice page with a sequential exercise
 * list (Grammar and Numbers topics share this exact pattern). */
export function stepProgressHtml(total) {
  return `<div class="step-progress">${Array.from({ length: total }, () => `<span class="step-segment"></span>`).join("")}</div>`;
}

export function markStepDone(stepBarEl, index) {
  const segments = stepBarEl?.querySelectorAll(".step-segment");
  segments?.[index]?.classList.add("is-done");
}

export function stepNumberHtml(n) {
  return `<span class="step-number">${n}</span>`;
}
