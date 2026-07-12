import { contentService } from "../services/contentService.js";
import { renderTabs } from "../components/tabs.js";
import { audioButtonHtml, bindAllAudioButtons } from "../components/audioButton.js";
import { icon } from "../icons.js";

const GROUPS = [
  { id: "words", label: "كلمات", icon: "volume" },
  { id: "sentences", label: "جمل", icon: "book" },
  { id: "dialogues", label: "حوارات", icon: "headphones" },
  { id: "stories", label: "قصص", icon: "layers" },
];

function activityCardHtml(group, item) {
  return `
    <div class="card card-pad-sm listening-card">
      ${audioButtonHtml(item.audioText, { label: item.title })}
      <div class="listening-card-text">
        <h3>${item.title}</h3>
        <p class="hint"><span class="kurdish">${item.transcript}</span></p>
      </div>
      <a class="btn btn-secondary btn-sm" href="#/listening/${group}/${item.id}">تدرّب ${icon("arrowRight", "flip-rtl")}</a>
    </div>
  `;
}

export async function renderListeningPage(container) {
  container.innerHTML = `
    <div class="page">
      <div class="page-header">
        <span class="eyebrow">الاستماع</span>
        <h1>درّب أذنك</h1>
        <p class="text-secondary">كلمات وجمل وحوارات وقصص منطوقة بصوت حقيقي، مع مهام للتأكد من فهمك.</p>
      </div>
      <div id="listening-tabs"></div>
      <div id="listening-list" class="grid" style="margin-top:var(--space-6);" aria-live="polite"></div>
    </div>
  `;

  const list = container.querySelector("#listening-list");
  const cache = new Map();

  async function loadGroup(groupId) {
    if (cache.has(groupId)) return cache.get(groupId);
    const data = await contentService.getListening(groupId);
    cache.set(groupId, data);
    return data;
  }

  async function draw(groupId) {
    list.innerHTML = `<div class="skeleton" style="height:4rem;"></div>`.repeat(4);
    let items = [];
    try {
      items = await loadGroup(groupId);
    } catch {
      list.innerHTML = `<div class="empty-state">تعذّر تحميل هذا المحتوى الآن.</div>`;
      return;
    }
    list.innerHTML = items.map((item) => activityCardHtml(groupId, item)).join("");
    bindAllAudioButtons(list);
  }

  renderTabs(container.querySelector("#listening-tabs"), {
    tabs: GROUPS.map((g) => ({ id: g.id, label: g.label })),
    activeId: GROUPS[0].id,
    onChange: draw,
  });

  draw(GROUPS[0].id);
}
