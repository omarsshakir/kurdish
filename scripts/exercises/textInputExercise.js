import { feedbackHtml } from "./shared.js";
import { isAnswerCorrect, isRtlScript } from "../utils.js";

/** Handles fill-in-the-blank, missing-word, typing, translation (any direction), and listen-and-type exercises. */
export function textInputExercise(exercise, container, { onComplete } = {}) {
  const { prompt, context, acceptableAnswers, explanation, placeholder } = exercise;
  const expectsKurdish = isRtlScript(acceptableAnswers[0] || "");

  container.innerHTML = `
    <div class="exercise-card card">
      ${context ? `<p class="kurdish" style="font-size:var(--text-lg);">${context}</p>` : ""}
      <p class="exercise-prompt">${prompt}</p>
      <form class="text-input-form" style="display:flex;gap:var(--space-3);">
        <input class="input ${expectsKurdish ? "kurdish" : ""}" style="flex:1;" type="text" autocomplete="off"
          placeholder="${placeholder || "اكتب إجابتك…"}" />
        <button class="btn btn-primary" type="submit">تحقّق</button>
      </form>
      <div class="exercise-feedback-slot"></div>
    </div>
  `;

  const form = container.querySelector(".text-input-form");
  const input = container.querySelector("input");
  const feedbackSlot = container.querySelector(".exercise-feedback-slot");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (input.disabled) return;
    const correct = isAnswerCorrect(input.value, acceptableAnswers);
    input.disabled = true;
    form.querySelector("button").disabled = true;
    input.style.borderColor = correct ? "var(--success)" : "var(--danger)";
    if (!correct) input.style.animation = "shake 0.4s var(--ease-out)";

    const answerNote = correct
      ? ""
      : `<div class="hint" style="margin-top:var(--space-1);">الإجابة الصحيحة: <strong class="${expectsKurdish ? "kurdish" : ""}">${acceptableAnswers[0]}</strong></div>`;

    feedbackSlot.innerHTML = feedbackHtml(correct, explanation) + answerNote;
    onComplete?.({ correct });
  });
}
