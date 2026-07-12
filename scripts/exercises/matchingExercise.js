import { shuffle } from "../utils.js";
import { feedbackHtml } from "./shared.js";

/** Click-to-match exercise: pair Kurdish words with their translations. */
export function matchingExercise(exercise, container, { onComplete } = {}) {
  const { prompt, pairs, explanation } = exercise;

  const leftOrder = shuffle(pairs.map((_, i) => i));
  const rightOrder = shuffle(pairs.map((_, i) => i));

  container.innerHTML = `
    <div class="exercise-card card">
      <p class="exercise-prompt">${prompt}</p>
      <div class="grid grid-two">
        <div class="exercise-options">
          ${leftOrder
            .map((i) => `<button class="option-btn kurdish" data-pair="${i}" data-side="left">${pairs[i].left}</button>`)
            .join("")}
        </div>
        <div class="exercise-options">
          ${rightOrder
            .map((i) => `<button class="option-btn" data-pair="${i}" data-side="right">${pairs[i].right}</button>`)
            .join("")}
        </div>
      </div>
      <div class="exercise-feedback-slot"></div>
    </div>
  `;

  const buttons = [...container.querySelectorAll(".option-btn")];
  const feedbackSlot = container.querySelector(".exercise-feedback-slot");
  let selectedLeft = null;
  let selectedRight = null;
  let matchedCount = 0;
  let mistakes = 0;

  function clearSelection() {
    selectedLeft?.classList.remove("is-selected");
    selectedRight?.classList.remove("is-selected");
    selectedLeft = null;
    selectedRight = null;
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      const side = btn.dataset.side;

      if (side === "left") {
        selectedLeft?.classList.remove("is-selected");
        selectedLeft = btn;
        btn.classList.add("is-selected");
      } else {
        selectedRight?.classList.remove("is-selected");
        selectedRight = btn;
        btn.classList.add("is-selected");
      }

      if (!selectedLeft || !selectedRight) return;

      if (selectedLeft.dataset.pair === selectedRight.dataset.pair) {
        selectedLeft.classList.remove("is-selected");
        selectedRight.classList.remove("is-selected");
        selectedLeft.classList.add("is-correct");
        selectedRight.classList.add("is-correct");
        selectedLeft.disabled = true;
        selectedRight.disabled = true;
        matchedCount += 1;
        clearSelection();

        if (matchedCount === pairs.length) {
          const correct = mistakes === 0;
          feedbackSlot.innerHTML = feedbackHtml(correct, explanation || "All pairs matched.");
          onComplete?.({ correct });
        }
      } else {
        mistakes += 1;
        const wrongLeft = selectedLeft;
        const wrongRight = selectedRight;
        wrongLeft.classList.add("is-incorrect");
        wrongRight.classList.add("is-incorrect");
        setTimeout(() => {
          wrongLeft.classList.remove("is-incorrect", "is-selected");
          wrongRight.classList.remove("is-incorrect", "is-selected");
        }, 420);
        clearSelection();
      }
    });
  });
}
