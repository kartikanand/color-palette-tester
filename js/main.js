import { MAX_COLORS, contrast, formatRatio, grade, normalizeHex, parsePalette } from "./contrast.js";

const SAMPLE = ["#1a1a2e", "#f5f0e1", "#e94560", "#0f8b8d", "#ffc93c"];

const $ = (selector) => document.querySelector(selector);
const list = $("#colors");
const addButton = $("#add");
const status = $("#status");

// What is typed in each field, valid or not.
let values = [];

const palette = () => [...new Set(values.map(normalizeHex).filter(Boolean))];

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

// ---- Color fields ----

function colorField(value, index) {
  const name = `Color ${index + 1}`;
  const picker = el("input", { type: "color", value: normalizeHex(value) ?? "#000000", ariaLabel: `${name} picker` });
  const hex = el("input", {
    type: "text", value, placeholder: "#000000", spellcheck: false, autocomplete: "off", ariaLabel: `${name} hex value`,
  });
  const remove = el("button", { type: "button", className: "remove", textContent: "×", ariaLabel: `Remove ${name.toLowerCase()}` });

  const validate = () => hex.setAttribute("aria-invalid", String(hex.value.trim() !== "" && !normalizeHex(hex.value)));
  const change = (next) => {
    values[index] = next;
    validate();
    update();
  };

  picker.addEventListener("input", () => {
    hex.value = picker.value;
    change(picker.value);
  });
  hex.addEventListener("input", () => {
    const color = normalizeHex(hex.value);
    if (color) picker.value = color;
    change(hex.value);
  });
  hex.addEventListener("paste", (event) => {
    const colors = parsePalette(event.clipboardData.getData("text"));
    if (colors.length < 2) return;
    event.preventDefault();
    setPalette(colors);
    status.textContent = `Pasted ${colors.length} colors.`;
  });
  remove.addEventListener("click", () => {
    values.splice(index, 1);
    renderFields();
    update();
    (list.children[Math.min(index, values.length - 1)]?.querySelector(".remove") ?? addButton).focus();
  });

  validate();
  return el("li", {}, picker, hex, remove);
}

function renderFields() {
  list.replaceChildren(...values.map(colorField));
  addButton.disabled = values.length >= MAX_COLORS;
}

// ---- Results ----

function resultCell(background, text) {
  if (background === text) return el("td", { className: "same", textContent: "–" });
  const ratio = contrast(background, text);
  const result = grade(ratio);
  const sample = el("span", { className: "sample", textContent: "Aa", ariaHidden: "true" });
  sample.style.background = background;
  sample.style.color = text;
  const badge = el("span", { className: "grade", textContent: result });
  badge.dataset.grade = result;
  return el("td", {}, sample, el("span", { className: "ratio", textContent: formatRatio(ratio) }), badge);
}

function heading(color, scope) {
  const chip = el("span", { className: "chip" });
  chip.style.background = color;
  return el("th", { scope }, chip, color);
}

function renderResults(colors) {
  const enough = colors.length > 1;
  $("#empty").hidden = enough;
  $("#results").hidden = !enough;
  if (!enough) return;

  $("#grid thead").replaceChildren(
    el("tr", {}, el("td", { className: "corner", textContent: "bg ↓ text →" }), ...colors.map((c) => heading(c, "col"))),
  );
  $("#grid tbody").replaceChildren(
    ...colors.map((background) =>
      el("tr", {}, heading(background, "row"), ...colors.map((text) => resultCell(background, text)))),
  );

  // Contrast is the same both ways round, so count each pair once.
  let passing = 0;
  let total = 0;
  colors.forEach((a, i) => colors.slice(i + 1).forEach((b) => {
    total++;
    if (contrast(a, b) >= 4.5) passing++;
  }));
  $("#summary").textContent = `${passing} of ${total} ${total === 1 ? "pair works" : "pairs work"} for normal text.`;
}

// ---- State ----

const toHash = (colors) => "#" + colors.map((c) => c.slice(1)).join("-");

function update() {
  const colors = palette();
  renderResults(colors);
  history.replaceState(null, "", colors.length ? toHash(colors) : location.pathname + location.search);
}

function setPalette(colors) {
  values = [...colors];
  renderFields();
  update();
}

addButton.addEventListener("click", () => {
  values.push("");
  renderFields();
  list.lastElementChild.querySelector("[type=text]").focus();
});

$("#share").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    status.textContent = "Link copied.";
  } catch {
    status.textContent = "Couldn't copy. The link is in the address bar.";
  }
});

function load() {
  const shared = parsePalette(location.hash);
  setPalette(shared.length ? shared : SAMPLE);
}

addEventListener("hashchange", load);
load();
