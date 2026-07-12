import { escapeHtml, isAnswerCorrect } from "../utils.js";
import { feedbackHtml } from "./shared.js";

/** Fill several blanks scattered through a paragraph or dialogue. */
export function completionExercise(exercise, container, { onComplete } = {}) {
  const { prompt, passage, blanks, explanation } = exercise;
  const blankMap = new Map(blanks.map((b) => [b.id, b]));

  const parts = passage.split(/\{\{(\w+)\}\}/g);
  const passageHtml = parts
    .map((part, i) => {
      if (i % 2 === 0) {
        return escapeHtml(part).replace(/\n/g, "<br />");
      }
      return `<input class="input kurdish blank-input" style="display:inline-block;width:7rem;" data-blank-id="${part}" autocomplete="off" />`;
    })
    .join("");

  container.innerHTML = `
    <div class="exercise-card card">
      <p class="exercise-prompt">${prompt}</p>
      <p class="kurdish" style="font-size:var(--text-md);line-height:2.4;">${passageHtml}</p>
      <button class="btn btn-primary btn-sm completion-check" style="align-self:flex-start;">تحقّق</button>
      <div class="exercise-feedback-slot"></div>
    </div>
  `;

  const checkBtn = container.querySelector(".completion-check");
  const feedbackSlot = container.querySelector(".exercise-feedback-slot");
  const inputs = [...container.querySelectorAll(".blank-input")];

  checkBtn.addEventListener("click", () => {
    let correctCount = 0;

    inputs.forEach((input) => {
      const blank = blankMap.get(input.dataset.blankId);
      const correct = isAnswerCorrect(input.value, blank.acceptableAnswers);
      input.disabled = true;
      input.style.borderColor = correct ? "var(--success)" : "var(--danger)";
      if (correct) correctCount += 1;
    });

    checkBtn.disabled = true;
    const allCorrect = correctCount === inputs.length;
    feedbackSlot.innerHTML = feedbackHtml(
      allCorrect,
      `${explanation ? explanation + " " : ""}أجبتَ بشكل صحيح عن ${correctCount} من أصل ${inputs.length}.`
    );
    onComplete?.({ correct: allCorrect });
  });
}
