import { contentService } from "../services/contentService.js";
import { renderSearchInput } from "../components/searchInput.js";
import { audioButtonHtml, bindAllAudioButtons } from "../components/audioButton.js";
import { badgeHtml } from "../components/badge.js";
import { openModal } from "../components/modal.js";
import { icon } from "../icons.js";

const CATEGORY_LABELS = {
  ones: "الآحاد",
  teens: "العشرة إلى التسعة عشر",
  tens: "العشرات",
  multiplier: "المضاعِفات",
};

const DIFFICULTY_LABELS = {
  beginner: "مبتدئ",
  intermediate: "متوسط",
  advanced: "متقدم",
};

function numberCardHtml(entry) {
  return `
    <button class="card number-card is-interactive" data-id="${entry.id}" type="button">
      <span class="number-digit ${entry.digit.length > 4 ? "is-long" : ""}">${entry.digit}</span>
      <span class="kurdish number-word">${entry.kurdish}</span>
      <span class="number-translit">${entry.pronunciation}</span>
    </button>
  `;
}

function openNumberDetail(entry) {
  openModal({
    title: entry.kurdish,
    bodyHtml: `
      <div style="display:flex;align-items:center;gap:var(--space-4);margin-bottom:var(--space-4);">
        <span style="font-size:${entry.digit.length > 4 ? "1.5rem" : "2.5rem"};font-weight:700;overflow-wrap:anywhere;">${entry.digit}</span>
        ${audioButtonHtml(entry.kurdish, { label: entry.kurdish })}
      </div>
      <p class="hint">${badgeHtml(CATEGORY_LABELS[entry.category] || entry.category)} ${badgeHtml(DIFFICULTY_LABELS[entry.difficulty] || entry.difficulty)}</p>
      <p style="margin-top:var(--space-3);"><strong class="kurdish">${entry.arabic}</strong> · ${entry.english}</p>
      <p class="hint" style="margin-top:var(--space-1);">${entry.pronunciation}</p>
      <div class="lesson-example" style="margin-top:var(--space-4);">
        ${audioButtonHtml(entry.example.kurdish, { size: "btn-sm" })}
        <div class="lesson-example-text">
          <p class="kurdish">${entry.example.kurdish}</p>
          <p class="hint"><span class="kurdish">${entry.example.arabic}</span> · ${entry.example.english}</p>
        </div>
      </div>
    `,
    actions: [{ label: "إغلاق", variant: "primary" }],
  });
  bindAllAudioButtons(document.getElementById("modal-root"));
}

function topicCardHtml(topic) {
  return `
    <a class="card section-card" href="#/numbers/${topic.id}">
      <span class="section-icon">${icon("layers")}</span>
      <h2>${topic.title}</h2>
      <p>${topic.description}</p>
      <span class="section-arrow">فتح الدرس ${icon("arrowRight", "flip-rtl")}</span>
    </a>
  `;
}

export async function renderNumbersPage(container) {
  container.innerHTML = `
    <div class="page">
      <div class="page-header">
        <span class="eyebrow">الأرقام</span>
        <h1>اقرأ واكتب واستخدم الأعداد السورانية</h1>
        <p class="text-secondary">تعلّم كلمات الأعداد الأساسية، وكيفية دمجها لتكوين أي عدد، وكيف تظهر في الحياة اليومية.</p>
      </div>

      <div class="page-toolbar">
        <div id="number-search"></div>
        <select class="select" id="category-filter">
          <option value="">كل الفئات</option>
          ${Object.entries(CATEGORY_LABELS).map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}
        </select>
        <select class="select" id="difficulty-filter">
          <option value="">كل مستويات الصعوبة</option>
          <option value="beginner">مبتدئ</option>
          <option value="intermediate">متوسط</option>
          <option value="advanced">متقدم</option>
        </select>
        <span class="spacer"></span>
        <span class="hint" id="result-count"></span>
      </div>

      <div id="number-grid" class="grid grid-alphabet stagger-in" aria-live="polite"></div>

      <div class="page-toolbar" style="margin-top:var(--space-16);">
        <h2 class="section-title" style="margin-bottom:0;">دروس تكوين الأعداد</h2>
      </div>
      <div id="formation-topics" class="grid grid-cards stagger-in"></div>

      <div class="page-toolbar" style="margin-top:var(--space-8);">
        <h2 class="section-title" style="margin-bottom:0;">الأرقام في الحياة اليومية</h2>
      </div>
      <div id="real-life-topics" class="grid grid-cards stagger-in"></div>

      <div class="page-toolbar" style="margin-top:var(--space-8);">
        <h2 class="section-title" style="margin-bottom:0;">ألعاب تدريبية</h2>
      </div>
      <div class="grid grid-cards">
        <a class="card section-card" href="#/numbers/game/memory-games">
          <span class="section-icon">${icon("grid")}</span>
          <h2>لعبة الذاكرة</h2>
          <p>شاهد سلسلة من الأرقام، ثم تذكّر ترتيبها.</p>
          <span class="section-arrow">العب ${icon("arrowRight", "flip-rtl")}</span>
        </a>
        <a class="card section-card" href="#/numbers/game/timed-quiz">
          <span class="section-icon">${icon("loader")}</span>
          <h2>اختبار محدد بوقت</h2>
          <p>أسئلة سريعة عن الأرقام في سباق مع الوقت.</p>
          <span class="section-arrow">العب ${icon("arrowRight", "flip-rtl")}</span>
        </a>
      </div>
    </div>
  `;

  const grid = container.querySelector("#number-grid");
  const resultCount = container.querySelector("#result-count");
  let numbers = [];
  let topics = [];

  try {
    [numbers, topics] = await Promise.all([contentService.getNumbersCore(), contentService.getNumbersTopics()]);
  } catch {
    grid.innerHTML = `<div class="empty-state">تعذّر تحميل قسم الأرقام الآن. يُرجى تحديث الصفحة.</div>`;
    return;
  }

  const state = { query: "", category: "", difficulty: "" };

  function getFiltered() {
    let result = numbers;
    if (state.category) result = result.filter((n) => n.category === state.category);
    if (state.difficulty) result = result.filter((n) => n.difficulty === state.difficulty);
    if (state.query) {
      const q = state.query.toLowerCase();
      result = result.filter(
        (n) =>
          n.digit.includes(state.query) ||
          n.kurdish.includes(state.query) ||
          n.english.toLowerCase().includes(q) ||
          n.pronunciation.toLowerCase().includes(q)
      );
    }
    return result;
  }

  function draw() {
    const filtered = getFiltered();
    resultCount.textContent = filtered.length === 0 ? "لا توجد أرقام" : filtered.length === 1 ? "رقم واحد" : filtered.length === 2 ? "رقمان" : `${filtered.length} أرقام`;
    grid.innerHTML = filtered.length
      ? filtered.map(numberCardHtml).join("")
      : `<div class="empty-state">لا توجد أرقام مطابقة لبحثك.</div>`;

    grid.querySelectorAll(".number-card").forEach((card) => {
      card.addEventListener("click", () => {
        const entry = numbers.find((n) => n.id === card.dataset.id);
        if (entry) openNumberDetail(entry);
      });
    });
  }

  draw();

  renderSearchInput(container.querySelector("#number-search"), {
    placeholder: "ابحث عن رقم أو كلمة أو منزلة عددية…",
    onInput: (query) => {
      state.query = query;
      draw();
    },
  });

  container.querySelector("#category-filter").addEventListener("change", (e) => {
    state.category = e.target.value;
    draw();
  });

  container.querySelector("#difficulty-filter").addEventListener("change", (e) => {
    state.difficulty = e.target.value;
    draw();
  });

  const formationTopics = topics.filter((t) => t.group === "formation").sort((a, b) => a.order - b.order);
  const realLifeTopics = topics.filter((t) => t.group === "real-life").sort((a, b) => a.order - b.order);
  container.querySelector("#formation-topics").innerHTML = formationTopics.map(topicCardHtml).join("");
  container.querySelector("#real-life-topics").innerHTML = realLifeTopics.map(topicCardHtml).join("");
}
