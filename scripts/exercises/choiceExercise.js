import { feedbackHtml } from "./shared.js";
import { isRtlScript } from "../utils.js";

/** Handles multiple choice, true/false, find-the-mistake, and listen-and-choose exercises. */
export function choiceExercise(exercise, container, { onComplete } = {}) {
  const { prompt, context, options, correctOptionId, explanation } = exercise;

  container.innerHTML = `
    <div class="exercise-card card">
      ${context ? `<p class="kurdish" style="font-size:var(--text-lg);">${context}</p>` : ""}
      <p class="exercise-prompt">${prompt}</p>
      <div class="exercise-options" role="radiogroup">
        ${options
          .map(
            (opt) =>
              `<button class="option-btn ${isRtlScript(opt.label) ? "kurdish" : ""}" data-id="${opt.id}" role="radio" aria-checked="false">${opt.label}</button>`
          )
          .join("")}
      </div>
      <div class="exercise-feedback-slot"></div>
    </div>
  `;

  const buttons = [...container.querySelectorAll(".option-btn")];
  const feedbackSlot = container.querySelector(".exercise-feedback-slot");
  let answered = false;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (answered) return;
      answered = true;
      const correct = btn.dataset.id === correctOptionId;

      buttons.forEach((b) => {
        b.disabled = true;
        if (b.dataset.id === correctOptionId) b.classList.add("is-correct");
        else if (b === btn) b.classList.add("is-incorrect");
      });

      feedbackSlot.innerHTML = feedbackHtml(correct, explanation);
      onComplete?.({ correct });
    });
  });
}
