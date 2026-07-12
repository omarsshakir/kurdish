import { contentService } from "../services/contentService.js";
import { audioButtonHtml, bindAllAudioButtons } from "../components/audioButton.js";
import { icon } from "../icons.js";

function formRow(label, value) {
  return `
    <div class="form-row">
      <span class="hint">${label}</span>
      <span class="kurdish form-value">${value ?? "—"}</span>
    </div>
  `;
}

function exampleRow(example) {
  return `
    <li class="example-row">
      ${audioButtonHtml(example.kurdish)}
      <div class="example-text">
        <span class="kurdish example-kurdish">${example.kurdish}</span>
        <span class="example-pron">${example.pronunciation}</span>
        <span class="example-translation"><span class="kurdish">${example.arabic}</span> · ${example.english}</span>
      </div>
    </li>
  `;
}

export async function renderAlphabetDetailPage(container, params) {
  let letters;
  try {
    letters = await contentService.getAlphabet();
  } catch {
    container.innerHTML = `<div class="page"><div class="empty-state">تعذّر تحميل الأبجدية الآن.</div></div>`;
    return;
  }

  const index = letters.findIndex((l) => l.id === params.letterId);
  const letter = letters[index];

  if (!letter) {
    container.innerHTML = `<div class="page"><div class="empty-state">لم يتم العثور على هذا الحرف. <a class="btn btn-secondary" href="#/alphabet">العودة إلى الأبجدية</a></div></div>`;
    return;
  }

  const prev = letters[(index - 1 + letters.length) % letters.length];
  const next = letters[(index + 1) % letters.length];
  const similar = letter.similarLetters
    .map((ch) => letters.find((l) => l.letter === ch))
    .filter(Boolean);

  container.innerHTML = `
    <div class="page letter-detail fade-in">
      <a class="btn btn-ghost btn-sm" href="#/alphabet">${icon("chevronRight", "flip-rtl")} كل الحروف</a>

      <div class="detail-layout" style="margin-top:var(--space-6);">
        <div>
          <div class="card card-pad letter-hero">
            <span class="letter-glyph-xl kurdish">${letter.letter}</span>
            <div class="letter-hero-meta">
              <h1>${letter.name}</h1>
              <p class="text-secondary">${letter.pronunciation}</p>
              <div style="display:flex;gap:var(--space-2);align-items:center;">
                <span class="badge badge-accent">الرمز الصوتي ${letter.ipa}</span>
                <span class="badge">الحرف ${letter.order} من 34</span>
              </div>
            </div>
            ${audioButtonHtml(letter.examples[0]?.kurdish ?? letter.letter, { wide: true, label: "استمع" })}
          </div>

          <section class="card card-pad" style="margin-top:var(--space-6);">
            <h2 class="section-title">أشكال الحرف</h2>
            <div class="forms-grid">
              ${formRow("منفصل", letter.forms.isolated)}
              ${formRow("بداية الكلمة", letter.forms.initial)}
              ${formRow("وسط الكلمة", letter.forms.medial)}
              ${formRow("نهاية الكلمة", letter.forms.final)}
            </div>
          </section>

          <section class="card card-pad" style="margin-top:var(--space-6);">
            <h2 class="section-title">كلمات توضيحية</h2>
            <ul class="example-list">
              ${letter.examples.map(exampleRow).join("")}
            </ul>
          </section>

          <section class="card card-pad" style="margin-top:var(--space-6);">
            <h2 class="section-title">ملاحظات حول الكتابة</h2>
            <p>${letter.writingNotes}</p>
            <p class="hint" style="margin-top:var(--space-2);">أقرب حرف عربي مماثل: <span class="kurdish">${letter.arabicEquivalent}</span></p>
          </section>
        </div>

        <aside>
          <section class="card card-pad">
            <h2 class="section-title">حروف متشابهة</h2>
            ${
              similar.length
                ? `<div class="similar-list">${similar
                    .map(
                      (s) => `<a class="card card-pad-sm similar-item" href="#/alphabet/${s.id}"><span class="kurdish">${s.letter}</span><span class="hint">${s.name}</span></a>`
                    )
                    .join("")}</div>`
                : `<p class="hint">لا توجد حروف يشيع الخلط بينها.</p>`
            }
          </section>

          <section class="card card-pad" style="margin-top:var(--space-6);">
            <h2 class="section-title">تصفّح</h2>
            <div class="letter-nav">
              <a class="btn btn-secondary btn-sm" href="#/alphabet/${prev.id}">${icon("chevronRight", "flip-rtl")} <span class="kurdish">${prev.letter}</span></a>
              <a class="btn btn-secondary btn-sm" href="#/alphabet/${next.id}"><span class="kurdish">${next.letter}</span> ${icon("chevronLeft", "flip-rtl")}</a>
            </div>
          </section>
        </aside>
      </div>
    </div>
  `;

  bindAllAudioButtons(container);
}
