import { contentService } from "../services/contentService.js";
import { renderSearchInput } from "../components/searchInput.js";

function letterCardHtml(letter) {
  return `
    <a class="card letter-card is-interactive" href="#/alphabet/${letter.id}">
      <span class="letter-glyph kurdish">${letter.letter}</span>
      <span class="letter-name">${letter.name}</span>
    </a>
  `;
}

export async function renderAlphabetPage(container) {
  container.innerHTML = `
    <div class="page">
      <div class="page-header">
        <span class="eyebrow">الأبجدية</span>
        <h1>الأبجدية السورانية، حرفًا بحرف</h1>
        <p class="text-secondary">34 حرفًا — اضغط على أي حرف لمعرفة صوته الكامل وأشكاله وكلمات توضيحية عليه.</p>
      </div>
      <div class="page-toolbar">
        <div id="alphabet-search"></div>
      </div>
      <div id="alphabet-grid" class="grid grid-alphabet stagger-in" aria-live="polite"></div>
    </div>
  `;

  const grid = container.querySelector("#alphabet-grid");
  let letters = [];

  try {
    letters = await contentService.getAlphabet();
  } catch {
    grid.innerHTML = `<div class="empty-state">تعذّر تحميل الأبجدية الآن. يُرجى تحديث الصفحة.</div>`;
    return;
  }

  function draw(list) {
    if (!list.length) {
      grid.innerHTML = `<div class="empty-state">لا توجد حروف مطابقة لبحثك.</div>`;
      return;
    }
    grid.innerHTML = list.map(letterCardHtml).join("");
  }

  draw(letters);

  renderSearchInput(container.querySelector("#alphabet-search"), {
    placeholder: "ابحث بالحرف أو الاسم أو الصوت…",
    onInput: (query) => {
      if (!query) return draw(letters);
      const q = query.toLowerCase();
      draw(
        letters.filter(
          (l) =>
            l.letter.includes(query) ||
            l.name.toLowerCase().includes(q) ||
            l.pronunciation.toLowerCase().includes(q)
        )
      );
    },
  });
}
