// Type-check a decoded integer instruction stream. Constant immediates have
// already been decoded. Only their types matter here. A block has no inputs
// and lists its result types. The function's closing end is implicit.
const integerTypes = new Set(["i32", "i64"]);

function resultTypes(types) {
  if (!Array.isArray(types) || !types.every(type => integerTypes.has(type))) {
    throw new TypeError("expected a list of i32 or i64 result types");
  }
  return types.slice();
}

export class ValidationError extends Error {
  constructor(at, detail) {
    super(`instruction ${at}: ${detail}`);
    this.at = at;
  }
}

export function validate(body, results = []) {
  const values = [];
  const frames = [{ floor: 0, results: resultTypes(results), unreachable: false }];
  let at = 0;

  function take(expected) {
    const frame = frames.at(-1);
    if (values.length === frame.floor) {
      if (frame.unreachable && values.length === 0) return;
      throw new ValidationError(at, "operand stack underflow");
    }
    const actual = values.pop();
    if (expected !== undefined && actual !== expected) {
      throw new ValidationError(at, `expected ${expected}, found ${actual}`);
    }
  }

  function consume(types) {
    for (let i = types.length - 1; i >= 0; i--) take(types[i]);
  }

  function endFrame() {
    const frame = frames.at(-1);
    consume(frame.results);
    if (values.length !== frame.floor) {
      throw new ValidationError(at, "extra operands at end");
    }
    frames.pop();
    values.push(...frame.results);
  }

  function endPath() {
    const frame = frames.at(-1);
    values.length = frame.floor;
    frame.unreachable = true;
  }

  for (; at < body.length; at++) {
    const [op, arg] = body[at];
    switch (op) {
      case "i32.const":
      case "i64.const":
        values.push(op.slice(0, 3));
        break;
      case "i32.add":
      case "i64.add": {
        const type = op.slice(0, 3);
        take(type);
        take(type);
        values.push(type);
        break;
      }
      case "drop":
        take();
        break;
      case "block":
        frames.push({ floor: values.length, results: resultTypes(arg ?? []), unreachable: false });
        break;
      case "end":
        if (frames.length === 1) throw new ValidationError(at, "unmatched end");
        endFrame();
        break;
      case "br": {
        if (!Number.isInteger(arg) || arg < 0 || arg >= frames.length) {
          throw new ValidationError(at, "unknown branch label");
        }
        consume(frames[frames.length - 1 - arg].results);
        endPath();
        break;
      }
      case "return":
        consume(frames[0].results);
        endPath();
        break;
      case "unreachable":
        endPath();
        break;
      default:
        throw new ValidationError(at, `unsupported instruction ${op}`);
    }
  }
  if (frames.length !== 1) throw new ValidationError(at, "unclosed block");
  endFrame();
  return values;
}
