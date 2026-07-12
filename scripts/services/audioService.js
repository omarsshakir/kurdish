import { CONFIG } from "../../config.js";

// Isolated Kurdish TTS integration. Every audio call in the app funnels through
// this module — nothing else touches fetch(), speechSynthesis, or CONFIG directly.

const audioCache = new Map(); // text -> Promise<object URL> (session-scoped)

// Caching the in-flight *promise* (not just the eventual URL) means a click
// that happens while a prefetch for the same text is still in the air joins
// that same request instead of firing a redundant second one — without this,
// a prefetch racing a real click would just double the network traffic and
// the click would get none of the head start.
function fetchRemoteAudioUrl(text) {
  if (audioCache.has(text)) return audioCache.get(text);

  const promise = (async () => {
    // kurdishtts.com silently truncates the synthesized audio at the first
    // literal newline in the request (confirmed: an identical dialogue sent
    // with \n between turns came back at 5.6s of audio vs. 15s for the same
    // text with newlines replaced by spaces) — dialogues/stories are the
    // multi-line content types, so this is what caused "the voice stops
    // after a few words". Flatten to spaces before sending; the original
    // `text` (with real newlines) is still what's cached/shown in the UI.
    const ttsSafeText = text.replace(/\s*\n+\s*/g, " ");

    // The API key is never sent from the browser — it lives only in the
    // Cloudflare Worker's secret store (see cloudflare-worker/README.md),
    // which attaches it server-side before forwarding to kurdishtts.com.
    const response = await fetch(CONFIG.TTS_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text: ttsSafeText, voice: CONFIG.TTS_VOICE }),
    });

    if (!response.ok) {
      throw new Error(`TTS request failed with status ${response.status}`);
    }

    const blob = await response.blob();
    return URL.createObjectURL(blob);
  })();

  promise.catch(() => audioCache.delete(text)); // don't let a failed attempt poison future retries
  audioCache.set(text, promise);
  return promise;
}

let currentAudioEl = null;

function stopCurrent() {
  if (currentAudioEl) {
    currentAudioEl.pause();
    currentAudioEl = null;
  }
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

function pickFallbackVoice(voices) {
  return (
    voices.find((v) => v.lang?.toLowerCase().startsWith("ckb")) ||
    voices.find((v) => v.lang?.toLowerCase().startsWith("ku")) ||
    voices.find((v) => v.lang?.toLowerCase().startsWith("ar")) ||
    voices[0] ||
    null
  );
}

/** Chrome loads its voice list asynchronously — getVoices() often returns []
 * on the very first call after page load, before 'voiceschanged' fires. */
function getVoicesAsync() {
  const synth = window.speechSynthesis;
  const existing = synth.getVoices();
  if (existing.length) return Promise.resolve(existing);
  return new Promise((resolve) => {
    const timeout = setTimeout(() => resolve(synth.getVoices()), 500);
    synth.addEventListener(
      "voiceschanged",
      () => {
        clearTimeout(timeout);
        resolve(synth.getVoices());
      },
      { once: true }
    );
  });
}

async function playWithSpeechSynthesis(text, { rate, onStart, onEnd, onError }) {
  const synth = window.speechSynthesis;
  if (!synth) {
    onError?.(new Error("Speech synthesis unavailable"));
    return;
  }

  const voices = await getVoicesAsync();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = rate;
  const voice = pickFallbackVoice(voices);
  if (voice) utterance.voice = voice;
  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = (e) => onError?.(e.error ? new Error(e.error) : e);

  // speechSynthesis.speak() called right after cancel() is a well-known
  // Chromium race that silently drops the utterance — a tick of breathing
  // room between the two reliably avoids it.
  setTimeout(() => synth.speak(utterance), 30);
}

async function playWithRemoteTts(text, { rate, onStart, onEnd, onError }) {
  const url = await fetchRemoteAudioUrl(text);
  const audioEl = new Audio(url);
  audioEl.playbackRate = rate;
  currentAudioEl = audioEl;
  audioEl.addEventListener("play", () => onStart?.());
  audioEl.addEventListener("ended", () => onEnd?.());
  audioEl.addEventListener("error", () => onError?.(new Error("Audio playback failed")));
  await audioEl.play();
}

// A single, persistent, module-level queue for all prefetch requests — not
// one scoped per call. bindAllAudioButtons() may call prefetch() once with a
// big batch (a small page) or many times with a single text each (viewport
// entries trickling in from an IntersectionObserver on a huge list like
// Vocabulary); a per-call limiter would let those hundreds of independent
// calls each start their own request immediately, defeating the whole point
// of throttling. Routing everything through one queue keeps the real
// concurrent-request count capped no matter how prefetch() gets invoked.
const MAX_CONCURRENT_PREFETCH = 3;
const prefetchQueue = [];
let activePrefetches = 0;

function pumpPrefetchQueue() {
  while (activePrefetches < MAX_CONCURRENT_PREFETCH && prefetchQueue.length) {
    const text = prefetchQueue.shift();
    activePrefetches++;
    fetchRemoteAudioUrl(text)
      .catch(() => {})
      .finally(() => {
        activePrefetches--;
        pumpPrefetchQueue();
      });
  }
}

export const audioService = {
  /**
   * Speak `text` aloud. Tries the configured remote KurdishTTS provider first,
   * falls back to the browser's speechSynthesis, and finally resolves quietly
   * (calling onError) if no audio path is available — never throws.
   */
  async play(text, { rate = 1, onStart, onEnd, onError } = {}) {
    stopCurrent();

    if (CONFIG.ENABLE_REMOTE_TTS && CONFIG.TTS_API_URL) {
      try {
        await playWithRemoteTts(text, { rate, onStart, onEnd, onError });
        return;
      } catch (err) {
        // Surfaced so a mismatched API contract (CORS, auth, response shape)
        // is debuggable in devtools instead of silently falling back.
        console.warn("[audioService] Remote KurdishTTS request failed, falling back to speechSynthesis:", err);
      }
    }

    try {
      await playWithSpeechSynthesis(text, { rate, onStart, onEnd, onError });
    } catch (err) {
      onError?.(err);
    }
  },

  stop() {
    stopCurrent();
  },

  isRemoteEnabled() {
    return Boolean(CONFIG.ENABLE_REMOTE_TTS && CONFIG.TTS_API_URL);
  },

  /**
   * Warm the cache for a batch of texts in the background (e.g. every audio
   * button on a freshly-rendered page), so the real remote TTS round trip
   * happens while the user is still reading/deciding, not after they click.
   * Best-effort: failures are swallowed since play() will simply fall back
   * to speechSynthesis for anything that didn't get prefetched in time.
   */
  prefetch(texts) {
    if (!CONFIG.ENABLE_REMOTE_TTS || !CONFIG.TTS_API_URL) return;
    texts.forEach((text) => {
      if (text && !audioCache.has(text) && !prefetchQueue.includes(text)) {
        prefetchQueue.push(text);
      }
    });
    pumpPrefetchQueue();
  },
};
