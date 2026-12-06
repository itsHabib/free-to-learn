// record(frame, cues) receives the complete cue list for one simulation pass.
// Each cue has a stable occurrence id, a sample name, and an optional critical flag.
// Returned commands are consumed by the mixer in order.
function checkFrame(frame) {
  if (!Number.isSafeInteger(frame) || frame < 0) throw new RangeError("invalid frame");
}

function collect(cues) {
  const current = new Map();
  for (const [slot, cue] of cues.entries()) {
    const { id, sample, critical = false } = cue;
    if (typeof id !== "string" || !id || typeof sample !== "string" || !sample ||
        typeof critical !== "boolean") throw new TypeError("invalid cue");
    const key = slot + "/" + id;
    if (current.has(key)) throw new Error("duplicate cue");
    current.set(key, { id, sample, critical });
  }
  return current;
}

function command(action, frame, cue) {
  return { action, frame, id: cue.id, sample: cue.sample };
}

export class SoundLedger {
  #open = new Map();
  #through = -1;

  record(frame, cues) {
    checkFrame(frame);
    if (frame <= this.#through) throw new RangeError("frame already confirmed");
    const previous = this.#open.get(frame) ?? new Map();
    const current = collect(cues);
    const commands = [];

    for (const [key, cue] of previous) {
      if (!current.has(key) && !cue.critical) commands.push(command("cancel", frame, cue));
    }
    for (const [key, cue] of current) {
      const prior = previous.get(key);
      if (prior && (prior.sample !== cue.sample || prior.critical !== cue.critical)) {
        throw new Error("cue identity changed");
      }
      if (!prior && !cue.critical) commands.push(command("play", frame, cue));
    }
    if (current.size) this.#open.set(frame, current);
    else this.#open.delete(frame);
    return commands;
  }

  // The caller has received every input through this frame, inclusively.
  confirm(through) {
    checkFrame(through);
    if (through <= this.#through) return [];
    const commands = [];
    const due = [...this.#open.keys()].filter(frame => frame <= through).sort((a, b) => a - b);
    for (const frame of due) {
      for (const cue of this.#open.get(frame).values()) {
        if (cue.critical) commands.push(command("play", frame, cue));
      }
      this.#open.delete(frame);
    }
    this.#through = through;
    return commands;
  }
}
