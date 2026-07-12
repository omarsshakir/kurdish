import { icon } from "../icons.js";
import { debounce } from "../utils.js";

export function renderSearchInput(container, { placeholder = "بحث...", onInput, initialValue = "" }) {
  container.innerHTML = `
    <label class="search-input">
      <span class="visually-hidden">${placeholder}</span>
      ${icon("search")}
      <input class="input" type="search" placeholder="${placeholder}" value="${initialValue}" />
    </label>
  `;

  const input = container.querySelector("input");
  const debounced = debounce(onInput, 180);
  input.addEventListener("input", () => debounced(input.value.trim()));
  return input;
}
