import { icon } from "../icons.js";
import { escapeHtml } from "../utils.js";
import { audioService } from "../services/audioService.js";
import { showToast } from "./toast.js";

/**
 * Markup for an audio play button. `text` is the Kurdish text to be spoken —
 * it's stashed in `data-audio-text` so `bindAllAudioButtons` can wire it up
 * after the surrounding HTML is inserted into the DOM.
 */
export function audioButtonHtml(text, { label = "", wide = false, size = "" } = {}) {
  return `<button class="audio-btn ${wide ? "wide" : ""} ${size}" type="button" data-audio-text="${escapeHtml(text)}" aria-label="${label ? `تشغيل نطق ${escapeHtml(label)}` : "تشغيل النطق"}">${icon("volume")}${wide ? `<span>${label || "استمع"}</span>` : ""}</button>`;
}

export function bindAudioButton(buttonEl, text, { rate = 1 } = {}) {
  if (!buttonEl || !text || buttonEl.dataset.audioBound) return;
  buttonEl.dataset.audioBound = "true";

  buttonEl.addEventListener("click", () => {
    if (buttonEl.classList.contains("is-playing")) {
      audioService.stop();
      buttonEl.classList.remove("is-playing");
      return;
    }

    audioService.play(text, {
      rate,
      onStart: () => {
        buttonEl.classList.remove("is-unavailable");
        buttonEl.classList.add("is-playing");
      },
      onEnd: () => {
        buttonEl.classList.remove("is-playing");
      },
      onError: () => {
        buttonEl.classList.remove("is-playing");
        buttonEl.classList.add("is-unavailable");
        showToast("الصوت غير متاح حاليًا.");
      },
    });
  });
}

// Above this many buttons, prefetching everything at once (e.g. the ~600
// word+example buttons on the unfiltered Vocabulary list) would fire a huge
// burst of TTS requests for content the user may never scroll to — instead
// those pages fall back to prefetching each button only as it nears the
// viewport, via IntersectionObserver.
const BULK_PREFETCH_THRESHOLD = 20;

/** Query all `[data-audio-text]` elements within a root and wire them up. */
export function bindAllAudioButtons(root) {
  const buttons = [...root.querySelectorAll("[data-audio-text]")];
  buttons.forEach((buttonEl) => bindAudioButton(buttonEl, buttonEl.dataset.audioText));

  if (buttons.length <= BULK_PREFETCH_THRESHOLD) {
    // A handful of buttons (a listening list, an alphabet letter's detail
    // page, a grammar topic's examples): warm the cache for all of them
    // right away, while the user is still reading, not after they click.
    audioService.prefetch(buttons.map((b) => b.dataset.audioText));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        audioService.prefetch([entry.target.dataset.audioText]);
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "200px" }
  );
  buttons.forEach((buttonEl) => observer.observe(buttonEl));
}
