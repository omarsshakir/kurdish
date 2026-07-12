import { icon } from "../icons.js";
import { audioService } from "../services/audioService.js";
import { showToast } from "../components/toast.js";
import { feedbackHtml } from "./shared.js";

const SPEEDS = [0.75, 1, 1.25];

/**
 * Wraps any inner exercise with audio playback controls, speed selection, and
 * a transcript/translation reveal. If `inner` is omitted, renders a simple
 * "listen and repeat" practice card with no graded answer.
 *
 * Uses class selectors scoped to `container`, never `id` — a page can render
 * more than one listeningWrapper instance (e.g. a topic with multiple
 * listening tasks), and duplicate DOM ids are invalid HTML and break
 * page-wide id lookups.
 */
export function listeningWrapper(exercise, container, { onComplete, renderInner } = {}) {
  const { audioText, transcript, translation, inner } = exercise;
  let rate = 1;

  container.innerHTML = `
    <div class="listening-shell">
      <div class="audio-controls">
        <button class="audio-btn wide play-btn" type="button" aria-label="تشغيل الصوت">
          ${icon("volume")}<span>استماع</span>
        </button>
        <div class="playback-speeds" role="group" aria-label="سرعة التشغيل">
          ${SPEEDS.map((s) => `<button class="speed-btn ${s === 1 ? "is-active" : ""}" data-speed="${s}">${s}×</button>`).join("")}
        </div>
        <div class="reveal-controls">
          ${transcript ? `<button class="btn btn-ghost btn-sm transcript-btn" type="button">النص</button>` : ""}
          ${translation ? `<button class="btn btn-ghost btn-sm translation-btn" type="button">الترجمة</button>` : ""}
        </div>
      </div>
      ${transcript ? `<p class="kurdish transcript-text transcript-reveal" hidden>${transcript}</p>` : ""}
      ${translation ? `<p class="transcript-text translation-reveal" hidden>${translation}</p>` : ""}
      <div class="inner-exercise" style="margin-top:var(--space-4);"></div>
    </div>
  `;

  const playBtn = container.querySelector(".play-btn");
  const speedButtons = [...container.querySelectorAll(".speed-btn")];

  function play() {
    audioService.play(audioText, {
      rate,
      onStart: () => {
        playBtn.classList.add("is-playing");
        playBtn.classList.remove("is-unavailable");
      },
      onEnd: () => playBtn.classList.remove("is-playing"),
      onError: () => {
        playBtn.classList.remove("is-playing");
        playBtn.classList.add("is-unavailable");
        showToast("الصوت غير متاح حاليًا.");
      },
    });
  }

  playBtn.addEventListener("click", play);

  speedButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      rate = Number(btn.dataset.speed);
      speedButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
    });
  });

  const transcriptBtn = container.querySelector(".transcript-btn");
  const transcriptEl = container.querySelector(".transcript-reveal");
  transcriptBtn?.addEventListener("click", () => {
    const willShow = transcriptEl.hidden;
    transcriptEl.hidden = !willShow;
    transcriptBtn.textContent = willShow ? "إخفاء النص" : "النص";
  });

  const translationBtn = container.querySelector(".translation-btn");
  const translationEl = container.querySelector(".translation-reveal");
  translationBtn?.addEventListener("click", () => {
    const willShow = translationEl.hidden;
    translationEl.hidden = !willShow;
    translationBtn.textContent = willShow ? "إخفاء الترجمة" : "الترجمة";
  });

  const innerContainer = container.querySelector(".inner-exercise");

  if (inner) {
    renderInner({ ...inner, id: inner.id || `${exercise.id}-inner` }, innerContainer, { onComplete });
  } else {
    innerContainer.innerHTML = `
      <button class="btn btn-primary practiced-btn" type="button">تدرّبت على هذا</button>
      <div class="exercise-feedback-slot"></div>
    `;
    innerContainer.querySelector(".practiced-btn").addEventListener("click", (e) => {
      e.target.disabled = true;
      innerContainer.querySelector(".exercise-feedback-slot").innerHTML = feedbackHtml(true, "عمل رائع — التكرار هو ما يرسّخ النطق الصحيح.");
      onComplete?.({ correct: true });
    });
  }
}
