"use strict";

const element = (id) => document.getElementById(id);
const cases = window.BENCH_DATA?.cases;
const rowsize = 8;
const storageKey = "ivy.crypto-boundary.predictions.v1";
const statusLabels = {
  "pass": "Passed",
  "fail": "Failed",
  "not-run": "Not reached",
  "unrecorded": "No check recorded",
  "release": "Release",
  "hold": "Hold",
};
const authenticationLabels = {
  "pass": "Tag verifies",
  "fail": "Tag fails verification",
  "not-run": "Check is skipped",
};
const layers = [
  {
    title: "Envelope checks",
    stages: [
      ["nonce", "Sender nonce check", /nonce/i],
      ["authentication", "Record authentication", /tag/i],
    ],
  },
  {
    title: "Release checks",
    stages: [
      ["signature", "Release signature"],
      ["agreement", "Header and release agreement", /header|product/i],
      ["policy", "Station policy"],
      ["release", "Installer handoff"],
    ],
  },
];
const movement = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -rowsize, ArrowDown: rowsize};
const form = element("prediction");
const authentication = element("auth-prediction");
const release = element("release-prediction");
const predictions = loadPredictions();
const tabOnly = new Set();
let current;
let bytes;
let byteButtons;
let fieldButtons;
let selectedOffset;
let selectedField;
let baseline;
let comparing = false;
let tagCheck;

function node(tag, value, classes) {
  const result = document.createElement(tag);
  if (value !== undefined) result.textContent = value;
  if (classes) result.className = classes;
  return result;
}

function loadPredictions() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
  } catch {
    return {};
  }
}

function savedPrediction(id) {
  const result = predictions[id];
  if (result && Object.hasOwn(authenticationLabels, result.authentication)
      && ["hold", "release"].includes(result.release)) return result;
  return null;
}

function hexOffset(value) {
  return `0x${value.toString(16).toUpperCase().padStart(4, "0")}`;
}

function setText(id, value) {
  element(id).textContent = value;
}

function renderContext() {
  const sender = element("sender");
  sender.replaceChildren();
  const rows = [
    ["Key identity", current.key],
    ["Nonce", current.nonce],
  ];
  if (current.comparison) {
    const comparison = current.comparison;
    rows.push([`${comparison.label} · key identity`, comparison.key]);
    rows.push([`${comparison.label} · nonce`, comparison.nonce]);
  }
  for (const [label, value] of rows) {
    const row = node("div");
    const definition = node("dd");
    definition.append(node("code", value));
    row.append(node("dt", label), definition);
    sender.append(row);
  }
  const detail = element("comparison-detail");
  detail.textContent = current.comparison?.detail ?? "";
  detail.hidden = !detail.textContent;
}

function fieldFor(offset) {
  return current.fields.find((field) => offset >= field.offset && offset < field.offset + field.length);
}

function renderHex() {
  const grid = element("hex");
  const fragment = document.createDocumentFragment();
  byteButtons = [];
  for (let start = 0; start < bytes.length; start += rowsize) {
    const row = node("div", undefined, "hex-row");
    const address = node("span", hexOffset(start), "hex-address");
    address.setAttribute("aria-hidden", "true");
    row.append(address);
    const end = Math.min(start + rowsize, bytes.length);
    for (let offset = start; offset < end; offset += 1) {
      const byte = node("button", bytes[offset], "byte");
      byte.type = "button";
      byte.tabIndex = -1;
      byte.dataset.offset = String(offset);
      byte.setAttribute("aria-pressed", "false");
      const field = fieldFor(offset);
      byte.setAttribute("aria-label", `Offset ${offset}, ${field?.name ?? "unmapped"}, hex ${bytes[offset]}`);
      byteButtons.push(byte);
      row.append(byte);
    }
    fragment.append(row);
  }
  grid.replaceChildren(fragment);
  setText("byte-count", `${bytes.length} bytes`);
  element("hex-view").scrollTop = 0;
}

function renderComparison() {
  element("compare").setAttribute("aria-pressed", String(comparing));
  let changes = 0;
  for (const [offset, button] of byteButtons.entries()) {
    const changed = comparing && baseline[offset] !== bytes[offset];
    button.classList.toggle("changed", changed);
    if (changed) changes += 1;
  }
  setText("changes", comparing
    ? changes ? `${changes} ${changes === 1 ? "byte differs" : "bytes differ"} · underlined` : "All frame bytes match."
    : "");
  selectByte(selectedOffset);
}

function renderFields() {
  fieldButtons = new Map();
  for (const field of current.fields) {
    const button = node("button", field.name);
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => selectByte(field.offset, true));
    fieldButtons.set(field, button);
  }
  element("fields").replaceChildren(...fieldButtons.values());
}

function selectByte(offset, focus = false) {
  if (!byteButtons[offset]) return;
  const previousButton = byteButtons[selectedOffset];
  if (previousButton) {
    previousButton.tabIndex = -1;
    previousButton.setAttribute("aria-pressed", "false");
  }
  selectedOffset = offset;
  const field = fieldFor(offset);
  if (field !== selectedField) {
    fieldButtons.get(selectedField)?.setAttribute("aria-pressed", "false");
    changeFieldHighlight(selectedField, false);
    fieldButtons.get(field)?.setAttribute("aria-pressed", "true");
    changeFieldHighlight(field, true);
    selectedField = field;
  }

  const byte = byteButtons[offset];
  byte.tabIndex = 0;
  byte.setAttribute("aria-pressed", "true");
  setText("field-name", field?.name ?? "Unmapped byte");
  const comparison = comparing && baseline[offset] !== bytes[offset]
    ? ` · first delivery 0x${baseline[offset] ?? "—"}`
    : "";
  setText("selected-byte", `${hexOffset(offset)} / ${offset} · 0x${bytes[offset]}${comparison}`);
  setText("field-range", field
    ? `Offsets ${hexOffset(field.offset)}–${hexOffset(field.offset + field.length - 1)} · ${field.length} ${field.length === 1 ? "byte" : "bytes"}`
    : "Outside the listed fields");
  const value = element("field-value");
  value.hidden = true;
  if (/^(Product hint|Release hint)$/.test(field?.name)) {
    const raw = bytes.slice(field.offset, field.offset + field.length).join("");
    value.textContent = `Header value ${Number.parseInt(raw, 16)} · 0x${raw}`;
    value.hidden = false;
  }
  setText("field-detail", field?.detail ?? "");
  if (focus) {
    byte.focus({preventScroll: true});
    byte.scrollIntoView({block: "nearest", inline: "nearest"});
  }
}

function changeFieldHighlight(field, active) {
  if (!field) return;
  const end = Math.min(field.offset + field.length, byteButtons.length);
  for (let offset = field.offset; offset < end; offset += 1) {
    byteButtons[offset].classList.toggle("in-field", active);
  }
}

function proofOffset(event, fieldPattern) {
  if (Number.isInteger(event?.offset) && byteButtons[event.offset]) return event.offset;
  if (!fieldPattern) return undefined;
  const field = current.fields.find((entry) => fieldPattern.test(entry.name));
  if (!field) return undefined;
  const changed = bytes.findIndex((value, offset) => offset >= field.offset
    && offset < field.offset + field.length && baseline[offset] !== value);
  return changed === -1 ? field.offset : changed;
}

function renderEvent(stage, title, fieldPattern) {
  const event = current.events.find((entry) => entry.stage === stage);
  const status = event?.status ?? (stage === "nonce" ? "unrecorded" : "not-run");
  const item = node("li");
  const label = node("span", statusLabels[status] ?? status, "event-status");
  label.dataset.status = status;
  item.append(node("strong", title), label);
  if (event?.detail) item.append(node("p", event.detail));
  const offset = proofOffset(event, fieldPattern);
  if (event && Number.isInteger(offset)) {
    const field = fieldFor(offset);
    const button = node("button", `Inspect ${field?.name.toLowerCase() ?? "byte"} · ${hexOffset(offset)}`, "proof-link");
    button.type = "button";
    button.addEventListener("click", () => selectByte(offset, true));
    item.append(button);
  }
  return item;
}

function resetTagCheck() {
  tagCheck = null;
  element("browser-check-controls").hidden = true;
  if (current.events.some((event) => event.stage === "nonce" && event.status === "fail")) {
    setText("browser-check-scope", "The sender refused the proposed seal. No second frame exists to check.");
    return;
  }
  if (!globalThis.crypto?.subtle) {
    setText("browser-check-scope", "Web Crypto is unavailable in this browser context. Use the recorded native checks below.");
    return;
  }
  const nonce = current.fields.find((field) => field.name === "Nonce");
  const ciphertext = current.fields.find((field) => field.name === "Ciphertext");
  const tag = current.fields.find((field) => field.name === "Tag");
  const keySlot = current.fields.find((field) => field.name === "Key slot");
  if (!nonce || !ciphertext || !tag || !keySlot) {
    setText("browser-check-scope", "The capture does not provide the fields required for a tag check.");
    return;
  }
  tagCheck = {nonce, ciphertext, tag, keySlot, flipped: false, pending: false};
  element("browser-check-controls").hidden = false;
  setText("browser-check-scope", "This test checks a copy of the frame with a classroom key. It only measures AES-GCM authentication.");
  showTagByte();
}

function showTagByte() {
  const offset = tagCheck.tag.offset + tagCheck.tag.length - 1;
  const before = bytes[offset];
  const changed = (Number.parseInt(before, 16) ^ 1).toString(16).toUpperCase().padStart(2, "0");
  setText("tag-byte", `Byte ${hexOffset(offset)} (${offset}) · original 0x${before} · current 0x${tagCheck.flipped ? changed : before}`);
  setText("flip-tag", tagCheck.flipped ? "Restore original byte" : "Flip final tag bit");
  setText("browser-tag-result", "");
  element("check-tag").disabled = false;
  element("flip-tag").disabled = false;
}

async function checkTag() {
  const attempt = tagCheck;
  if (!attempt || attempt.pending || !savedPrediction(current.id)) return;
  attempt.pending = true;
  element("check-tag").disabled = true;
  element("flip-tag").disabled = true;
  setText("browser-tag-result", "Checking the tag…");

  const frame = Uint8Array.from(bytes, (byte) => Number.parseInt(byte, 16));
  if (attempt.flipped) frame[attempt.tag.offset + attempt.tag.length - 1] ^= 1;
  let result;
  try {
    const label = new TextEncoder().encode(`classroom aes key ${frame[attempt.keySlot.offset]}`);
    const material = await crypto.subtle.digest("SHA-256", label);
    const key = await crypto.subtle.importKey("raw", material, "AES-GCM", false, ["decrypt"]);
    await crypto.subtle.decrypt({
      name: "AES-GCM",
      iv: frame.slice(attempt.nonce.offset, attempt.nonce.offset + attempt.nonce.length),
      additionalData: frame.slice(0, attempt.nonce.offset),
      tagLength: attempt.tag.length * 8,
    }, key, frame.slice(attempt.ciphertext.offset));
    result = "Accepted by AES-GCM.";
  } catch (error) {
    result = error.name === "OperationError"
      ? "Rejected by AES-GCM."
      : "The browser could not run this AES-GCM check.";
  } finally {
    if (tagCheck === attempt) {
      attempt.pending = false;
      element("check-tag").disabled = false;
      element("flip-tag").disabled = false;
      setText("browser-tag-result", result);
    }
  }
}

function renderEvidence(prediction, focus = false) {
  const actualAuth = current.events.find((event) => event.stage === "authentication")?.status ?? "not-run";
  const verdict = element("verdict");
  verdict.dataset.status = current.verdict;
  verdict.textContent = `${statusLabels[current.verdict] ?? current.verdict} · ${current.releasedBytes} bytes delivered`;
  setText("prediction-result", `Saved prediction: ${authenticationLabels[prediction.authentication]}; ${statusLabels[prediction.release].toLowerCase()} the image. `
    + `${Number(prediction.authentication === actualAuth) + Number(prediction.release === current.verdict)} of 2 outcomes matched.`);
  const evidence = element("evidence-layers");
  evidence.replaceChildren();
  for (const {title, stages} of layers) {
    const section = node("section");
    const list = node("ol");
    for (const [stage, label, fieldPattern] of stages) list.append(renderEvent(stage, label, fieldPattern));
    section.append(node("h3", title), list);
    evidence.append(section);
  }
  setText("command", `python3 lab.py inspect ${current.id}`);
  resetTagCheck();
  element("evidence").hidden = false;
  if (focus) element("evidence-heading").focus();
}

function showCase(caseId) {
  current = cases.find((entry) => entry.id === caseId) ?? cases[0];
  bytes = (current.hex.match(/.{2}/g) ?? []).map((value) => value.toUpperCase());
  setText("product", current.device.product);
  setText("installed", current.device.installed);
  setText("case-description", current.description);
  renderContext();
  renderFields();
  renderHex();
  selectedOffset = undefined;
  selectedField = undefined;
  element("compare-row").hidden = current === cases[0];
  comparing = false;
  renderComparison();
  selectByte(0);
  const prediction = savedPrediction(current.id);
  form.reset();
  authentication.disabled = Boolean(prediction);
  release.disabled = Boolean(prediction);
  form.querySelector("button").disabled = Boolean(prediction);
  tagCheck = null;
  element("evidence").hidden = true;
  setText("storage-status", prediction ? saveMessage() : "");
  if (!prediction) return;
  authentication.value = prediction.authentication;
  release.value = prediction.release;
  renderEvidence(prediction);
}

function saveMessage() {
  return tabOnly.has(current.id)
    ? "First prediction recorded for this open tab."
    : "Your first prediction is saved.";
}

function submitPrediction(event) {
  event.preventDefault();
  if (savedPrediction(current.id)) return;
  const prediction = {authentication: authentication.value, release: release.value};
  predictions[current.id] = prediction;
  try {
    localStorage.setItem(storageKey, JSON.stringify(predictions));
  } catch {
    tabOnly.add(current.id);
  }
  authentication.disabled = true;
  release.disabled = true;
  form.querySelector("button").disabled = true;
  setText("storage-status", saveMessage());
  renderEvidence(prediction, true);
}

function moveByte(event) {
  if (!event.target.matches(".byte")) return;
  const offset = Number(event.target.dataset.offset);
  let next;
  if (Object.hasOwn(movement, event.key)) next = offset + movement[event.key];
  if (event.key === "Home") next = 0;
  if (event.key === "End") next = bytes.length - 1;
  if (next === undefined) return;
  event.preventDefault();
  selectByte(Math.max(0, Math.min(next, bytes.length - 1)), true);
}

function initialize() {
  if (!Array.isArray(cases) || !cases.length) {
    element("data-error").hidden = false;
    setText("data-error", "The bench capture is missing. Keep bench-data.js beside this page.");
    return;
  }
  baseline = (cases[0].hex.match(/.{2}/g) ?? []).map((value) => value.toUpperCase());
  const picker = element("case");
  for (const item of cases) {
    const option = node("option", item.title);
    option.value = item.id;
    picker.append(option);
  }
  picker.addEventListener("change", () => showCase(picker.value));
  const hex = element("hex");
  hex.addEventListener("click", (event) => {
    const button = event.target.closest(".byte");
    if (button) selectByte(Number(button.dataset.offset), true);
  });
  hex.addEventListener("keydown", moveByte);
  element("compare").addEventListener("click", () => {
    comparing = !comparing;
    renderComparison();
  });
  form.addEventListener("submit", submitPrediction);
  element("check-tag").addEventListener("click", checkTag);
  element("flip-tag").addEventListener("click", () => {
    if (!tagCheck || tagCheck.pending) return;
    tagCheck.flipped = !tagCheck.flipped;
    showTagByte();
  });
  showCase(picker.value);
  element("workspace").hidden = false;
}

initialize();
