import { contentService } from "../services/contentService.js";
import { renderExercise } from "../components/exerciseEngine.js";
import { icon } from "../icons.js";

const TYPE_LABELS = {
  word: "كلمة",
  sentence: "جملة",
  dialogue: "حوار",
  story: "قصة",
};

export async function renderListeningActivityPage(container, params) {
  let items;
  try {
    items = await contentService.getListening(params.group);
  } catch {
    container.innerHTML = `<div class="page"><div class="empty-state">تعذّر تحميل هذا المحتوى الآن. <a class="btn btn-secondary" href="#/listening">العودة إلى الاستماع</a></div></div>`;
    return;
  }

  const item = items.find((i) => i.id === params.activityId);

  if (!item) {
    container.innerHTML = `<div class="page"><div class="empty-state">لم يتم العثور على هذا النشاط. <a class="btn btn-secondary" href="#/listening">العودة إلى الاستماع</a></div></div>`;
    return;
  }

  container.innerHTML = `
    <div class="page fade-in" style="max-width:38rem; padding-bottom:var(--space-12);">
      <a class="btn btn-ghost btn-sm" href="#/listening">${icon("chevronRight", "flip-rtl")} كل تمارين الاستماع</a>
      <div class="page-header" style="margin-top:var(--space-3); margin-bottom:var(--space-4);">
        <span class="eyebrow">${TYPE_LABELS[item.type] || item.type}</span>
        <h1>${item.title}</h1>
      </div>
      <div id="activity-slot"></div>
    </div>
  `;

  renderExercise(
    {
      id: item.id,
      type: "listeningWrapper",
      audioText: item.audioText,
      transcript: item.transcript,
      translation: item.translation,
      inner: item.task,
    },
    container.querySelector("#activity-slot"),
    {}
  );
}
