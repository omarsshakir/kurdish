import { shuffle, isAnswerCorrect } from "../utils.js";
import { feedbackHtml } from "./shared.js";

/** Rearrange shuffled word tokens into the correct sentence order. */
export function reorderExercise(exercise, container, { onComplete } = {}) {
  const { prompt, tokens, acceptableAnswers, explanation } = exercise;
  const bankOrder = shuffle(tokens.map((_, i) => i));
  const placed = [];

  container.innerHTML = `
    <div class="exercise-card card">
      <p class="exercise-prompt">${prompt}</p>
      <div class="token-slots reorder-slots" aria-label="جملتك"></div>
      <div class="exercise-tokens reorder-bank">
        ${bankOrder.map((i) => `<button class="token-btn kurdish" data-idx="${i}">${tokens[i]}</button>`).join("")}
      </div>
      <div style="display:flex;gap:var(--space-3);">
        <button class="btn btn-secondary btn-sm reorder-reset">إعادة تعيين</button>
        <button class="btn btn-primary btn-sm reorder-check" disabled>تحقّق</button>
      </div>
      <div class="exercise-feedback-slot"></div>
    </div>
  `;

  const slotsEl = container.querySelector(".reorder-slots");
  const bankEl = container.querySelector(".reorder-bank");
  const checkBtn = container.querySelector(".reorder-check");
  const resetBtn = container.querySelector(".reorder-reset");
  const feedbackSlot = container.querySelector(".exercise-feedback-slot");

  function renderSlots() {
    slotsEl.innerHTML = placed
      .map((i) => `<button class="token-btn kurdish" data-idx="${i}" data-slot="1">${tokens[i]}</button>`)
      .join("");
    checkBtn.disabled = placed.length !== tokens.length;

    slotsEl.querySelectorAll(".token-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        placed.splice(placed.indexOf(idx), 1);
        bankEl.querySelector(`[data-idx="${idx}"]`)?.classList.remove("is-placed");
        renderSlots();
      });
    });
  }

  bankEl.querySelectorAll(".token-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.idx);
      if (btn.classList.contains("is-placed")) return;
      btn.classList.add("is-placed");
      placed.push(idx);
      renderSlots();
    });
  });

  resetBtn.addEventListener("click", () => {
    placed.length = 0;
    bankEl.querySelectorAll(".token-btn").forEach((b) => b.classList.remove("is-placed"));
    renderSlots();
  });

  checkBtn.addEventListener("click", () => {
    const built = placed.map((i) => tokens[i]).join(" ");
    const correct = isAnswerCorrect(built, acceptableAnswers);
    checkBtn.disabled = true;
    resetBtn.disabled = true;
    bankEl.querySelectorAll(".token-btn").forEach((b) => (b.disabled = true));
    slotsEl.querySelectorAll(".token-btn").forEach((b) => (b.disabled = true));

    const answerNote = correct
      ? ""
      : `<div class="hint" style="margin-top:var(--space-1);">الترتيب الصحيح: <strong class="kurdish">${acceptableAnswers[0]}</strong></div>`;

    feedbackSlot.innerHTML = feedbackHtml(correct, explanation) + answerNote;
    onComplete?.({ correct });
  });

  renderSlots();
}
