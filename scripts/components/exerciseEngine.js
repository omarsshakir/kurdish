import { choiceExercise } from "../exercises/choiceExercise.js";
import { textInputExercise } from "../exercises/textInputExercise.js";
import { matchingExercise } from "../exercises/matchingExercise.js";
import { reorderExercise } from "../exercises/reorderExercise.js";
import { completionExercise } from "../exercises/completionExercise.js";
import { listeningWrapper } from "../exercises/listeningWrapper.js";
import { memoryGame } from "../exercises/memoryGame.js";
import { timedWrapper } from "../exercises/timedWrapper.js";
import { progressService } from "../services/progressService.js";
import { bindAllAudioButtons } from "./audioButton.js";

const renderers = {
  choiceExercise,
  textInputExercise,
  matchingExercise,
  reorderExercise,
  completionExercise,
  listeningWrapper,
  memoryGame,
  timedWrapper,
};

/**
 * Renders any exercise type from content JSON into `container`, wires up any
 * audio buttons it contains, records the result in progressService, and
 * forwards the result to the caller's onComplete.
 */
export function renderExercise(exercise, container, { onComplete } = {}) {
  const renderer = renderers[exercise.type];

  if (!renderer) {
    container.innerHTML = `<div class="empty-state">نوع تمرين غير مدعوم: ${exercise.type}</div>`;
    return;
  }

  renderer(exercise, container, {
    renderInner: renderExercise,
    onComplete: (result) => {
      progressService.recordExerciseResult(exercise.id, result.correct);
      onComplete?.(result);
    },
  });

  bindAllAudioButtons(container);
}
