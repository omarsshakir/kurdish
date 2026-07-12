import { icon } from "../icons.js";
import { animateCountUp } from "../utils.js";

const SECTIONS = [
  {
    path: "#/alphabet",
    iconName: "alphabet",
    title: "الأبجدية",
    desc: "تعلّم حروف الأبجدية السورانية الأربعة والثلاثين — أشكالها وأصواتها وكلمات توضيحية عليها.",
    tint: "alphabet",
    area: "a",
    featured: true,
  },
  {
    path: "#/vocabulary",
    iconName: "book",
    title: "المفردات",
    desc: "قاموس قابل للبحث لأكثر الكلمات الكردية استخدامًا، مع نطق صوتي وجمل توضيحية.",
    tint: "vocabulary",
    area: "v",
    featured: true,
  },
  {
    path: "#/grammar",
    iconName: "layers",
    title: "القواعد والتمارين",
    desc: "دروس منظّمة وتمارين تفاعلية تغطي قواعد اللغة السورانية بشكل كامل.",
    tint: "grammar",
    area: "g",
  },
  {
    path: "#/numbers",
    iconName: "grid",
    title: "الأرقام",
    desc: "تعلّم الأعداد الكردية من الصفر إلى المليارات، واستخدامها في الحياة اليومية.",
    tint: "numbers",
    area: "n",
  },
  {
    path: "#/listening",
    iconName: "headphones",
    title: "الاستماع",
    desc: "درّب أذنك على كلمات وجمل وحوارات وقصص منطوقة بصوت حقيقي.",
    tint: "listening",
    area: "l",
  },
];

const STATS = [
  { target: 34, suffix: "", label: "حرفًا" },
  { target: 2500, suffix: "+", label: "كلمة" },
  { target: 240, suffix: "+", label: "تمرينًا" },
  { target: 35, suffix: "+", label: "نشاط استماع" },
];

export async function renderHomePage(container) {
  container.innerHTML = `
    <section class="hero fade-in">
      <div class="mesh-bg" aria-hidden="true"><span></span><span></span><span></span></div>
      <span class="eyebrow">الكردية السورانية، من الأساس</span>
      <h1 class="hero-title">طريقة أهدأ لتعلّم <span class="kurdish hero-kurdish">کوردیی ناوەندی</span></h1>
      <p>الأبجدية، المفردات، القواعد، الأرقام، والاستماع — مكان واحد مركَّز لبناء طلاقة حقيقية، بلا تشتيت.</p>
      <div class="hero-stats stagger-in">
        ${STATS.map(
          (s, i) => `
          <div class="hero-stat">
            <span class="hero-stat-value tabular-nums" data-stat-index="${i}">٠</span>
            <span class="hero-stat-label">${s.label}</span>
          </div>
        `
        ).join("")}
      </div>
    </section>
    <div class="page" style="padding-top:0;">
      <div class="grid-bento stagger-in">
        ${SECTIONS.map(
          (s) => `
          <a class="card section-card ${s.featured ? "is-featured" : ""}" style="grid-area:${s.area};--accent:var(--tint-${s.tint});" href="${s.path}">
            <div class="section-card-head">
              <span class="section-icon">${icon(s.iconName)}</span>
              <h2>${s.title}</h2>
            </div>
            <p>${s.desc}</p>
            <span class="section-arrow">ابدأ التعلّم ${icon("arrowRight", "flip-rtl")}</span>
          </a>
        `
        ).join("")}
      </div>
    </div>
  `;

  container.querySelectorAll("[data-stat-index]").forEach((el, i) => {
    const stat = STATS[i];
    animateCountUp(stat.target, {
      suffix: stat.suffix,
      duration: 1000 + i * 150,
      onFrame: (text) => {
        el.textContent = text;
      },
    });
  });
}
