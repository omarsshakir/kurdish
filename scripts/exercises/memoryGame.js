import { shuffle } from "../utils.js";
import { feedbackHtml } from "./shared.js";

/**
 * Shows a sequence of numbers for a few seconds, hides them, then has the
 * learner reconstruct the sequence in order from a shuffled token bank —
 * the same click-to-place/remove interaction as reorderExercise, wrapped in
 * a reveal-then-hide countdown.
 *
 * Uses class selectors scoped to `container`/`playArea`, never `id` — pages
 * like the Numbers memory-game list render many instances of this renderer
 * on one page, and duplicate DOM ids are invalid HTML and break any
 * page-wide id lookup.
 */
export function memoryGame(exercise, container, { onComplete } = {}) {
  const { prompt, sequence, revealSeconds = 4, explanation } = exercise;
  let remaining = revealSeconds;

  container.innerHTML = `
    <div class="exercise-card card memory-game">
      <p class="exercise-prompt">${prompt}</p>
      <div class="memory-reveal">
        <div class="memory-sequence">
          ${sequence.map((n) => `<span class="memory-chip">${n}</span>`).join("")}
        </div>
        <p class="hint memory-countdown">احفظ هذا — سيختفي بعد ${remaining} ثانية…</p>
      </div>
      <div class="memory-play-area" hidden></div>
      <div class="exercise-feedback-slot"></div>
    </div>
  `;

  const revealEl = container.querySelector(".memory-reveal");
  const countdownEl = container.querySelector(".memory-countdown");
  const playArea = container.querySelector(".memory-play-area");
  const feedbackSlot = container.querySelector(".exercise-feedback-slot");

  const timer = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      clearInterval(timer);
      startRecall();
    } else {
      countdownEl.textContent = `احفظ هذا — سيختفي بعد ${remaining} ثانية…`;
    }
  }, 1000);

  function startRecall() {
    revealEl.hidden = true;
    playArea.hidden = false;

    const bankOrder = shuffle(sequence.map((_, i) => i));
    const placed = [];

    playArea.innerHTML = `
      <div class="token-slots mem-slots" aria-label="إجابتك"></div>
      <div class="exercise-tokens mem-bank">
        ${bankOrder.map((i) => `<button class="token-btn" data-idx="${i}">${sequence[i]}</button>`).join("")}
      </div>
      <div style="display:flex;gap:var(--space-3);">
        <button class="btn btn-secondary btn-sm mem-reset">إعادة تعيين</button>
        <button class="btn btn-primary btn-sm mem-check" disabled>تحقّق</button>
      </div>
    `;

    const slotsEl = playArea.querySelector(".mem-slots");
    const bankEl = playArea.querySelector(".mem-bank");
    const checkBtn = playArea.querySelector(".mem-check");
    const resetBtn = playArea.querySelector(".mem-reset");

    function renderSlots() {
      slotsEl.innerHTML = placed
        .map((i) => `<button class="token-btn" data-idx="${i}" data-slot="1">${sequence[i]}</button>`)
        .join("");
      checkBtn.disabled = placed.length !== sequence.length;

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
      const correct = placed.every((idx, position) => idx === position);
      checkBtn.disabled = true;
      resetBtn.disabled = true;
      bankEl.querySelectorAll(".token-btn").forEach((b) => (b.disabled = true));
      slotsEl.querySelectorAll(".token-btn").forEach((b) => (b.disabled = true));

      const answerNote = correct
        ? ""
        : `<div class="hint" style="margin-top:var(--space-1);">الترتيب الصحيح: <strong>${sequence.join("، ")}</strong></div>`;

      feedbackSlot.innerHTML = feedbackHtml(correct, explanation) + answerNote;
      onComplete?.({ correct });
    });

    renderSlots();
  }
}
