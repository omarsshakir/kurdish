import { contentService } from "../services/contentService.js";
import { progressService } from "../services/progressService.js";
import { renderSearchInput } from "../components/searchInput.js";
import { renderTabs } from "../components/tabs.js";
import { audioButtonHtml, bindAllAudioButtons } from "../components/audioButton.js";
import { badgeHtml } from "../components/badge.js";
import { icon } from "../icons.js";

const CATEGORY_LABELS = {
  noun: "اسم",
  verb: "فعل",
  adjective: "صفة",
  adverb: "ظرف",
  pronoun: "ضمير",
  "question-word": "أداة استفهام",
  preposition: "حرف جر",
  conjunction: "أداة ربط",
  interjection: "تعجب",
};

const TOPIC_LABELS = {
  "food-drink": "الطعام والشراب",
  "family-relationships": "العائلة والعلاقات",
  animals: "الحيوانات",
  "home-furniture": "البيت والأثاث",
  "professions-jobs": "المهن والوظائف",
  "nature-weather": "الطبيعة والطقس",
  "emotions-feelings": "المشاعر والأحاسيس",
  "travel-transportation": "السفر والمواصلات",
  "clothing-accessories": "الملابس والإكسسوارات",
  "body-health": "الجسم والصحة",
  "time-calendar": "الوقت والتقويم",
  "colors-shapes": "الألوان والأشكال",
  "school-education": "المدرسة والتعليم",
  "technology-communication": "التكنولوجيا والتواصل",
  "sports-hobbies": "الرياضة والهوايات",
  "city-places": "المدينة والأماكن",
  "shopping-money": "التسوق والمال",
  "common-verbs": "أفعال شائعة",
  "common-adjectives": "صفات شائعة",
  "greetings-social": "التحيات والعبارات الاجتماعية",
  "music-arts": "الموسيقى والفنون",
  "agriculture-plants": "الزراعة والنباتات",
  "society-law-government": "المجتمع والحكومة والقانون",
  "safety-emergency": "السلامة والطوارئ",
  "tools-construction": "الأدوات والبناء",
};

function wordCountLabel(n) {
  if (n === 0) return "لا توجد كلمات";
  if (n === 1) return "كلمة واحدة";
  if (n === 2) return "كلمتان";
  if (n >= 3 && n <= 10) return `${n} كلمات`;
  return `${n} كلمة`;
}

function wordRowHtml(word) {
  const isFav = progressService.isFavorite(word.id);
  const isDiff = progressService.isDifficult(word.id);
  return `
    <div class="vocab-row card" data-id="${word.id}">
      <div class="vocab-row-main">
        ${audioButtonHtml(word.kurdish, { label: word.kurdish })}
        <div class="vocab-text">
          <div class="vocab-headline">
            <span class="kurdish vocab-word">${word.kurdish}</span>
            <span class="vocab-translit">${word.pronunciation}</span>
          </div>
          <div class="vocab-translations">
            <span class="kurdish">${word.arabic}</span>
            <span>${word.english}</span>
          </div>
        </div>
        <div class="vocab-meta">
          ${badgeHtml(CATEGORY_LABELS[word.category] || word.category)}
          <button class="btn btn-icon favorite-btn ${isFav ? "is-active" : ""}" data-action="favorite" aria-pressed="${isFav}" aria-label="تبديل الإضافة إلى المفضلة">
            ${icon(isFav ? "heartFilled" : "heart")}
          </button>
          <button class="btn btn-icon difficult-btn ${isDiff ? "is-active" : ""}" data-action="difficult" aria-pressed="${isDiff}" aria-label="وضع علامة صعبة" title="وضع علامة صعبة">
            ${icon("star")}
          </button>
          <button class="btn btn-icon expand-btn" data-action="expand" aria-label="إظهار جملة توضيحية" aria-expanded="false">
            ${icon("chevronRight")}
          </button>
        </div>
      </div>
      <div class="vocab-example" hidden>
        ${audioButtonHtml(word.example.kurdish, { size: "btn-sm" })}
        <div>
          <p class="kurdish">${word.example.kurdish}</p>
          <p class="hint"><span class="kurdish">${word.example.arabic}</span> · ${word.example.english}</p>
        </div>
      </div>
    </div>
  `;
}

export async function renderVocabularyPage(container) {
  container.innerHTML = `
    <div class="page">
      <div class="page-header">
        <span class="eyebrow">المفردات</span>
        <h1>قاموس سوراني حي</h1>
        <p class="text-secondary">ابحث، صفِّ، واحفظ الكلمات في مفضلتك أثناء بناء ثروتك اللغوية.</p>
      </div>

      <div id="vocab-tabs"></div>

      <div class="page-toolbar" style="margin-top:var(--space-4);">
        <div id="vocab-search"></div>
        <select class="select" id="topic-filter">
          <option value="">كل الموضوعات</option>
          ${Object.entries(TOPIC_LABELS).map(([value, label]) => `<option value="${value}">${label}</option>`).join("")}
        </select>
        <select class="select" id="category-filter">
          <option value="">كل الفئات</option>
          ${Object.entries(CATEGORY_LABELS).map(([value, label]) => `<option value="${value}">${label}</option>`).join("")}
        </select>
        <select class="select" id="sort-select">
          <option value="kurdish">ترتيب: الكردية أ-ي</option>
          <option value="arabic">ترتيب: العربية أ-ي</option>
          <option value="difficulty">ترتيب: الصعوبة</option>
        </select>
        <span class="spacer"></span>
        <span class="hint" id="result-count"></span>
      </div>

      <div id="vocab-list" class="fade-in" aria-live="polite"></div>
    </div>
  `;

  let words = [];
  const list = container.querySelector("#vocab-list");
  const resultCount = container.querySelector("#result-count");

  try {
    words = await contentService.getVocabulary();
  } catch {
    list.innerHTML = `<div class="empty-state">تعذّر تحميل القاموس الآن. يُرجى تحديث الصفحة.</div>`;
    return;
  }

  const state = { query: "", category: "", topic: "", sort: "kurdish", view: "all" };
  const difficultyRank = { beginner: 0, intermediate: 1, advanced: 2 };

  function getFiltered() {
    let result = words;

    if (state.view === "favorites") {
      const favIds = new Set(progressService.getFavoriteIds());
      result = result.filter((w) => favIds.has(w.id));
    } else if (state.view === "difficult") {
      const diffIds = new Set(progressService.getDifficultIds());
      result = result.filter((w) => diffIds.has(w.id));
    }

    if (state.category) {
      result = result.filter((w) => w.category === state.category);
    }

    if (state.topic) {
      result = result.filter((w) => w.topic === state.topic);
    }

    if (state.query) {
      const q = state.query.toLowerCase();
      result = result.filter(
        (w) =>
          w.kurdish.includes(state.query) ||
          w.english.toLowerCase().includes(q) ||
          w.arabic.includes(state.query) ||
          w.pronunciation.toLowerCase().includes(q)
      );
    }

    result = [...result].sort((a, b) => {
      if (state.sort === "arabic") return a.arabic.localeCompare(b.arabic, "ar");
      if (state.sort === "difficulty") return difficultyRank[a.difficulty] - difficultyRank[b.difficulty];
      return a.kurdish.localeCompare(b.kurdish, "ku");
    });

    return result;
  }

  function draw() {
    const filtered = getFiltered();
    resultCount.textContent = wordCountLabel(filtered.length);

    if (!filtered.length) {
      list.innerHTML = `<div class="empty-state">لا توجد كلمات مطابقة. جرّب بحثًا أو تصفية مختلفة.</div>`;
      return;
    }

    list.innerHTML = filtered.map(wordRowHtml).join("");
    bindAllAudioButtons(list);

    list.querySelectorAll(".vocab-row").forEach((row) => {
      const id = row.dataset.id;

      row.querySelector('[data-action="favorite"]').addEventListener("click", (e) => {
        e.stopPropagation();
        const active = progressService.toggleFavorite(id);
        const btn = e.currentTarget;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
        btn.innerHTML = icon(active ? "heartFilled" : "heart");
        if (state.view === "favorites" && !active) draw();
      });

      row.querySelector('[data-action="difficult"]').addEventListener("click", (e) => {
        e.stopPropagation();
        const active = progressService.toggleDifficult(id);
        const btn = e.currentTarget;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
        if (state.view === "difficult" && !active) draw();
      });

      row.querySelector('[data-action="expand"]').addEventListener("click", (e) => {
        e.stopPropagation();
        const example = row.querySelector(".vocab-example");
        const willShow = example.hidden;
        example.hidden = !willShow;
        e.currentTarget.setAttribute("aria-expanded", String(willShow));
        e.currentTarget.classList.toggle("is-rotated", willShow);
      });
    });
  }

  renderTabs(container.querySelector("#vocab-tabs"), {
    tabs: [
      { id: "all", label: "كل الكلمات" },
      { id: "favorites", label: "المفضلة" },
      { id: "difficult", label: "الصعبة" },
    ],
    activeId: state.view,
    onChange: (id) => {
      state.view = id;
      draw();
    },
  });

  renderSearchInput(container.querySelector("#vocab-search"), {
    placeholder: "ابحث بالكردية أو العربية أو الإنجليزية…",
    onInput: (query) => {
      state.query = query;
      draw();
    },
  });

  container.querySelector("#category-filter").addEventListener("change", (e) => {
    state.category = e.target.value;
    draw();
  });

  container.querySelector("#topic-filter").addEventListener("change", (e) => {
    state.topic = e.target.value;
    draw();
  });

  container.querySelector("#sort-select").addEventListener("change", (e) => {
    state.sort = e.target.value;
    draw();
  });

  draw();
}
