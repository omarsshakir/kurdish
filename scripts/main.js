import { renderNavbar } from "./components/navbar.js";
import { initToasts } from "./components/toast.js";
import { initModal } from "./components/modal.js";
import { initSpotlight } from "./components/spotlight.js";
import { initRouter, registerRoute } from "./router.js";
import { applyTheme } from "./store.js";
import { renderHomePage } from "./pages/homePage.js";
import { renderAlphabetPage } from "./pages/alphabetPage.js";
import { renderAlphabetDetailPage } from "./pages/alphabetDetailPage.js";
import { renderVocabularyPage } from "./pages/vocabularyPage.js";
import { renderGrammarPage } from "./pages/grammarPage.js";
import { renderGrammarTopicPage } from "./pages/grammarTopicPage.js";
import { renderListeningPage } from "./pages/listeningPage.js";
import { renderListeningActivityPage } from "./pages/listeningActivityPage.js";
import { renderNumbersPage } from "./pages/numbersPage.js";
import { renderNumbersTopicPage } from "./pages/numbersTopicPage.js";
import { renderNumbersGamePage } from "./pages/numbersGamePage.js";

applyTheme();

const navbarRoot = document.getElementById("navbar-root");
const { updateActive } = renderNavbar(navbarRoot);

initToasts(document.getElementById("toast-root"));
initModal(document.getElementById("modal-root"));
initSpotlight();

registerRoute("/", renderHomePage);
registerRoute("/alphabet", renderAlphabetPage);
registerRoute("/alphabet/:letterId", renderAlphabetDetailPage);
registerRoute("/vocabulary", renderVocabularyPage);
registerRoute("/grammar", renderGrammarPage);
registerRoute("/grammar/:topicId", renderGrammarTopicPage);
registerRoute("/listening", renderListeningPage);
registerRoute("/listening/:group/:activityId", renderListeningActivityPage);
registerRoute("/numbers", renderNumbersPage);
registerRoute("/numbers/game/:gameId", renderNumbersGamePage);
registerRoute("/numbers/:topicId", renderNumbersTopicPage);

const SECTIONS = new Set(["alphabet", "vocabulary", "grammar", "numbers", "listening"]);

/** Derives the current section from the path so tokens.css can re-tint
 * --accent per [data-section] — one design language, five personalities. */
function applySection(path) {
  const first = path.split("/").filter(Boolean)[0];
  if (SECTIONS.has(first)) {
    document.documentElement.setAttribute("data-section", first);
  } else {
    document.documentElement.removeAttribute("data-section");
  }
}

let isInitialLoad = true;

initRouter(document.getElementById("main-content"), {
  onRouteChange: (path) => {
    updateActive(path);
    applySection(path);
    // Move focus to the new page's content on in-app navigation (so keyboard/
    // screen-reader users land on what changed), but not on the very first
    // load — that would skip past the skip-link and nav on first Tab.
    if (!isInitialLoad) {
      document.getElementById("main-content").focus();
    }
    isInitialLoad = false;
  },
});
