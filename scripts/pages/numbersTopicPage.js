import { contentService } from "../services/contentService.js";
import { renderExercise } from "../components/exerciseEngine.js";
import { stepProgressHtml, markStepDone, stepNumberHtml } from "../components/stepProgress.js";
import { audioButtonHtml, bindAllAudioButtons } from "../components/audioButton.js";
import { icon } from "../icons.js";

export async function renderNumbersTopicPage(container, params) {
  let topic;
  try {
    topic = await contentService.getNumbersTopic(params.topicId);
  } catch {
    container.innerHTML = `<div class="page"><div class="empty-state">تعذّر العثور على هذا الدرس. <a class="btn btn-secondary" href="#/numbers">العودة إلى الأرقام</a></div></div>`;
    return;
  }

  const total = topic.exercises.length;
  const completed = new Set();

  container.innerHTML = `
    <div class="page fade-in">
      <a class="btn btn-ghost btn-sm" href="#/numbers">${icon("chevronRight", "flip-rtl")} كل الأرقام</a>

      <div class="page-header" style="margin-top:var(--space-4);">
        <span class="eyebrow">الأرقام</span>
        <h1>${topic.title}</h1>
      </div>

      <section class="card card-pad">
        <h2 class="section-title">الدرس</h2>
        <p style="white-space:pre-line;">${topic.lesson.explanation}</p>
        <div class="lesson-examples">
          ${topic.lesson.examples
            .map(
              (ex) => `
              <div class="lesson-example">
                ${audioButtonHtml(ex.kurdish, { size: "btn-sm" })}
                <div class="lesson-example-text">
                  <p class="kurdish">${ex.kurdish}</p>
                  <p class="hint">${ex.english}${ex.note ? ` — ${ex.note}` : ""}</p>
                </div>
              </div>`
            )
            .join("")}
        </div>
      </section>

      <div class="page-toolbar" style="margin-top:var(--space-8);">
        <h2 class="section-title" style="margin-bottom:0;">التمارين</h2>
        <span class="spacer"></span>
        <span class="hint" id="progress-label">0 من ${total} مكتمل</span>
      </div>

      <div id="step-bar">${stepProgressHtml(total)}</div>

      <div id="exercise-list" class="exercise-list"></div>
    </div>
  `;

  bindAllAudioButtons(container);

  const progressLabel = container.querySelector("#progress-label");
  const stepBar = container.querySelector("#step-bar");
  const list = container.querySelector("#exercise-list");

  topic.exercises.forEach((exercise, i) => {
    const wrapper = document.createElement("div");
    wrapper.className = "exercise-item";
    wrapper.innerHTML = `<span class="hint exercise-index">${stepNumberHtml(i + 1)} من ${total}</span>`;
    const slot = document.createElement("div");
    wrapper.append(slot);
    list.append(wrapper);

    renderExercise(exercise, slot, {
      onComplete: () => {
        completed.add(exercise.id);
        progressLabel.textContent = `${completed.size} من ${total} مكتمل`;
        markStepDone(stepBar, i);
      },
    });
  });
}
