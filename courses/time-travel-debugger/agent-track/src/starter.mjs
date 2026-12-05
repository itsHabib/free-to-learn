// Copy this file to your own project, then implement each rung's public contract.
function unfinished(name) {
  throw new Error(`Implement ${name} in your copy of the engine`);
}

export class Machine {
  constructor(program, options = {}) {
    this.program = program;
    this.options = options;
  }

  step(answer) { return unfinished('Machine.step'); }
  inspect() { return unfinished('Machine.inspect'); }
  capture() { return unfinished('Machine.capture'); }
  restore(saved) { return unfinished('Machine.restore'); }
}

export class Timeline {
  constructor(program, options = {}) {
    this.program = program;
    this.options = options;
  }

  step() { return unfinished('Timeline.step'); }
  inspect() { return unfinished('Timeline.inspect'); }
  seekToStep(target) { return unfinished('Timeline.seekToStep'); }
  stepBack(count = 1) { return unfinished('Timeline.stepBack'); }
  reverseWatch(addr, fromStep) { return unfinished('Timeline.reverseWatch'); }
  provenance(addr, fromStep) { return unfinished('Timeline.provenance'); }
  fork(options = {}) { return unfinished('Timeline.fork'); }
}
