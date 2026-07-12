import { feedbackHtml } from "./shared.js";

/**
 * Wraps any base exercise with a countdown. If the learner answers in time,
 * the inner exercise's own result is used. If time runs out first, the
 * inner exercise is locked and the attempt is marked incorrect.
 *
 * Uses class selectors scoped to `container`, never `id` — pages like the
 * Numbers timed-quiz list render many instances of this renderer on one
 * page, and duplicate DOM ids are invalid HTML and break page-wide lookups.
 */
export function timedWrapper(exercise, container, { onComplete, renderInner } = {}) {
  const { seconds, inner } = exercise;
  let remaining = seconds;
  let resolved = false;

  container.innerHTML = `
    <div class="timed-shell">
      <div class="timer-bar-track">
        <div class="timer-bar-fill" style="width:100%;"></div>
      </div>
      <p class="hint timer-label">${remaining} ثانية متبقية</p>
      <div class="timed-inner"></div>
    </div>
  `;

  const fillEl = container.querySelector(".timer-bar-fill");
  const labelEl = container.querySelector(".timer-label");
  const innerContainer = container.querySelector(".timed-inner");

  const interval = setInterval(() => {
    remaining -= 1;
    const pct = Math.max(0, (remaining / seconds) * 100);
    fillEl.style.width = `${pct}%`;
    fillEl.classList.toggle("is-low", remaining <= Math.ceil(seconds * 0.3));

    if (remaining <= 0) {
      labelEl.textContent = "انتهى الوقت!";
      clearInterval(interval);
      timeExpired();
    } else {
      labelEl.textContent = `${remaining} ثانية متبقية`;
    }
  }, 1000);

  function timeExpired() {
    if (resolved) return;
    resolved = true;
    innerContainer.style.pointerEvents = "none";
    innerContainer.style.opacity = "0.6";
    const feedbackSlot = document.createElement("div");
    feedbackSlot.innerHTML = feedbackHtml(false, inner.explanation || "انتهى الوقت قبل أن تُجيب.");
    innerContainer.append(feedbackSlot);
    onComplete?.({ correct: false });
  }

  renderInner({ ...inner, id: inner.id || `${exercise.id}-inner` }, innerContainer, {
    onComplete: (result) => {
      if (resolved) return;
      resolved = true;
      clearInterval(interval);
      onComplete?.(result);
    },
  });
}
