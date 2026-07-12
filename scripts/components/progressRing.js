function ringOffset(radius, value) {
  const circumference = 2 * Math.PI * radius;
  return circumference * (1 - Math.max(0, Math.min(1, value)));
}

export function progressRingHtml({ value, size = 44, label }) {
  const radius = size / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  return `
    <span class="progress-ring" style="width:${size}px;height:${size}px;" data-size="${size}" data-radius="${radius}">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <circle class="ring-track" cx="${size / 2}" cy="${size / 2}" r="${radius}" />
        <circle class="ring-value" cx="${size / 2}" cy="${size / 2}" r="${radius}"
          stroke-dasharray="${circumference}" stroke-dashoffset="${ringOffset(radius, value)}" />
      </svg>
      <span class="ring-label">${label ?? `${Math.round(value * 100)}%`}</span>
    </span>
  `;
}

/** Reactively update an already-rendered progress-ring's fill + label. */
export function updateProgressRing(ringEl, value, label) {
  if (!ringEl) return;
  const radius = Number(ringEl.dataset.radius);
  ringEl.querySelector(".ring-value").style.strokeDashoffset = ringOffset(radius, value);
  ringEl.querySelector(".ring-label").textContent = label ?? `${Math.round(value * 100)}%`;
}
