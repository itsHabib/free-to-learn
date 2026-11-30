import {
  DEFAULT_FRAME_DISASM,
  DIAG_ARENA_LAYOUT,
  arm64FlagsForCmp64,
  auditFrameBounds,
  encodeLittleEndian16,
  parseHeaderInput,
  simulateTraceGate,
} from '../model.mjs';

const MAX_STEP = 5;
const PLAY_INTERVAL_MS = 950;

let currentLen = -4;
let currentStep = MAX_STEP;
let mode = 'buggy'; // 'buggy' | 'fixed'
let recordedTraces = null;
let playTimer = null;

const STEP_CAPTIONS = [
  'Step 0 (Prologue): <code>sub sp, sp, #0x40</code> drops <code>sp</code> to <code>0x16fdff040</code>; <code>stp x29, x30, [sp, #0x30]</code> saves caller <code>fp/lr</code> and sets <code>x29 = 0x16fdff070</code>.',
  'Step 1 (Compare): <code>cmp w0, #0x40</code> subtracts <code>64</code> and latches hardware <code>N Z C V</code> flags.',
  'Step 2 (Select): <code>csel</code> tests <code>gt</code> (signed) vs <code>hi</code> (unsigned) and picks <code>wzr</code> (0) or <code>w0</code>.',
  'Step 3 (Cast): <code>and x1, x8, #0xffff</code> masks the low 16 bits into the <code>planned</code> byte count.',
  'Step 4 (Stack memcpy): <code>bl arena_memcpy_sink</code> calls <code>memcpy</code> (clamped at <code>32</code> B) and writes <code>0xaa</code> into <code>diag_arena_t</code>.',
  'Step 5 (Epilogue): <code>ldp x29, x30, [sp, #0x30]</code> and <code>add sp, sp, #0x40</code> restore <code>sp = 0x16fdff080</code> and pop saved <code>x29</code>/<code>x30</code> before <code>ret</code>.',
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
const stepPlay = $('step-play');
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
  const disasm = recordedTraces?.disassembly?.buggy?.length === 6
    ? recordedTraces.disassembly
    : DEFAULT_FRAME_DISASM;
  return {
    trace: recorded ?? simulateTraceGate(len, disasm),
    isRecorded: Boolean(recorded),
    disasm,
  };
}

function renderDisasmList(containerId, insns, stepIdx, variantClass) {
  const el = $(containerId);
  el.innerHTML = '';

  for (let idx = 0; idx < insns.length; idx++) {
    const insn = insns[idx];
    const rowStep = insn.step ?? idx;
    const active = rowStep === stepIdx;
    const div = document.createElement('div');
    div.className = `disasm-row${active ? ` active ${variantClass}` : ''}`;
    div.innerHTML =
      `<span class="pc-mark">${active ? '->' : ''}</span>`
      + `<span class="insn-main">`
      + `<span class="insn-off">0x${insn.address.slice(-4)} (${insn.offset})</span>`
      + `<span class="insn-word">${insn.word}</span>`
      + `<span class="insn-text">${insn.text}</span>`
      + `</span>`;
    el.appendChild(div);
  }
}

function renderRegisterBadges(containerId, variantData, insns, stepIdx) {
  const el = $(containerId);
  const cur = variantData.steps[stepIdx];
  const prev = stepIdx > 0 ? variantData.steps[stepIdx - 1] : null;
  const pcLabel = cur.pc ?? insns[stepIdx]?.address ?? insns[0]?.address;

  const nzcvStr = `N=${cur.nzcv.N} Z=${cur.nzcv.Z} C=${cur.nzcv.C} V=${cur.nzcv.V}`;
  const prevNzcv = prev ? `N=${prev.nzcv.N} Z=${prev.nzcv.Z} C=${prev.nzcv.C} V=${prev.nzcv.V}` : null;

  const fpSlotHit = Boolean(cur.overwritten?.saved_fp_slot);
  const lrSlotHit = Boolean(cur.overwritten?.saved_lr_slot);

  let x29Val = cur.x29;
  let x29Tone = '';
  let x29ChangeCls = '';
  if (stepIdx === 5 && (cur.x29Corrupted || fpSlotHit)) {
    x29Val = `${cur.x29} (corrupted slot)`;
    x29Tone = 'danger';
  } else if (stepIdx === 4 && fpSlotHit) {
    x29Val = `${cur.x29} (slot 0xaa)`;
    x29Tone = 'danger';
  } else if (stepIdx === 5) {
    x29Tone = 'safe';
  } else if (stepIdx === 0) {
    x29ChangeCls = 'changed-cool';
  }

  let x30Val = cur.x30;
  let x30Tone = '';
  if (stepIdx === 5 && (cur.x30Corrupted || lrSlotHit)) {
    x30Val = `${cur.x30} (corrupted slot)`;
    x30Tone = 'danger';
  } else if (stepIdx === 4 && lrSlotHit) {
    x30Val = `${cur.x30} (slot 0xaa)`;
    x30Tone = 'danger';
  } else if (stepIdx === 5) {
    x30Tone = 'safe';
  }

  const badges = [
    { key: 'pc', val: pcLabel, changeCls: stepIdx > 0 ? 'changed-cool' : '' },
    { key: 'sp', val: cur.sp, changeCls: stepIdx === 0 || (prev && cur.sp !== prev.sp) ? 'changed-cool' : '' },
    { key: 'x29 (fp)', val: x29Val, changeCls: x29ChangeCls, tone: x29Tone },
    { key: 'x30 (lr)', val: x30Val, changeCls: '', tone: x30Tone },
    { key: 'w0', val: cur.w0, changeCls: stepIdx === 0 ? 'changed' : '' },
    { key: 'w8', val: cur.w8, changeCls: prev ? (cur.w8 !== prev.w8 || stepIdx === 2 ? 'changed' : '') : '' },
    { key: 'NZCV', val: nzcvStr, changeCls: prev ? (nzcvStr !== prevNzcv || stepIdx === 1 ? 'changed' : '') : '' },
    {
      key: 'planned',
      val: `${cur.planned.toLocaleString('en-US')} B`,
      changeCls: prev ? (cur.planned !== prev.planned || stepIdx === 3 ? 'changed' : '') : '',
      tone: cur.planned > 64 ? 'danger' : stepIdx >= 3 ? 'safe' : '',
    },
  ];

  el.innerHTML = '';
  for (const b of badges) {
    const span = document.createElement('div');
    let cls = 'reg-badge';
    if (b.tone) cls += ` ${b.tone}`;
    else if (b.changeCls) cls += ` ${b.changeCls}`;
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
      `Prologue allocates -0x40 on the stack (sp: 0x16fdff080 -> ${bStep.sp}), saves caller fp/lr (0x16fdff090 / 0x1000008a4) at [sp, #0x30], sets frame x29 = ${bStep.x29}, and places ${enc.wireHex} (${enc.i16} signed) in w0 as ${bStep.w0}.`;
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
      `and x1, x8, #0xffff keeps the low 16 bits, yielding a planned copy of ${bStep.planned.toLocaleString('en-US')} bytes in buggy vs ${fStep.planned.toLocaleString('en-US')} bytes in patched.`;
    return;
  }
  const bFill = bStep.clampedFill;
  const fFill = fStep.clampedFill;
  if (stepIdx === 4) {
    if (bFill > 8 && fFill === 0) {
      stepCalloutText.textContent =
        `bl arena_memcpy_sink runs memcpy(dst, 0xaa, ${bFill}) in buggy (overwriting role_tag, status, saved_fp_slot, and saved_lr_slot with 0xaa), while patched plans 0 B and keeps every stack slot intact.`;
    } else if (bFill > 8) {
      stepCalloutText.textContent =
        `bl arena_memcpy_sink writes ${bFill} bytes of 0xaa past payload[8] (+0x08) into adjacent frame slots on both paths because neither gate enforces the 8-byte payload cap.`;
    } else {
      stepCalloutText.textContent =
        `bl arena_memcpy_sink writes ${bFill} of 8 payload bytes in buggy and ${fFill} of 8 in patched, keeping role_tag, status, x29, and x30 intact.`;
    }
    return;
  }
  if (bStep.x29Corrupted && !fStep.x29Corrupted) {
    stepCalloutText.textContent =
      `Epilogue runs ldp x29, x30, [sp, #0x30] and add sp, sp, #0x40 (restoring sp = ${bStep.sp}): buggy pops corrupted x29 = ${bStep.x29} and x30 = ${bStep.x30} from the 0xaa-flooded slots, while patched restores intact x29 = ${fStep.x29} and x30 = ${fStep.x30}.`;
  } else if (bStep.x29Corrupted || bStep.x30Corrupted) {
    stepCalloutText.textContent =
      `Epilogue restores sp = ${bStep.sp}, but because ${bFill} bytes crossed +0x10/+0x18 on both paths, ldp x29, x30 pops 0xaa-corrupted frame slots (buggy x29=${bStep.x29}, x30=${bStep.x30}).`;
  } else {
    stepCalloutText.textContent =
      `Epilogue restores sp = ${bStep.sp} and pops intact caller x29 = ${bStep.x29} and x30 = ${bStep.x30} on both paths before ret.`;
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
    if (stepIdx >= 4) {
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
  stepBadge.textContent = `Step ${currentStep} of ${MAX_STEP}`;
  stepPrev.disabled = currentStep === 0;
  stepNext.disabled = currentStep === MAX_STEP;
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
    diffSummary.textContent = `At Step ${currentStep}, memcpy has not written to diag_arena_t yet. Scrub to Step 4 or Step 5 to watch 0xaa overwrite the stack slots.`;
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

function stopPlayback() {
  if (playTimer !== null) {
    clearInterval(playTimer);
    playTimer = null;
  }
  stepPlay.textContent = 'Play';
  stepPlay.setAttribute('aria-pressed', 'false');
}

function startPlayback() {
  stopPlayback();
  if (currentStep >= MAX_STEP) {
    currentStep = 0;
    renderAll();
  }
  stepPlay.textContent = 'Pause';
  stepPlay.setAttribute('aria-pressed', 'true');
  playTimer = setInterval(() => {
    if (currentStep >= MAX_STEP) {
      stopPlayback();
      return;
    }
    currentStep++;
    renderAll();
    if (currentStep >= MAX_STEP) {
      stopPlayback();
    }
  }, PLAY_INTERVAL_MS);
}

function applyText() {
  stopPlayback();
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
  stopPlayback();
  currentLen = Number.parseInt(lenSlider.value, 10);
  lenInput.value = String(currentLen);
  inputError.textContent = '';
  renderAll();
});

for (const chip of chips) {
  chip.addEventListener('click', () => {
    stopPlayback();
    currentLen = Number.parseInt(chip.dataset.val, 10);
    lenInput.value = String(currentLen);
    inputError.textContent = '';
    renderAll();
  });
}

modeBuggy.addEventListener('click', () => { mode = 'buggy'; renderAll(); });
modeFixed.addEventListener('click', () => { mode = 'fixed'; renderAll(); });

stepPlay.addEventListener('click', () => {
  if (playTimer !== null) {
    stopPlayback();
  } else {
    startPlayback();
  }
});
stepPrev.addEventListener('click', () => {
  stopPlayback();
  if (currentStep > 0) {
    currentStep--;
    renderAll();
  }
});
stepNext.addEventListener('click', () => {
  stopPlayback();
  if (currentStep < MAX_STEP) {
    currentStep++;
    renderAll();
  }
});
stepSlider.addEventListener('input', () => {
  stopPlayback();
  currentStep = Number.parseInt(stepSlider.value, 10);
  renderAll();
});
for (const tick of stepTicks) {
  tick.addEventListener('click', () => {
    stopPlayback();
    currentStep = Number.parseInt(tick.dataset.step, 10);
    renderAll();
  });
}

scrubSection.addEventListener('keydown', e => {
  if (e.target === stepSlider) return;
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    stopPlayback();
    if (currentStep > 0) {
      currentStep--;
      renderAll();
    }
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    stopPlayback();
    if (currentStep < MAX_STEP) {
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
    // Fall back cleanly to DEFAULT_FRAME_DISASM + simulateTraceGate(currentLen).
  }
  renderAll();
}

init();
