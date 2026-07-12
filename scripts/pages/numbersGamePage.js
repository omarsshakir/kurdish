import { contentService } from "../services/contentService.js";
import { renderExercise } from "../components/exerciseEngine.js";
import { progressRingHtml, updateProgressRing } from "../components/progressRing.js";
import { icon } from "../icons.js";

const GAME_META = {
  "memory-games": {
    title: "لعبة الذاكرة",
    description: "شاهد كل سلسلة من الأرقام، ثم أعد بناءها بنفس الترتيب من الذاكرة.",
  },
  "timed-quiz": {
    title: "اختبار محدد بوقت",
    description: "أسئلة سريعة عن الأرقام — أجب قبل نفاد الوقت.",
  },
};

export async function renderNumbersGamePage(container, params) {
  const meta = GAME_META[params.gameId] || { title: "لعبة", description: "" };

  let items;
  try {
    items = await contentService.getNumbersGame(params.gameId);
  } catch {
    container.innerHTML = `<div class="page"><div class="empty-state">تعذّر العثور على هذه اللعبة. <a class="btn btn-secondary" href="#/numbers">العودة إلى الأرقام</a></div></div>`;
    return;
  }

  const total = items.length;
  const completed = new Set();

  container.innerHTML = `
    <div class="page fade-in">
      <a class="btn btn-ghost btn-sm" href="#/numbers">${icon("chevronRight", "flip-rtl")} كل الأرقام</a>

      <div class="page-toolbar" style="margin-top:var(--space-4);align-items:flex-start;">
        <div class="page-header" style="margin-bottom:0;">
          <span class="eyebrow">الأرقام · لعبة</span>
          <h1>${meta.title}</h1>
          <p class="text-secondary">${meta.description}</p>
        </div>
        <span class="spacer"></span>
        <div id="progress-ring">${progressRingHtml({ value: 0, size: 56, label: `0/${total}` })}</div>
      </div>

      <div id="exercise-list" class="exercise-list"></div>
    </div>
  `;

  const ring = container.querySelector("#progress-ring .progress-ring");
  const list = container.querySelector("#exercise-list");

  items.forEach((item, i) => {
    const wrapper = document.createElement("div");
    wrapper.className = "exercise-item";
    wrapper.innerHTML = `<span class="hint exercise-index">الجولة ${i + 1} من ${total}</span>`;
    const slot = document.createElement("div");
    wrapper.append(slot);
    list.append(wrapper);

    renderExercise(item, slot, {
      onComplete: () => {
        completed.add(item.id);
        updateProgressRing(ring, completed.size / total, `${completed.size}/${total}`);
      },
    });
  });
}
