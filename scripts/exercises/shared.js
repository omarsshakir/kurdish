import { icon } from "../icons.js";

export function feedbackHtml(correct, explanation) {
  return `
    <div class="exercise-feedback ${correct ? "is-correct" : "is-incorrect"}" role="status">
      <strong>${correct ? `${icon("check")} إجابة صحيحة!` : `${icon("x")} ليست صحيحة تمامًا.`}</strong>
      ${explanation ? `<span class="feedback-explanation">${explanation}</span>` : ""}
    </div>
  `;
}

export function retryButtonHtml() {
  return `<button class="btn btn-secondary btn-sm" data-action="retry">${icon("refresh")} حاول مرة أخرى</button>`;
}
