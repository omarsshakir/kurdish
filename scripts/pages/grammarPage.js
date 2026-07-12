import { contentService } from "../services/contentService.js";
import { icon } from "../icons.js";

export async function renderGrammarPage(container) {
  container.innerHTML = `
    <div class="page">
      <div class="page-header">
        <span class="eyebrow">القواعد والتمارين</span>
        <h1>ابنِ قواعد اللغة السورانية، درسًا تلو الآخر</h1>
        <p class="text-secondary">كل درس يجمع بين شرح مختصر وتمارين عملية وتغذية راجعة فورية.</p>
      </div>
      <div id="topics-grid" class="grid grid-cards stagger-in" aria-live="polite"></div>
    </div>
  `;

  const grid = container.querySelector("#topics-grid");
  let topics = [];

  try {
    topics = await contentService.getGrammarTopics();
  } catch {
    grid.innerHTML = `<div class="empty-state">تعذّر تحميل دروس القواعد الآن. يُرجى تحديث الصفحة.</div>`;
    return;
  }

  grid.innerHTML = topics
    .sort((a, b) => a.order - b.order)
    .map(
      (topic) => `
        <a class="card section-card" href="#/grammar/${topic.id}">
          <span class="section-icon">${icon("layers")}</span>
          <h2>${topic.title}</h2>
          <p>${topic.description}</p>
          <span class="section-arrow">فتح الدرس ${icon("arrowRight", "flip-rtl")}</span>
        </a>
      `
    )
    .join("");
}
