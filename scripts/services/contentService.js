const cache = new Map();

async function fetchJson(path) {
  if (cache.has(path)) return cache.get(path);
  const promise = fetch(path).then((res) => {
    if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
    return res.json();
  });
  cache.set(path, promise);
  try {
    return await promise;
  } catch (err) {
    cache.delete(path);
    throw err;
  }
}

export const contentService = {
  getAlphabet: () => fetchJson("data/alphabet.json"),
  getVocabulary: () => fetchJson("data/vocabulary.json"),
  getGrammarTopics: () => fetchJson("data/grammar/topics.json"),
  getGrammarTopic: (id) => fetchJson(`data/grammar/${id}.json`),
  getListening: (group) => fetchJson(`data/listening/${group}.json`),
  getNumbersCore: () => fetchJson("data/numbers/core-numbers.json"),
  getNumbersTopics: () => fetchJson("data/numbers/topics.json"),
  getNumbersTopic: (id) => fetchJson(`data/numbers/${id}.json`),
  getNumbersGame: (id) => fetchJson(`data/numbers/${id}.json`),
};
