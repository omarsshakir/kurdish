import { store } from "../store.js";

const FAVORITES_KEY = "favoriteWordIds";
const DIFFICULT_KEY = "difficultWordIds";
const EXERCISE_STATS_KEY = "exerciseStats"; // { [exerciseId]: { attempts, correct, lastResult } }
const STREAK_KEY = "streak"; // { current, best, lastResultCorrect }

function toggleInSet(key, id) {
  const list = store.get(key, []);
  const set = new Set(list);
  if (set.has(id)) set.delete(id);
  else set.add(id);
  const next = [...set];
  store.set(key, next);
  return set.has(id);
}

export const progressService = {
  isFavorite(wordId) {
    return store.get(FAVORITES_KEY, []).includes(wordId);
  },
  toggleFavorite(wordId) {
    return toggleInSet(FAVORITES_KEY, wordId);
  },
  getFavoriteIds() {
    return store.get(FAVORITES_KEY, []);
  },

  isDifficult(wordId) {
    return store.get(DIFFICULT_KEY, []).includes(wordId);
  },
  toggleDifficult(wordId) {
    return toggleInSet(DIFFICULT_KEY, wordId);
  },
  getDifficultIds() {
    return store.get(DIFFICULT_KEY, []);
  },

  recordExerciseResult(exerciseId, correct) {
    store.update(EXERCISE_STATS_KEY, {}, (stats) => {
      const prev = stats[exerciseId] || { attempts: 0, correct: 0 };
      stats[exerciseId] = {
        attempts: prev.attempts + 1,
        correct: prev.correct + (correct ? 1 : 0),
        lastResult: correct,
      };
      return stats;
    });

    store.update(STREAK_KEY, { current: 0, best: 0 }, (streak) => {
      const current = correct ? streak.current + 1 : 0;
      return { current, best: Math.max(streak.best, current) };
    });
  },

  getMissedExerciseIds() {
    const stats = store.get(EXERCISE_STATS_KEY, {});
    return Object.entries(stats)
      .filter(([, s]) => s.lastResult === false)
      .map(([id]) => id);
  },

  getStreak() {
    return store.get(STREAK_KEY, { current: 0, best: 0 });
  },

  getOverallStats() {
    const stats = store.get(EXERCISE_STATS_KEY, {});
    const totals = Object.values(stats).reduce(
      (acc, s) => ({ attempts: acc.attempts + s.attempts, correct: acc.correct + s.correct }),
      { attempts: 0, correct: 0 }
    );
    return totals;
  },
};
