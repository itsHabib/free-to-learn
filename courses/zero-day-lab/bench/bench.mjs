import {
  DIAG_ARENA_LAYOUT,
  arm64FlagsForCmp64,
  auditFrameBounds,
  encodeLittleEndian16,
  parseHeaderInput,
  simulateTraceGate,
} from '../model.mjs';

let currentLen = -4;
let currentStep = 4;
let mode = 'buggy'; // 'buggy' | 'fixed'
let recordedTraces = null;

const DEFAULT_DISASM = {
  buggy: [
    { address: '0x1000004b0', offset: '+0', word: '0x7101001f', text: 'cmp w0, #0x40' },
    { address: '0x1000004b4', offset: '+4', word: '0x1a80c3e8', text: 'csel w8, wzr, w0, gt' },
    { address: '0x1000004b8', offset: '+8', word: '0x92403d00', text: 'and x0, x8, #0xffff' },
    { address: '0x1000004bc', offset: '+12', word: '0xd65f03c0', text: 'ret' },
  ],
  fixed: [
    { address: '0x1000004c0', offset: '+0', word: '0x7101001f', text: 'cmp w0, #0x40' },
    { address: '0x1000004c4', offset: '+4', word: '0x1a8083e8', text: 'csel w8, wzr, w0, hi' },
    { address: '0x1000004c8', offset: '+8', word: '0x92403d00', text: 'and x0, x8, #0xffff' },
    { address: '0x1000004cc', offset: '+12', word: '0xd65f03c0', text: 'ret' },
  ],
};

const STEP_CAPTIONS = [
  'Step 0 (Entry): <code>diag_arena_t</code> initialized with clean sentinels; <code>int16_t len</code> sign-extended into <code>w0</code>.',
  'Step 1 (Compare): <code>cmp w0, #0x40</code> subtracts <code>64</code> and writes hardware <code>N Z C V</code> flags.',
  'Step 2 (Select): <code>csel</code> tests <code>gt</code> (signed) vs <code>hi</code> (unsigned) and picks <code>wzr</code> (0) or <code>w0</code>.',
  'Step 3 (Cast): <code>and x0, x8, #0xffff</code> masks the low 16 bits into <code>x0</code> (<code>planned</code> copy length).',
  'Step 4 (Arena Sink): Bounded diagnostic sink fills <code>min(planned, 32)</code> bytes of <code>diag_arena_t</code> with <code>0xaa</code>.',
];

const $ = id => document.getElementById(id);

const predictForm = $('predict-form');
const predictFeedback = $('predict-feedback');
const lenInput = $('len-input');
const lenSlider = $('len-slider');
const sliderReadout = $('slider-readout');
const inputError = $('input-error');
const modeBuggy = $('mode-buggy');
const modeFixed = $('mode-fixed');
const chips = [...document.querySelectorAll('.chip')];
const scrubSection = $('scrub-section');
const stepPrev = $('step-prev');
const stepNext = $('step-next');
const stepSlider = $('step-slider');
const stepBadge = $('step-badge');
const stepCaption = $('step-caption');
const stepCalloutText = $('step-callout-text');
const stepTicks = [...document.querySelectorAll('.step-tick')];

const hexOff = n => `+0x${n.toString(16).padStart(2, '0')}`;

predictForm.addEventListener('submit', e => {
  e.preventDefault();
  const choice = new FormData(predictForm).get('guess');
  if (!choice) {
    predictFeedback.hidden = false;
    predictFeedback.className = 'feedback';
    predictFeedback.textContent = 'Select one option first.';
    return;
  }
  predictFeedback.hidden = false;
  if (choice === '65532') {
    predictFeedback.className = 'feedback ok';
    predictFeedback.innerHTML = '<strong>Exact match.</strong> Because <code>-4 &gt; 64</code> is false, execution skips <code>return 0;</code> and casts <code>(uint16_t)-4</code> to <code>65,532</code> bytes.';
  } else {
    predictFeedback.className = 'feedback bad';
    predictFeedback.innerHTML = '<strong>Surprise from signed comparison.</strong> <code>-4 &gt; 64</code> is false, so the buggy gate lets <code>-4</code> through and <code>(uint16_t)len</code> wraps it to <code>65,532</code> bytes.';
  }
});

function getActiveTrace(len) {
  const recorded = recordedTraces?.runs?.find(r => r.signed === len) ?? null;
  const disasm = recordedTraces?.disassembly ?? DEFAULT_DISASM;
  return {
    trace: recorded ?? simulateTraceGate(len),
    isRecorded: Boolean(recorded),
    disasm,
  };
}

function renderDisasmList(containerId, insns, stepIdx, variantClass) {
  const el = $(containerId);
  el.innerHTML = '';

  const rows = [
    { step: 0, off: 'init', word: '32B', text: 'diag_arena_t sentinel setup' },
    ...insns.slice(0, 3).map((insn, idx) => ({
      step: idx + 1,
      off: `${insn.address.slice(-4)} (${insn.offset})`,
      word: insn.word,
      text: insn.text,
    })),
    {
      step: 4,
      off: `${insns[3].address.slice(-4)} (${insns[3].offset})`,
      word: insns[3].word,
      text: `${insns[3].text} -> diag_arena_fill(min(planned, 32))`,
    },
  ];

  for (const row of rows) {
    const active = row.step === stepIdx;
    const div = document.createElement('div');
    div.className = `disasm-row${active ? ` active ${variantClass}` : ''}`;
    div.innerHTML =
      `<span class="pc-mark">${active ? '->' : ''}</span>`
      + `<span class="insn-off">${row.off}</span>`
      + `<span class="insn-main"><span class="insn-word">${row.word}</span> <span class="insn-text">${row.text}</span></span>`;
    el.appendChild(div);
  }
}

function renderRegisterBadges(containerId, variantData, insns, stepIdx) {
  const el = $(containerId);
  const cur = variantData.steps[stepIdx];
  const prev = stepIdx > 0 ? variantData.steps[stepIdx - 1] : null;
  const pcLabel = stepIdx === 0 ? 'entry' : insns[Math.min(stepIdx - 1, 3)].address;

  const nzcvStr = `N=${cur.nzcv.N} Z=${cur.nzcv.Z} C=${cur.nzcv.C} V=${cur.nzcv.V}`;
  const prevNzcv = prev ? `N=${prev.nzcv.N} Z=${prev.nzcv.Z} C=${prev.nzcv.C} V=${prev.nzcv.V}` : null;

  const badges = [
    { key: 'PC', val: pcLabel, changed: stepIdx > 0 },
    { key: 'w0', val: cur.w0, changed: stepIdx === 0 },
    { key: 'NZCV', val: nzcvStr, changed: prev ? nzcvStr !== prevNzcv || stepIdx === 1 : false },
    { key: 'w8', val: cur.w8, changed: prev ? cur.w8 !== prev.w8 || stepIdx === 2 : false },
    {
      key: 'planned',
      val: `${cur.planned.toLocaleString('en-US')} B`,
      changed: prev ? cur.planned !== prev.planned || stepIdx === 3 : false,
      tone: cur.planned > 64 ? 'danger' : stepIdx >= 3 ? 'safe' : '',
    },
  ];

  el.innerHTML = '';
  for (const b of badges) {
    const span = document.createElement('div');
    let cls = 'reg-badge';
    if (b.tone) cls += ` ${b.tone}`;
    else if (b.changed) cls += ' changed';
    span.className = cls;
    span.innerHTML = `<span class="rk">${b.key}</span><span class="rv">${b.val}</span>`;
    el.appendChild(span);
  }
}

function renderStepCallout(enc, trace, stepIdx) {
  const bStep = trace.buggy.steps[stepIdx];
  const fStep = trace.fixed.steps[stepIdx];
  const flags = bStep.nzcv;

  if (stepIdx === 0) {
    stepCalloutText.textContent =
      `Entry places wire header ${enc.wireHex} (${enc.i16} signed) into register w0 as ${bStep.w0} while all 32 bytes of diag_arena_t start intact.`;
    return;
  }
  if (stepIdx === 1) {
    stepCalloutText.textContent =
      `cmp w0, #0x40 subtracts 64 from ${bStep.w0} and latches hardware flags N=${flags.N}, Z=${flags.Z}, C=${flags.C}, V=${flags.V} for both gates.`;
    return;
  }
  if (stepIdx === 2) {
    const gtDesc = trace.buggy.condTrue
      ? `buggy csel gt is TRUE and zeroes w8`
      : `buggy csel gt is FALSE and keeps ${bStep.w8} in w8`;
    const hiDesc = trace.fixed.condTrue
      ? `patched csel hi is TRUE and zeroes w8`
      : `patched csel hi is FALSE and keeps ${fStep.w8} in w8`;
    stepCalloutText.textContent = `Condition check diverges or matches here: ${gtDesc}, while ${hiDesc}.`;
    return;
  }
  if (stepIdx === 3) {
    stepCalloutText.textContent =
      `and x0, x8, #0xffff keeps the low 16 bits, yielding a planned copy of ${bStep.planned.toLocaleString('en-US')} bytes in buggy vs ${fStep.planned.toLocaleString('en-US')} bytes in patched.`;
    return;
  }
  const bFill = bStep.clampedFill;
  const fFill = fStep.clampedFill;
  if (bFill > 8 && fFill === 0) {
    stepCalloutText.textContent =
      `Bounded 32-byte fill writes 0xaa across all ${bFill} bytes of diag_arena_t in buggy (corrupting role_tag through x30), while patched writes 0 bytes and leaves every sentinel intact.`;
  } else if (bFill > 8) {
    stepCalloutText.textContent =
      `Bounded 32-byte fill writes ${bFill} bytes of 0xaa past payload[8] into adjacent control fields on both paths because neither gate enforces the 8-byte struct buffer cap.`;
  } else {
    stepCalloutText.textContent =
      `Bounded 32-byte fill writes ${bFill} of 8 payload bytes in buggy and ${fFill} of 8 in patched, keeping role_tag, status, x29, and x30 intact.`;
  }
}

function renderArenaGroups(containerId, statusId, stepData, stepIdx) {
  const container = $(containerId);
  const statusEl = $(statusId);
  const bytes = stepData.bytes;
  const fill = stepData.clampedFill;
  const smashed = fill > 8;

  if (fill === 0) {
    statusEl.className = 'arena-status ok';
    statusEl.textContent = '0/32 B written (all sentinels intact)';
  } else if (!smashed) {
    statusEl.className = 'arena-status ok';
    statusEl.textContent = `${fill}/32 B written inside payload[8]`;
  } else {
    statusEl.className = 'arena-status bad';
    statusEl.textContent = `${fill}/32 B written (${fill - 8} B corrupted past +0x08)`;
  }

  const fieldMeta = [
    { name: 'payload[8]', offset: 0, size: 8, kind: 'buf', display: `${Math.min(fill, 8)}/8 B` },
    { name: 'role_tag', offset: 8, size: 2, kind: 'ctrl', display: stepData.fields.role_tag },
    { name: 'status', offset: 10, size: 2, kind: 'ctrl', display: stepData.fields.status },
    { name: 'pad', offset: 12, size: 4, kind: 'pad', display: stepData.fields.pad },
    { name: 'saved_fp_slot (x29)', offset: 16, size: 8, kind: 'frame', display: stepData.fields.saved_fp_slot },
    { name: 'saved_lr_slot (x30)', offset: 24, size: 8, kind: 'frame', display: stepData.fields.saved_lr_slot },
  ];

  container.innerHTML = '';
  for (const f of fieldMeta) {
    const fieldSmashed = f.offset >= 8 && fill > f.offset;
    const bufFilled = f.offset === 0 && fill > 0;
    const rangeLabel = `${hexOff(f.offset)} .. ${hexOff(f.offset + f.size - 1)}`;

    let pillText = 'INTACT';
    let pillClass = 'field-pill ok';
    if (stepIdx === 4) {
      if (fieldSmashed) {
        pillText = 'CORRUPTED (0xaa)';
        pillClass = 'field-pill bad';
      } else if (f.offset === 0 && fill > 8) {
        pillText = 'FILLED (8/8 B)';
        pillClass = 'field-pill warn';
      } else if (bufFilled) {
        pillText = `INTACT (${fill}/8 B)`;
        pillClass = 'field-pill ok';
      }
    }

    const group = document.createElement('div');
    group.className = `arena-group kind-${f.kind}${fieldSmashed ? ' smashed' : ''}`;

    const head = document.createElement('div');
    head.className = 'arena-group-head';
    head.innerHTML =
      `<span class="arena-bracket"><span class="arena-range">${rangeLabel}</span> <span class="arena-group-name">${f.name}</span></span>`
      + `<span class="arena-group-meta"><span class="arena-group-val">${f.display}</span><span class="${pillClass}">${pillText}</span></span>`;
    group.appendChild(head);

    const grid = document.createElement('div');
    grid.className = `arena-bytes${f.size === 4 ? ' cols-4' : f.size === 2 ? ' cols-2' : ''}`;
    for (let i = 0; i < f.size; i++) {
      const off = f.offset + i;
      const valHex = bytes[off].toString(16).padStart(2, '0');
      const written = off < fill;
      const cell = document.createElement('div');
      let cls = 'arena-byte';
      if (written && off >= 8) cls += ' smashed';
      else if (written && off < 8) cls += ' buf-fill';
      else if (f.kind === 'ctrl') cls += ' ctrl-clean';
      else if (f.kind === 'pad') cls += ' pad-clean';
      else if (f.kind === 'frame') cls += ' frame-clean';
      cell.className = cls;
      cell.innerHTML = `<span class="boff">${hexOff(off)}</span>${valHex}`;
      grid.appendChild(cell);
    }
    group.appendChild(grid);
    container.appendChild(group);
  }
}

function renderScrubBar(enc) {
  const { trace, isRecorded, disasm } = getActiveTrace(enc.i16);

  $('scrub-source').innerHTML = isRecorded
    ? `Source: <strong>Recorded</strong> <code>xcrun lldb --batch</code> + Apple Silicon hardware <code>arm64</code> trace for <code>len = ${enc.i16}</code> (<code>${enc.wireHex}</code>).`
    : `Source: Real <code>lldb</code> disassembly + exact <code>model.mjs</code> fallback for custom input <code>len = ${enc.i16}</code> (<code>${enc.wireHex}</code>).`;

  stepSlider.value = String(currentStep);
  stepBadge.textContent = `Step ${currentStep} of 4`;
  stepPrev.disabled = currentStep === 0;
  stepNext.disabled = currentStep === 4;
  stepCaption.innerHTML = STEP_CAPTIONS[currentStep];

  for (const tick of stepTicks) {
    tick.setAttribute('aria-pressed', String(Number(tick.dataset.step) === currentStep));
  }

  renderStepCallout(enc, trace, currentStep);
  renderDisasmList('disasm-buggy', disasm.buggy, currentStep, 'bad');
  renderDisasmList('disasm-fixed', disasm.fixed, currentStep, 'ok');
  renderRegisterBadges('regs-buggy', trace.buggy, disasm.buggy, currentStep);
  renderRegisterBadges('regs-fixed', trace.fixed, disasm.fixed, currentStep);

  const bStep = trace.buggy.steps[currentStep];
  const fStep = trace.fixed.steps[currentStep];
  renderArenaGroups('arena-buggy-cells', 'arena-buggy-status', bStep, currentStep);
  renderArenaGroups('arena-fixed-cells', 'arena-fixed-status', fStep, currentStep);

  const diffSummary = $('arena-diff-summary');
  if (currentStep < 4) {
    diffSummary.textContent = `At Step ${currentStep}, the sink has not written to diag_arena_t yet. Scrub to Step 4 to compare the bounded 0xaa fill.`;
  } else if (bStep.clampedFill > 8 && fStep.clampedFill === 0) {
    diffSummary.textContent = `Buggy plans ${bStep.planned.toLocaleString('en-US')} B and floods all 32 bytes (0xaa corrupts role_tag, status, x29, x30); Patched blocks at 0 B and keeps every sentinel intact.`;
  } else if (bStep.clampedFill > 8) {
    diffSummary.textContent = `Both paths reach ${bStep.planned} B, crossing payload[8] (+0x08) into role_tag and adjacent slots unless the sink also clamps to sizeof(payload) = 8.`;
  } else {
    diffSummary.textContent = `Both paths stay inside payload[0..7] (+0x00..+0x07, ${bStep.clampedFill}/8 B), leaving role_tag, status, x29, and x30 intact.`;
  }
}

function renderMemoryCells(planned, activeMode) {
  const container = $('memory-cells');
  const regions = [
    ...Array.from({ length: 8 }, (_, i) => ({ off: i, label: `p[${i}]`, base: 'buf' })),
    { off: 8, label: 'role0', base: 'control' },
    { off: 9, label: 'role1', base: 'control' },
    { off: 10, label: 'stat0', base: 'control' },
    { off: 11, label: 'stat1', base: 'control' },
    ...Array.from({ length: 4 }, (_, i) => ({ off: 12 + i, label: 'pad', base: 'pad' })),
    ...Array.from({ length: 8 }, (_, i) => ({ off: 16 + i, label: `x29[${i}]`, base: 'frame' })),
    ...Array.from({ length: 8 }, (_, i) => ({ off: 24 + i, label: `x30[${i}]`, base: 'frame' })),
  ];

  container.innerHTML = '';
  for (const r of regions) {
    const cell = document.createElement('div');
    const touched = r.off < planned;
    let cls = 'mem-cell';
    if (touched && r.off < 8) {
      cls += ' safe-fill';
    } else if (touched && r.off >= 8) {
      cls += ' pulse-bad';
    } else if (r.base === 'control') {
      cls += ' control';
    } else if (r.base === 'frame') {
      cls += ' frame';
    }
    cell.className = cls;
    cell.innerHTML = `<span class="off">${hexOff(r.off)}</span>${r.label}`;
    container.appendChild(cell);
  }

  const audit = auditFrameBounds(planned);
  $('aud-payload').textContent = `${audit.payloadOk}/8`;
  $('aud-fields').textContent = `${audit.roleTagOverlap}/2 and ${audit.statusOverlap}/2`;
  $('aud-past-payload').textContent = audit.pastPayload.toLocaleString('en-US');
  $('aud-past-frame').textContent = audit.pastFrame.toLocaleString('en-US');

  const summary = $('mem-summary');
  if (planned === 0) {
    summary.textContent = `${activeMode === 'buggy' ? 'Buggy' : 'Patched'} gate blocks the header and plans 0 bytes.`;
  } else if (planned <= 8) {
    summary.textContent = `Planned ${planned} byte(s) fit inside payload[0..7] without touching role_tag or status.`;
  } else {
    summary.textContent = `Unguarded ${planned.toLocaleString('en-US')}-byte plan crosses offset 8 into role_tag, status, and ${audit.pastFrame.toLocaleString('en-US')} bytes past the 12-byte struct (clamped at ${DIAG_ARENA_LAYOUT.structSize} B in diag_arena_t).`;
  }
}

function renderAll() {
  const enc = encodeLittleEndian16(currentLen);
  const flags = arm64FlagsForCmp64(currentLen);
  const activePlan = mode === 'buggy' ? flags.buggyResult : flags.fixedResult;

  lenSlider.value = String(enc.i16);
  sliderReadout.textContent = String(enc.i16);

  for (const chip of chips) {
    chip.setAttribute('aria-pressed', String(Number(chip.dataset.val) === enc.i16));
  }
  modeBuggy.setAttribute('aria-pressed', String(mode === 'buggy'));
  modeFixed.setAttribute('aria-pressed', String(mode === 'fixed'));

  renderScrubBar(enc);

  const [loHex, hiHex] = enc.wireHex.split(' ');
  $('byte-lo').textContent = loHex;
  $('byte-hi').textContent = hiHex;

  const bitsGrid = $('bits-grid');
  bitsGrid.innerHTML = '';
  enc.bits.forEach((b, idx) => {
    const bitNum = 15 - idx;
    const cell = document.createElement('div');
    cell.className = bitNum === 15 ? 'bit-cell sign' : 'bit-cell';
    cell.innerHTML = `<span class="bit-idx">${bitNum}</span>${b}`;
    bitsGrid.appendChild(cell);
  });

  $('val-i16').textContent = String(enc.i16);
  $('val-u16').textContent = `${enc.u16.toLocaleString('en-US')} (${enc.u16Hex})`;
  $('val-buggy').textContent = `${flags.buggyResult.toLocaleString('en-US')} bytes`;
  $('val-fixed').textContent = `${flags.fixedResult.toLocaleString('en-US')} bytes`;

  $('kv-buggy').className = flags.buggyResult > 64 ? 'kv danger' : 'kv safe';
  $('kv-fixed').className = flags.fixedResult > 64 ? 'kv danger' : 'kv safe';

  $('w0-hex').textContent = flags.w0Hex;
  $('res-hex').textContent = flags.resHex;

  const updateFlag = (id, name, val, desc) => {
    const el = $(id);
    el.className = val ? 'flag-box on' : 'flag-box';
    el.innerHTML = `<div class="flag-name">${name} = ${val}</div><div class="flag-desc">${desc}</div>`;
  };
  updateFlag('flag-n', 'N', flags.N, 'Negative');
  updateFlag('flag-z', 'Z', flags.Z, 'Zero');
  updateFlag('flag-c', 'C', flags.C, 'No borrow');
  updateFlag('flag-v', 'V', flags.V, 'Overflow');

  const cardGt = $('card-gt');
  const cardHi = $('card-hi');
  cardGt.className = `cond-card ${mode === 'buggy' ? 'active ' : ''}${flags.buggyResult > 64 ? 'bad' : 'ok'}`;
  cardHi.className = `cond-card ${mode === 'fixed' ? 'active ' : ''}ok`;

  $('gt-explain').textContent = flags.gt
    ? `Condition TRUE (${flags.N} == ${flags.V} and Z == 0): selects wzr -> returns 0.`
    : `Condition FALSE (N=${flags.N}, V=${flags.V}, Z=${flags.Z}): keeps w0 -> plans ${flags.buggyResult.toLocaleString('en-US')} bytes.`;
  $('hi-explain').textContent = flags.hi
    ? `Condition TRUE (C=1 and Z=0): selects wzr -> blocks and returns 0.`
    : `Condition FALSE (C=${flags.C}, Z=${flags.Z}): keeps w0 -> plans ${flags.fixedResult.toLocaleString('en-US')} bytes (<= 64).`;

  renderMemoryCells(activePlan, mode);
}

function applyText() {
  try {
    currentLen = parseHeaderInput(lenInput.value);
    inputError.textContent = '';
    renderAll();
  } catch (err) {
    inputError.textContent = err.message;
  }
}

$('apply-input').addEventListener('click', applyText);
lenInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    applyText();
  }
});
lenSlider.addEventListener('input', () => {
  currentLen = Number.parseInt(lenSlider.value, 10);
  lenInput.value = String(currentLen);
  inputError.textContent = '';
  renderAll();
});

for (const chip of chips) {
  chip.addEventListener('click', () => {
    currentLen = Number.parseInt(chip.dataset.val, 10);
    lenInput.value = String(currentLen);
    inputError.textContent = '';
    renderAll();
  });
}

modeBuggy.addEventListener('click', () => { mode = 'buggy'; renderAll(); });
modeFixed.addEventListener('click', () => { mode = 'fixed'; renderAll(); });

stepPrev.addEventListener('click', () => {
  if (currentStep > 0) {
    currentStep--;
    renderAll();
  }
});
stepNext.addEventListener('click', () => {
  if (currentStep < 4) {
    currentStep++;
    renderAll();
  }
});
stepSlider.addEventListener('input', () => {
  currentStep = Number.parseInt(stepSlider.value, 10);
  renderAll();
});
for (const tick of stepTicks) {
  tick.addEventListener('click', () => {
    currentStep = Number.parseInt(tick.dataset.step, 10);
    renderAll();
  });
}

scrubSection.addEventListener('keydown', e => {
  if (e.target === stepSlider) return;
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    if (currentStep > 0) {
      currentStep--;
      renderAll();
    }
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    if (currentStep < 4) {
      currentStep++;
      renderAll();
    }
  }
});

$('copy-cmd').addEventListener('click', async () => {
  const btn = $('copy-cmd');
  const text = $('verify-cmd').textContent;
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = 'Copied';
    setTimeout(() => { btn.textContent = 'Copy command'; }, 1500);
  } catch {
    btn.textContent = 'Select command to copy';
  }
});

async function init() {
  try {
    const resp = await fetch('lldb-traces.json');
    if (resp.ok) {
      recordedTraces = await resp.json();
    }
  } catch {
    // Fall back cleanly to DEFAULT_DISASM + simulateTraceGate(currentLen).
  }
  renderAll();
}

init();
