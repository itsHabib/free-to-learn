(() => {
  // <stdin>
  var SVG = "http://www.w3.org/2000/svg", FRAME_MS = 16.666666666666668, INPUT_BITS = {
    NONE: 0,
    LEFT: 1,
    RIGHT: 2,
    BLOCK: 4,
    HELD_MASK: 7,
    EDGE_PUNCH: 8,
    EDGE_DASH: 16
  };
  function el(tag, attrs = {}, text) {
    let node = document.createElement(tag);
    for (let [key, value] of Object.entries(attrs))
      value != null && node.setAttribute(key, String(value));
    return text !== void 0 && (node.textContent = text), node;
  }
  function sv(tag, attrs = {}, text) {
    let node = document.createElementNS(SVG, tag);
    for (let [key, value] of Object.entries(attrs))
      value != null && node.setAttribute(key, String(value));
    return text !== void 0 && (node.textContent = text), node;
  }
  function clearNode(node) {
    for (; node.firstChild; ) node.removeChild(node.firstChild);
  }
  function richEl(tag, attrs = {}, text = "") {
    let node = el(tag, attrs), parts = String(text).split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    for (let part of parts)
      part && (part.startsWith("`") && part.endsWith("`") && part.length > 2 ? node.append(el("code", {}, part.slice(1, -1))) : part.startsWith("**") && part.endsWith("**") && part.length > 4 ? node.append(el("strong", {}, part.slice(2, -2))) : node.append(document.createTextNode(part)));
    return node;
  }
  var delayFrames = (ping) => Math.max(0, Math.ceil(ping / 2 / FRAME_MS - 1e-9));
  function jumpHeight(framesSinceJump) {
    let y = 0, vy = 5;
    for (let i = 0; i <= framesSinceJump; i++)
      y = Math.max(0, y + vy), vy -= 1;
    return y;
  }
  var rivalHeight = (frame, jumpFrame) => frame < jumpFrame ? 0 : jumpHeight(frame - jumpFrame);
  function dash(frames, rule) {
    if (rule === "fixed") return { a: 1e4 + 71 * frames, b: 1e4 + 71 * frames, scale: 100 };
    let a = 100, b = Math.fround(100), step = Math.SQRT1_2, step32 = Math.fround(step);
    for (let i = 0; i < frames; i++)
      a += step, b = Math.fround(b + step32);
    return { a, b, scale: 1 };
  }
  function fingerprint(position) {
    let coordinates = [position, position, 800, 0].join(","), hash = 2166136261;
    for (let digit of coordinates) hash = Math.imul(hash ^ digit.charCodeAt(0), 16777619);
    return hash >>> 0;
  }
  function impactReplay(frames, rule, blocked) {
    let travel = Math.max(0, frames - Math.max(1, rule === "fixed" ? 4 : 0)), played = /* @__PURE__ */ new Set(), punchId = "punch on frame 3", sounds = 0;
    for (let pass = 0; pass < 2; pass++)
      rule === "fixed" && played.has(punchId) || (played.add(punchId), sounds++);
    return { punchFrame: 3, lastFrame: 3 + frames - 1, travel, correctedTravel: blocked ? 0 : travel, sounds, punchId };
  }
  var MULTI_OPS = [
    ">>>",
    "===",
    "!==",
    "==",
    "!=",
    "<=",
    ">=",
    "&&",
    "||",
    "??",
    "<<",
    ">>",
    "+=",
    "-=",
    "*=",
    "&=",
    "|=",
    "^=",
    "++",
    "--"
  ], SINGLE_OPS = /* @__PURE__ */ new Set(["+", "-", "*", "/", "%", "&", "|", "^", "~", "!", "<", ">", "=", "?", ":", ".", ",", ";", "(", ")", "[", "]", "{", "}"]);
  function tokenizeJs(src) {
    let tokens = [], i = 0, n = src.length;
    for (; i < n; ) {
      let ch = src[i];
      if (/\s/.test(ch)) {
        i++;
        continue;
      }
      if (ch === "/" && src[i + 1] === "/") {
        for (; i < n && src[i] !== `
`; ) i++;
        continue;
      }
      if (ch === "/" && src[i + 1] === "*") {
        for (i += 2; i < n && !(src[i] === "*" && src[i + 1] === "/"); ) i++;
        i += 2;
        continue;
      }
      if (ch === '"' || ch === "'") {
        let quote = ch, str = "";
        for (i++; i < n && src[i] !== quote; )
          src[i] === "\\" && i + 1 < n && i++, str += src[i], i++;
        if (src[i] !== quote) throw new Error("Unterminated string literal");
        i++, tokens.push({ type: "str", value: str });
        continue;
      }
      if (/[0-9]/.test(ch) || ch === "." && /[0-9]/.test(src[i + 1] || "")) {
        let raw = "";
        if (ch === "0" && (src[i + 1] === "x" || src[i + 1] === "X")) {
          for (raw = src.slice(i, i + 2), i += 2; i < n && /[0-9a-fA-F_]/.test(src[i]); )
            src[i] !== "_" && (raw += src[i]), i++;
          tokens.push({ type: "num", value: parseInt(raw, 16) });
        } else if (ch === "0" && (src[i + 1] === "b" || src[i + 1] === "B")) {
          for (i += 2; i < n && /[01_]/.test(src[i]); )
            src[i] !== "_" && (raw += src[i]), i++;
          tokens.push({ type: "num", value: parseInt(raw || "0", 2) });
        } else {
          for (; i < n && /[0-9._]/.test(src[i]); )
            src[i] !== "_" && (raw += src[i]), i++;
          tokens.push({ type: "num", value: Number(raw) });
        }
        continue;
      }
      if (/[A-Za-z_$]/.test(ch)) {
        let id = "";
        for (; i < n && /[A-Za-z0-9_$]/.test(src[i]); )
          id += src[i], i++;
        tokens.push({ type: "id", value: id });
        continue;
      }
      let matchedOp = null;
      for (let op of MULTI_OPS)
        if (src.startsWith(op, i)) {
          matchedOp = op;
          break;
        }
      if (matchedOp) {
        tokens.push({ type: "op", value: matchedOp }), i += matchedOp.length;
        continue;
      }
      if (SINGLE_OPS.has(ch)) {
        tokens.push({ type: "op", value: ch }), i++;
        continue;
      }
      throw new Error('Unexpected character "' + ch + '"');
    }
    return tokens.push({ type: "eof", value: "" }), tokens;
  }
  function parseJsProgram(src) {
    let tokens = tokenizeJs(src), pos = 0, peek = () => tokens[pos], next = () => tokens[pos++], isOp = (v) => peek().type === "op" && peek().value === v, isId = (v) => peek().type === "id" && peek().value === v, eatOp = (v) => {
      if (!isOp(v)) throw new Error('Expected "' + v + '" near "' + (peek().value || "end") + '"');
      return next();
    };
    function parseBlockOrStmt() {
      return isOp("{") ? parseBlock() : parseStmt();
    }
    function parseBlock() {
      eatOp("{");
      let body2 = [];
      for (; !isOp("}") && peek().type !== "eof"; ) body2.push(parseStmt());
      return eatOp("}"), { kind: "block", body: body2 };
    }
    function parseStmt() {
      for (; isOp(";"); ) next();
      if (isOp("{")) return parseBlock();
      if (isId("const") || isId("let") || isId("var")) {
        let declKind = next().value, decls = [];
        do {
          let nameTok = next();
          if (nameTok.type !== "id") throw new Error("Expected variable name after " + declKind);
          let init = null;
          isOp("=") && (next(), init = parseExpr()), decls.push({ name: nameTok.value, init });
        } while (isOp(",") && next());
        return isOp(";") && next(), { kind: "var", declKind, decls };
      }
      if (isId("return")) {
        if (next(), isOp(";") || isOp("}") || peek().type === "eof")
          return isOp(";") && next(), { kind: "return", expr: null };
        let expr2 = parseExpr();
        return isOp(";") && next(), { kind: "return", expr: expr2 };
      }
      if (isId("if")) {
        next(), eatOp("(");
        let cond = parseExpr();
        eatOp(")");
        let thenBranch = parseBlockOrStmt(), elseBranch = null;
        return isId("else") && (next(), elseBranch = parseBlockOrStmt()), { kind: "if", cond, thenBranch, elseBranch };
      }
      if (isId("while")) {
        next(), eatOp("(");
        let cond = parseExpr();
        eatOp(")");
        let body2 = parseBlockOrStmt();
        return { kind: "while", cond, body: body2 };
      }
      let expr = parseExpr();
      return isOp(";") && next(), { kind: "expr", expr };
    }
    function parseExpr() {
      return parseAssign();
    }
    function parseAssign() {
      let left = parseTernary();
      if (peek().type === "op" && ["=", "+=", "-=", "*=", "&=", "|=", "^="].includes(peek().value)) {
        let op = next().value, right = parseAssign();
        return { kind: "assign", op, left, right };
      }
      return left;
    }
    function parseTernary() {
      let cond = parseNullish();
      if (isOp("?")) {
        next();
        let yes = parseAssign();
        eatOp(":");
        let no = parseAssign();
        return { kind: "ternary", cond, yes, no };
      }
      return cond;
    }
    function makeBinParser(subParser, ops) {
      return function() {
        let left = subParser();
        for (; peek().type === "op" && ops.includes(peek().value); ) {
          let op = next().value, right = subParser();
          left = { kind: "bin", op, left, right };
        }
        return left;
      };
    }
    let parseMul = makeBinParser(parseUnary, ["*", "/", "%"]), parseAdd = makeBinParser(parseMul, ["+", "-"]), parseShift = makeBinParser(parseAdd, ["<<", ">>", ">>>"]), parseRel = makeBinParser(parseShift, ["<", "<=", ">", ">="]), parseEq = makeBinParser(parseRel, ["===", "!==", "==", "!="]), parseBitAnd = makeBinParser(parseEq, ["&"]), parseBitXor = makeBinParser(parseBitAnd, ["^"]), parseBitOr = makeBinParser(parseBitXor, ["|"]), parseLogAnd = makeBinParser(parseBitOr, ["&&"]), parseLogOr = makeBinParser(parseLogAnd, ["||"]), parseNullish = makeBinParser(parseLogOr, ["??"]);
    function parseUnary() {
      if (peek().type === "op" && ["!", "~", "-", "+", "++", "--"].includes(peek().value)) {
        let op = next().value, arg = parseUnary();
        return { kind: "unary", op, arg, prefix: !0 };
      }
      return parsePostfix();
    }
    function parsePostfix() {
      let node = parsePrimary();
      for (; ; )
        if (isOp(".")) {
          next();
          let prop = next();
          if (prop.type !== "id") throw new Error('Expected property name after "."');
          node = { kind: "member", obj: node, prop: prop.value, computed: !1 };
        } else if (isOp("[")) {
          next();
          let prop = parseExpr();
          eatOp("]"), node = { kind: "member", obj: node, prop, computed: !0 };
        } else if (isOp("(")) {
          next();
          let args = [];
          if (!isOp(")"))
            do
              args.push(parseExpr());
            while (isOp(",") && next());
          eatOp(")"), node = { kind: "call", callee: node, args };
        } else if (isOp("++") || isOp("--"))
          node = { kind: "unary", op: next().value, arg: node, prefix: !1 };
        else
          break;
      return node;
    }
    function parsePrimary() {
      let tok = peek();
      if (tok.type === "num")
        return next(), { kind: "lit", value: tok.value };
      if (tok.type === "str")
        return next(), { kind: "lit", value: tok.value };
      if (tok.type === "id")
        return next(), tok.value === "true" ? { kind: "lit", value: !0 } : tok.value === "false" ? { kind: "lit", value: !1 } : tok.value === "null" ? { kind: "lit", value: null } : tok.value === "undefined" ? { kind: "lit", value: void 0 } : { kind: "id", name: tok.value };
      if (isOp("(")) {
        next();
        let expr = parseExpr();
        return eatOp(")"), expr;
      }
      if (isOp("{")) {
        next();
        let props = [];
        for (; !isOp("}"); ) {
          let keyTok = next();
          if (keyTok.type !== "id" && keyTok.type !== "str") throw new Error("Expected object property key");
          let key = keyTok.value, valExpr;
          isOp(":") ? (next(), valExpr = parseAssign()) : valExpr = { kind: "id", name: key }, props.push({ key, valExpr }), isOp(",") && next();
        }
        return eatOp("}"), { kind: "obj", props };
      }
      if (isOp("[")) {
        next();
        let items = [];
        for (; !isOp("]"); )
          items.push(parseAssign()), isOp(",") && next();
        return eatOp("]"), { kind: "arr", items };
      }
      throw new Error('Unexpected token "' + (tok.value || tok.type) + '"');
    }
    let body = [];
    for (; peek().type !== "eof"; ) {
      for (; isOp(";"); ) next();
      if (peek().type === "eof") break;
      body.push(parseStmt());
    }
    return body;
  }
  var SAFE_BUILTINS = {
    Math: {
      ceil: Math.ceil,
      floor: Math.floor,
      round: Math.round,
      max: Math.max,
      min: Math.min,
      abs: Math.abs,
      imul: Math.imul,
      trunc: Math.trunc
    },
    Number: { isInteger: Number.isInteger },
    Boolean
  };
  function runSnippet(bodySource, envVars = {}) {
    let ast = parseJsProgram(bodySource), rootScope = /* @__PURE__ */ Object.create(null);
    for (let [k, v] of Object.entries(SAFE_BUILTINS)) rootScope[k] = v;
    for (let [k, v] of Object.entries(envVars)) rootScope[k] = v;
    let stepBudget = 800;
    function tick() {
      if (stepBudget -= 1, stepBudget <= 0) throw new Error("Loop exceeded 800 steps — check your while-loop condition and counter update!");
    }
    function findScope(scope, name) {
      let cur = scope;
      for (; cur; ) {
        if (Object.prototype.hasOwnProperty.call(cur, name)) return cur;
        cur = Object.getPrototypeOf(cur);
      }
      return null;
    }
    function applyAssignOp(op, oldVal, rightVal) {
      switch (op) {
        case "=":
          return rightVal;
        case "+=":
          return oldVal + rightVal;
        case "-=":
          return oldVal - rightVal;
        case "*=":
          return oldVal * rightVal;
        case "&=":
          return oldVal & rightVal;
        case "|=":
          return oldVal | rightVal;
        case "^=":
          return oldVal ^ rightVal;
        default:
          throw new Error("Unsupported assignment " + op);
      }
    }
    function evalExpr(node, scope) {
      switch (tick(), node.kind) {
        case "lit":
          return node.value;
        case "id": {
          let owner = findScope(scope, node.name);
          if (!owner) throw new Error('Unknown identifier "' + node.name + '"');
          return owner[node.name];
        }
        case "obj": {
          let out2 = {};
          for (let p of node.props) out2[p.key] = evalExpr(p.valExpr, scope);
          return out2;
        }
        case "arr":
          return node.items.map((it) => evalExpr(it, scope));
        case "member": {
          let obj = evalExpr(node.obj, scope);
          if (obj == null) throw new Error("Cannot read property on " + String(obj));
          let key = node.computed ? evalExpr(node.prop, scope) : node.prop;
          if (key === "__proto__" || key === "constructor" || key === "prototype")
            throw new Error('Restricted property "' + String(key) + '"');
          let val = obj[key];
          return typeof val == "function" ? val.bind(obj) : val;
        }
        case "call": {
          let fn = evalExpr(node.callee, scope);
          if (typeof fn != "function") throw new Error("Attempted to call a non-function value");
          let args = node.args.map((a) => evalExpr(a, scope));
          return fn(...args);
        }
        case "unary": {
          if (node.op === "++" || node.op === "--") {
            let delta = node.op === "++" ? 1 : -1;
            if (node.arg.kind === "id") {
              let owner = findScope(scope, node.arg.name);
              if (!owner) throw new Error('Unknown variable "' + node.arg.name + '"');
              let prev = owner[node.arg.name];
              return owner[node.arg.name] = prev + delta, node.prefix ? owner[node.arg.name] : prev;
            }
            throw new Error("Increment/decrement requires a variable");
          }
          let v = evalExpr(node.arg, scope);
          if (node.op === "!") return !v;
          if (node.op === "~") return ~v;
          if (node.op === "-") return -v;
          if (node.op === "+") return +v;
          throw new Error("Unknown unary operator " + node.op);
        }
        case "ternary":
          return evalExpr(node.cond, scope) ? evalExpr(node.yes, scope) : evalExpr(node.no, scope);
        case "bin": {
          if (node.op === "&&") return evalExpr(node.left, scope) && evalExpr(node.right, scope);
          if (node.op === "||") return evalExpr(node.left, scope) || evalExpr(node.right, scope);
          if (node.op === "??") {
            let l2 = evalExpr(node.left, scope);
            return l2 ?? evalExpr(node.right, scope);
          }
          let l = evalExpr(node.left, scope), r = evalExpr(node.right, scope);
          switch (node.op) {
            case "+":
              return l + r;
            case "-":
              return l - r;
            case "*":
              return l * r;
            case "/":
              return l / r;
            case "%":
              return l % r;
            case "&":
              return l & r;
            case "|":
              return l | r;
            case "^":
              return l ^ r;
            case "<<":
              return l << r;
            case ">>":
              return l >> r;
            case ">>>":
              return l >>> r;
            case "<":
              return l < r;
            case "<=":
              return l <= r;
            case ">":
              return l > r;
            case ">=":
              return l >= r;
            case "===":
              return l === r;
            case "!==":
              return l !== r;
            case "==":
              return l == r;
            case "!=":
              return l != r;
            default:
              throw new Error("Unknown operator " + node.op);
          }
        }
        case "assign": {
          let r = evalExpr(node.right, scope);
          if (node.left.kind === "id") {
            let owner = findScope(scope, node.left.name);
            if (!owner) throw new Error('Unknown variable "' + node.left.name + '"');
            return owner[node.left.name] = applyAssignOp(node.op, owner[node.left.name], r), owner[node.left.name];
          }
          if (node.left.kind === "member") {
            let target = evalExpr(node.left.obj, scope), key = node.left.computed ? evalExpr(node.left.prop, scope) : node.left.prop;
            if (key === "__proto__" || key === "constructor" || key === "prototype")
              throw new Error("Restricted property");
            return target[key] = applyAssignOp(node.op, target[key], r), target[key];
          }
          throw new Error("Invalid assignment target");
        }
        default:
          throw new Error("Unsupported AST node " + node.kind);
      }
    }
    function execBlock(stmts, parentScope) {
      let blockScope = Object.create(parentScope);
      for (let stmt of stmts) {
        let res = execStmt(stmt, blockScope);
        if (res && res.returned) return res;
      }
      return null;
    }
    function execStmt(stmt, scope) {
      switch (tick(), stmt.kind) {
        case "block":
          return execBlock(stmt.body, scope);
        case "var":
          for (let d of stmt.decls)
            scope[d.name] = d.init ? evalExpr(d.init, scope) : void 0;
          return null;
        case "expr":
          return evalExpr(stmt.expr, scope), null;
        case "return":
          return { returned: !0, value: stmt.expr ? evalExpr(stmt.expr, scope) : void 0 };
        case "if":
          return evalExpr(stmt.cond, scope) ? execStmt(stmt.thenBranch, scope) : stmt.elseBranch ? execStmt(stmt.elseBranch, scope) : null;
        case "while": {
          for (; evalExpr(stmt.cond, scope); ) {
            let res = execStmt(stmt.body, scope);
            if (res && res.returned) return res;
          }
          return null;
        }
        default:
          throw new Error("Unsupported statement " + stmt.kind);
      }
    }
    let out = execBlock(ast, rootScope);
    return out && out.returned ? out.value : void 0;
  }
  var ST = {
    IDLE: "IDLE",
    DASH: "DASH",
    WINDUP: "STARTUP",
    ACTIVE: "ACTIVE",
    RECOV: "RECOVERY",
    BLOCK: "BLOCK",
    HIT: "HITSTUN",
    BLKSTUN: "BLOCKSTUN"
  };
  function createFighter(x, facing) {
    return { x, facing, state: ST.IDLE, timer: 0, hp: 100 };
  }
  function cloneArenaState(s) {
    return {
      a: { x: s.a.x, facing: s.a.facing, state: s.a.state, timer: s.a.timer, hp: s.a.hp },
      b: { x: s.b.x, facing: s.b.facing, state: s.b.state, timer: s.b.timer, hp: s.b.hp },
      hitstop: s.hitstop,
      seed: s.seed
    };
  }
  function hashArenaState(s) {
    let nums = [
      s.a.x,
      s.a.hp,
      s.a.timer,
      s.a.state.charCodeAt(0),
      s.b.x,
      s.b.hp,
      s.b.timer,
      s.b.state.charCodeAt(0),
      s.hitstop,
      s.seed & 65535
    ], h = 2166136261;
    for (let n of nums)
      h = Math.imul(h ^ n & 255, 16777619), h = Math.imul(h ^ n >> 8 & 255, 16777619);
    return "0x" + (h >>> 0).toString(16).toUpperCase().padStart(8, "0");
  }
  function advanceFighterIntent(f, input) {
    let actionable = f.state === ST.IDLE || f.state === ST.BLOCK || f.state === ST.DASH;
    if (f.timer > 0 && (f.timer -= 1, f.timer === 0)) {
      if (f.state === ST.WINDUP) {
        f.state = ST.ACTIVE, f.timer = 3;
        return;
      }
      if (f.state === ST.ACTIVE) {
        f.state = ST.RECOV, f.timer = 6;
        return;
      }
      f.state = ST.IDLE;
    }
    if (!(!actionable && f.timer > 0)) {
      if (input & INPUT_BITS.EDGE_PUNCH) {
        f.state = ST.WINDUP, f.timer = 4;
        return;
      }
      input & INPUT_BITS.EDGE_DASH ? (f.state = ST.DASH, f.timer = 5) : input & INPUT_BITS.BLOCK ? (f.state = ST.BLOCK, f.timer = 2) : f.state === ST.BLOCK && f.timer === 0 && (f.state = ST.IDLE), f.state === ST.DASH ? f.x += f.facing * 14 : f.state === ST.IDLE && (input & INPUT_BITS.RIGHT && (f.x += 6), input & INPUT_BITS.LEFT && (f.x -= 6));
    }
  }
  function stepArena(prev, inA, inB) {
    let s = cloneArenaState(prev);
    if (s.seed = Math.imul(s.seed, 1664525) + 1013904223 >>> 0, s.hitstop > 0)
      return s.hitstop -= 1, s;
    if (advanceFighterIntent(s.a, inA), advanceFighterIntent(s.b, inB), s.a.x = Math.max(60, Math.min(540, s.a.x)), s.b.x = Math.max(60, Math.min(540, s.b.x)), s.a.x > s.b.x - 42) {
      let mid = s.a.x + s.b.x >> 1;
      s.a.x = Math.max(60, mid - 21), s.b.x = Math.min(540, mid + 21);
    }
    let dist = s.b.x - s.a.x, aHits = s.a.state === ST.ACTIVE && s.a.timer === 3 && dist <= 78, bHits = s.b.state === ST.ACTIVE && s.b.timer === 3 && dist <= 78;
    return aHits && (s.b.state === ST.BLOCK || inB & INPUT_BITS.BLOCK ? (s.b.state = ST.BLKSTUN, s.b.timer = 6, s.b.x = Math.min(540, s.b.x + 12), s.hitstop = 3) : (s.b.state = ST.HIT, s.b.timer = 10, s.b.hp = Math.max(0, s.b.hp - 12), s.b.x = Math.min(540, s.b.x + 38), s.hitstop = 3)), bHits && s.a.state !== ST.HIT && (s.a.state === ST.BLOCK || inA & INPUT_BITS.BLOCK ? (s.a.state = ST.BLKSTUN, s.a.timer = 6, s.a.x = Math.max(60, s.a.x - 12), s.hitstop = 3) : (s.a.state = ST.HIT, s.a.timer = 10, s.a.hp = Math.max(0, s.a.hp - 12), s.a.x = Math.max(60, s.a.x - 38), s.hitstop = 3)), s;
  }
  function formatInputMask(mask) {
    return mask ? mask & INPUT_BITS.EDGE_PUNCH ? "PUNCH" : mask & INPUT_BITS.EDGE_DASH ? "DASH" : mask & INPUT_BITS.BLOCK ? "BLOCK" : mask & INPUT_BITS.RIGHT ? "→" : mask & INPUT_BITS.LEFT ? "←" : "·" : "·";
  }
  function formatInputShort(mask) {
    return mask ? mask & INPUT_BITS.EDGE_PUNCH ? "PCH" : mask & INPUT_BITS.EDGE_DASH ? "DSH" : mask & INPUT_BITS.BLOCK ? "BLK" : mask & INPUT_BITS.RIGHT ? "→" : mask & INPUT_BITS.LEFT ? "←" : "·" : "·";
  }
  function formatInputBanner(mask) {
    let s = formatInputMask(mask);
    return s === "·" ? "IDLE (release)" : s;
  }
  function drawFighterViewport(canvas, arenaState, opts) {
    let ctx = canvas.getContext("2d");
    if (!ctx) return;
    let W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H), ctx.fillStyle = opts.desynced ? "#FDF2F0" : "#FAF8F4", ctx.fillRect(0, 0, W, H), ctx.fillStyle = "#EFECE3", ctx.fillRect(0, H - 34, W, 34), ctx.strokeStyle = "#D0C6B4", ctx.lineWidth = 1.5, ctx.beginPath(), ctx.moveTo(0, H - 34), ctx.lineTo(W, H - 34), ctx.stroke(), ctx.fillStyle = "#B8AE9C";
    for (let gx = 40; gx < W; gx += 40)
      ctx.fillRect(gx, H - 34, 1, 7);
    let drawHp = (x, hp, color, label, alignRight) => {
      ctx.fillStyle = "#E5DEC9", ctx.fillRect(x, 12, 118, 9);
      let fillW = Math.round(118 * Math.max(0, hp) / 100);
      ctx.fillStyle = color, ctx.fillRect(alignRight ? x + 118 - fillW : x, 12, fillW, 9), ctx.strokeStyle = "#8C8273", ctx.lineWidth = 1, ctx.strokeRect(x, 12, 118, 9), ctx.fillStyle = "#2B2620", ctx.font = "700 11px -apple-system, BlinkMacSystemFont, sans-serif", ctx.textAlign = alignRight ? "right" : "left", ctx.fillText(label + " " + hp + "%", alignRight ? x + 118 : x, 34);
    };
    drawHp(14, arenaState.a.hp, "#B5541C", "YOU (A)", !1), drawHp(W - 132, arenaState.b.hp, "#1D6486", "RIVAL (B)", !0), ctx.fillStyle = "#2B2620", ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace", ctx.textAlign = "center", ctx.fillText("f=" + opts.frame, W / 2, 20), arenaState.hitstop > 0 ? (ctx.fillStyle = "#9A5806", ctx.fillText("HITSTOP " + arenaState.hitstop + "f", W / 2, 34)) : opts.waitLag > 0 && (ctx.fillStyle = "#B5541C", ctx.fillText("DELAY QUEUE " + opts.waitLag + "f", W / 2, 34));
    let mapX = (simX) => Math.round(simX / 600 * (W - 40) + 20), floorY = H - 34, drawChar = (f, mainColor, lightFill) => {
      let cx = mapX(f.x), dir = f.facing;
      ctx.save(), ctx.fillStyle = "rgba(43, 38, 32, 0.12)", ctx.beginPath(), ctx.ellipse(cx, floorY + 2, 16, 4, 0, 0, Math.PI * 2), ctx.fill();
      let lean = 0;
      f.state === ST.WINDUP && (lean = -dir * 5), f.state === ST.ACTIVE && (lean = dir * 9), f.state === ST.DASH && (lean = dir * 7), f.state === ST.HIT && (lean = -dir * 10), ctx.strokeStyle = mainColor, ctx.lineWidth = 4, ctx.lineCap = "round", ctx.beginPath(), ctx.moveTo(cx - 8, floorY), ctx.lineTo(cx + lean * 0.5, floorY - 22), ctx.lineTo(cx + 9, floorY), ctx.stroke(), ctx.fillStyle = f.state === ST.HIT ? "#FDECEA" : lightFill, ctx.strokeStyle = mainColor, ctx.lineWidth = 2.5;
      let tx = cx + lean * 0.6 - 11, ty = floorY - 48;
      if (ctx.fillRect(tx, ty, 22, 27), ctx.strokeRect(tx, ty, 22, 27), ctx.beginPath(), ctx.arc(cx + lean * 0.8, floorY - 58, 8.5, 0, Math.PI * 2), ctx.fill(), ctx.stroke(), f.state === ST.ACTIVE) {
        let reach = dir * 38;
        ctx.strokeStyle = "#B3261E", ctx.lineWidth = 5, ctx.beginPath(), ctx.moveTo(cx + lean, floorY - 40), ctx.lineTo(cx + lean + reach, floorY - 40), ctx.stroke(), ctx.fillStyle = "rgba(179, 38, 30, 0.18)", ctx.strokeStyle = "#B3261E", ctx.lineWidth = 1.5;
        let hx = dir > 0 ? cx + lean + 8 : cx + lean + reach - 6;
        ctx.fillRect(hx, floorY - 50, 34, 20), ctx.strokeRect(hx, floorY - 50, 34, 20);
      } else if (f.state === ST.WINDUP)
        ctx.strokeStyle = mainColor, ctx.lineWidth = 4, ctx.beginPath(), ctx.moveTo(cx + lean, floorY - 39), ctx.lineTo(cx + lean - dir * 13, floorY - 36), ctx.stroke();
      else if (f.state === ST.BLOCK || f.state === ST.BLKSTUN) {
        let sx = cx + dir * 15;
        ctx.fillStyle = "rgba(29, 100, 134, 0.22)", ctx.strokeStyle = "#1D6486", ctx.lineWidth = 3, ctx.fillRect(sx - 3, floorY - 56, 6, 40), ctx.strokeRect(sx - 3, floorY - 56, 6, 40);
      } else
        ctx.strokeStyle = mainColor, ctx.lineWidth = 3.5, ctx.beginPath(), ctx.moveTo(cx + lean, floorY - 39), ctx.lineTo(cx + lean + dir * 13, floorY - 34), ctx.stroke();
      ctx.fillStyle = "#4A433A", ctx.font = "600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace", ctx.textAlign = "center", ctx.fillText(f.state, cx, floorY - 72), ctx.restore();
    };
    drawChar(arenaState.a, "#B5541C", "#FCEEE4"), drawChar(arenaState.b, "#1D6486", "#E5F2F8");
  }
  function mountLiveArena(host) {
    let card = el("section", { class: "fp-arena-card", id: "arena", "aria-labelledby": "fp-arena-heading" }), orientP = el("p", { class: "fp-arena-lead" });
    orientP.append(
      el("strong", {}, "How to use this sandbox: "),
      document.createTextNode("Tap "),
      el("strong", {}, "Punch (J)"),
      document.createTextNode(" or "),
      el("strong", {}, "⚡ Punch + Rival Late Block"),
      document.createTextNode(" below to feel the three netcode styles right now, or "),
      el("a", { href: "#ch-1" }, "start reading Chapter 1 first ↓"),
      document.createTextNode(" — every term on screen (60 Hz = 60 frames/sec, ring-buffer tape, 32-bit state checksum, and 3-frame hitstop freeze) is built from scratch in the five chapters below.")
    ), card.append(
      el("p", { class: "fp-kicker" }, "Live Split-Screen Netcode Sandbox · 60 Frames Per Second (60 Hz)"),
      el("h2", { class: "fp-arena-title", id: "fp-arena-heading" }, "Feel the Three Netcode Styles With Your Own Hands"),
      orientP
    );
    let MODES = [
      { id: "delay", name: "Mode A · Delay Lockstep", sub: "Waits 4 frames (67 ms) for the ocean cable before moving · Never splits screens, feels underwater" },
      { id: "naive", name: "Mode B · Naive Prediction", sub: "Moves on Frame 0, never rewinds late packets · Splits into two broken fights (desyncs)!" },
      { id: "rollback", name: "Mode C · GGPO Rollback", sub: "Moves on Frame 0 + rewinds saved snapshot in <0.5 ms when a late packet disagrees" }
    ], sim = {
      mode: "rollback",
      pingMs: 120,
      paused: !1,
      frame: 100,
      pendingLocalEdge: 0,
      heldLocal: 0,
      delayQueue: [],
      queuedSurprise: !1,
      lastRollbackInfo: null,
      selectedTapeFrame: null,
      // Ring buffers (64 slots)
      localIn: new Array(64).fill(0),
      trueRemoteIn: new Array(64).fill(0),
      predRemoteIn: new Array(64).fill(0),
      arrivedRemote: new Array(64).fill(!1),
      rewoundFlag: new Array(64).fill(!1),
      snapA: new Array(64).fill(null),
      snapB: new Array(64).fill(null),
      curA: null,
      curB: null
    };
    function resetArena() {
      sim.frame = 100, sim.pendingLocalEdge = 0, sim.delayQueue = [], sim.queuedSurprise = !1, sim.lastRollbackInfo = null, sim.selectedTapeFrame = null;
      let init = {
        a: createFighter(235, 1),
        b: createFighter(295, -1),
        hitstop: 0,
        seed: 305419896
      };
      sim.localIn.fill(0), sim.trueRemoteIn.fill(0), sim.predRemoteIn.fill(0), sim.arrivedRemote.fill(!0), sim.rewoundFlag.fill(!1);
      for (let i = 0; i < 64; i++)
        sim.snapA[i] = cloneArenaState(init), sim.snapB[i] = cloneArenaState(init);
      sim.curA = cloneArenaState(init), sim.curB = cloneArenaState(init);
    }
    resetArena();
    let modeBar = el("div", { class: "fp-mode-bar", role: "group", "aria-label": "Netcode architecture mode" }), modeBtns = /* @__PURE__ */ new Map();
    for (let m of MODES) {
      let btn = el("button", { type: "button", class: "fp-mode-btn", "aria-pressed": String(m.id === sim.mode) });
      btn.append(el("span", { class: "fp-mode-name" }, m.name), el("span", { class: "fp-mode-sub" }, m.sub)), btn.addEventListener("click", () => {
        sim.mode = m.id;
        for (let [id, b] of modeBtns) b.setAttribute("aria-pressed", String(id === sim.mode));
        resetArena(), renderArenaUI();
      }), modeBtns.set(m.id, btn), modeBar.append(btn);
    }
    card.append(modeBar);
    let pingRow = el("div", { class: "fp-ping-row" }), pingLabel = el("label", { for: "fp-arena-ping" }, "Ocean Round-Trip Ping:"), pingInput = el("input", { id: "fp-arena-ping", type: "range", min: "40", max: "200", step: "20", value: String(sim.pingMs) }), pingReadout = el("span", { class: "fp-ping-readout" });
    pingInput.addEventListener("input", () => {
      sim.pingMs = Number(pingInput.value), updatePingText();
    });
    function updatePingText() {
      let ow = delayFrames(sim.pingMs);
      pingReadout.textContent = sim.pingMs + " ms Round-Trip Time (RTT) · " + sim.pingMs / 2 + " ms one-way = " + ow + " frames in flight";
    }
    updatePingText(), pingRow.append(pingLabel, pingInput, pingReadout), card.append(pingRow);
    let banner = el("div", { class: "fp-status-banner is-synced", "aria-live": "polite" });
    card.append(banner);
    let canvasGrid = el("div", { class: "fp-canvas-grid" }), boxA = el("div", { class: "fp-screen-box" }), headA = el("div", { class: "fp-screen-head" }), titleA = el("span", {}, "Your Screen (Local Peer A)"), hashAEl = el("span", { class: "fp-screen-hash" }, "0x00000000");
    headA.append(titleA, hashAEl);
    let canvasA = el("canvas", { class: "fp-arena-canvas", width: "340", height: "156", role: "img", "aria-label": "Local Peer A fighting view" });
    boxA.append(headA, canvasA);
    let boxB = el("div", { class: "fp-screen-box" }), headB = el("div", { class: "fp-screen-head" }), titleB = el("span", {}, "Rival’s Screen (Remote Peer B · Truth)"), hashBEl = el("span", { class: "fp-screen-hash" }, "0x00000000");
    headB.append(titleB, hashBEl);
    let canvasB = el("canvas", { class: "fp-arena-canvas", width: "340", height: "156", role: "img", "aria-label": "Remote Peer B ground-truth fighting view" });
    boxB.append(headB, canvasB), canvasGrid.append(boxA, boxB), card.append(canvasGrid);
    let arenaLegend = el("p", { class: "fp-arena-legend" });
    arenaLegend.append(
      el("strong", {}, "Arena Labels: "),
      document.createTextNode("STARTUP = attack wind-up · ACTIVE = hit frame · RECOVERY = follow-through · HITSTUN / BLOCKSTUN = brief impact or block stun · HITSTOP = 3-frame impact freeze · Checksum = 32-bit fingerprint of positions, health & random seed.")
    ), card.append(arenaLegend);
    let ctrlGrid = el("div", { class: "fp-controls-grid" }), btnPunch = el("button", { type: "button", class: "fp-act-btn fp-act-punch" }, "Punch (J)"), btnDash = el("button", { type: "button", class: "fp-act-btn fp-act-dash" }, "Dash In (K)"), btnBlock = el("button", { type: "button", class: "fp-act-btn fp-act-block" }, "Hold Block (L)");
    function queuePlayerAction(mask, withRivalSurprise = !1) {
      sim.paused && (sim.paused = !1), sim.selectedTapeFrame = null, sim.pendingLocalEdge |= mask, withRivalSurprise && (sim.queuedSurprise = !0);
    }
    btnPunch.addEventListener("click", () => queuePlayerAction(INPUT_BITS.EDGE_PUNCH, !1)), btnDash.addEventListener("click", () => queuePlayerAction(INPUT_BITS.EDGE_DASH, !1)), btnBlock.addEventListener("click", () => queuePlayerAction(INPUT_BITS.BLOCK, !1)), ctrlGrid.append(btnPunch, btnDash, btnBlock), card.append(ctrlGrid);
    let auxRow = el("div", { class: "fp-aux-controls" }), btnSurprise = el("button", { type: "button", class: "fp-aux-btn" }, "⚡ Punch + Rival Late Block/Counter (Test Rollback!)"), btnPause = el("button", { type: "button", class: "fp-aux-btn" }, "Pause 60 Hz"), btnStepOne = el("button", { type: "button", class: "fp-aux-btn" }, "Step +1 Frame ▶"), btnReset = el("button", { type: "button", class: "fp-aux-btn" }, "Reset Arena");
    btnSurprise.addEventListener("click", () => {
      if (sim.curB.b.x - sim.curB.a.x > 66) {
        sim.curA.a.x = 248, sim.curA.b.x = 304, sim.curB.a.x = 248, sim.curB.b.x = 304;
        let slot = sim.frame & 63;
        sim.snapA[slot] = cloneArenaState(sim.curA), sim.snapB[slot] = cloneArenaState(sim.curB);
      }
      queuePlayerAction(INPUT_BITS.EDGE_PUNCH, !0);
    }), btnPause.addEventListener("click", () => {
      sim.paused = !sim.paused, renderArenaUI();
    }), btnStepOne.addEventListener("click", () => {
      sim.paused = !0, sim.selectedTapeFrame = null, advanceOneArenaTick(), renderArenaUI();
    }), btnReset.addEventListener("click", () => {
      resetArena(), renderArenaUI();
    }), auxRow.append(btnSurprise, btnPause, btnStepOne, btnReset), card.append(auxRow), window.addEventListener("keydown", (e) => {
      let tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
      tag === "textarea" || tag === "input" || e.metaKey || e.ctrlKey || e.altKey || ((e.key === "j" || e.key === "J") && queuePlayerAction(INPUT_BITS.EDGE_PUNCH, !1), (e.key === "k" || e.key === "K") && queuePlayerAction(INPUT_BITS.EDGE_DASH, !1), (e.key === "l" || e.key === "L") && queuePlayerAction(INPUT_BITS.BLOCK, !1));
    });
    let tapeBox = el("div", { class: "fp-tape-box" }), tapeHead = el("div", { class: "fp-tape-head" });
    tapeHead.append(
      el("span", { class: "fp-tape-title" }, "16-Frame Ring-Buffer Tape (Tap any frame to pause & inspect)"),
      el("span", { class: "fp-tape-legend" }, "Solid = Confirmed · Dashed = Predicted · Amber = Rewound & Fast-Forwarded")
    );
    let tapeStrip = el("div", { class: "fp-tape-strip" }), tapeDetail = el("p", { class: "fp-tape-detail" }, "Tap Punch + Rival Late Block/Counter above to watch a 4-frame rollback happen live on the tape.");
    tapeBox.append(tapeHead, tapeStrip, tapeDetail), card.append(tapeBox);
    function decideRivalTruth(f) {
      if (sim.queuedSurprise)
        return sim.queuedSurprise = !1, INPUT_BITS.BLOCK;
      let phase = f % 95, gap = sim.curB.b.x - sim.curB.a.x;
      return gap > 115 && phase < 18 ? INPUT_BITS.LEFT : phase === 44 && gap <= 80 ? INPUT_BITS.BLOCK : phase === 68 && gap <= 78 ? INPUT_BITS.EDGE_PUNCH : 0;
    }
    function advanceOneArenaTick() {
      let f = sim.frame, slot = f & 63, lag = delayFrames(sim.pingMs), rawTap = sim.pendingLocalEdge | sim.heldLocal;
      sim.pendingLocalEdge = 0;
      let rivalNow = decideRivalTruth(f);
      if (sim.mode === "delay") {
        let applyFrame = f + lag;
        sim.delayQueue.push({ frame: applyFrame, mask: rawTap });
        let scheduledLocal = 0;
        sim.delayQueue = sim.delayQueue.filter((item) => item.frame === f ? (scheduledLocal |= item.mask, !1) : item.frame > f), sim.localIn[slot] = scheduledLocal, sim.trueRemoteIn[slot] = rivalNow, sim.predRemoteIn[slot] = rivalNow, sim.arrivedRemote[slot] = !0, sim.rewoundFlag[slot] = !1, sim.snapA[slot] = cloneArenaState(sim.curA), sim.snapB[slot] = cloneArenaState(sim.curB), sim.curA = stepArena(sim.curA, scheduledLocal, rivalNow), sim.curB = stepArena(sim.curB, scheduledLocal, rivalNow);
      } else if (sim.mode === "naive") {
        sim.localIn[slot] = rawTap, sim.trueRemoteIn[slot] = rivalNow;
        let arrivedFrame = f - lag;
        arrivedFrame >= 100 && (sim.arrivedRemote[arrivedFrame & 63] = !0);
        let latePacket = arrivedFrame >= 100 ? sim.trueRemoteIn[arrivedFrame & 63] : 0;
        sim.predRemoteIn[slot] = latePacket, sim.arrivedRemote[slot] = lag === 0, sim.rewoundFlag[slot] = !1, sim.snapA[slot] = cloneArenaState(sim.curA), sim.snapB[slot] = cloneArenaState(sim.curB), sim.curA = stepArena(sim.curA, rawTap, latePacket), sim.curB = stepArena(sim.curB, rawTap, rivalNow);
      } else {
        sim.localIn[slot] = rawTap, sim.trueRemoteIn[slot] = rivalNow, sim.arrivedRemote[slot] = lag === 0, sim.rewoundFlag[slot] = !1;
        let arrivedF = f - lag;
        if (arrivedF >= 100) {
          let aSlot = arrivedF & 63;
          sim.arrivedRemote[aSlot] = !0;
          let actualIn = sim.trueRemoteIn[aSlot], guessedIn = sim.predRemoteIn[aSlot];
          if (actualIn !== guessedIn) {
            let t0 = performance.now();
            sim.predRemoteIn[aSlot] = actualIn;
            let state = cloneArenaState(sim.snapA[aSlot]), repeatHeld = actualIn & INPUT_BITS.HELD_MASK;
            for (let rf = arrivedF; rf < f; rf++) {
              let rSlot = rf & 63;
              sim.arrivedRemote[rSlot] || (sim.predRemoteIn[rSlot] = repeatHeld), sim.snapA[rSlot] = cloneArenaState(state), sim.rewoundFlag[rSlot] = !0, state = stepArena(state, sim.localIn[rSlot], sim.predRemoteIn[rSlot]);
            }
            sim.curA = state;
            let elapsedMs = Math.max(0.06, performance.now() - t0);
            sim.lastRollbackInfo = {
              from: arrivedF,
              to: f,
              count: f - arrivedF,
              ms: elapsedMs.toFixed(2),
              inputName: formatInputBanner(actualIn)
            };
          }
        }
        let lastConf = Math.max(100, f - lag), predictedNow = lag === 0 ? rivalNow : sim.trueRemoteIn[lastConf & 63] & INPUT_BITS.HELD_MASK;
        sim.predRemoteIn[slot] = predictedNow, sim.snapA[slot] = cloneArenaState(sim.curA), sim.snapB[slot] = cloneArenaState(sim.curB), sim.curA = stepArena(sim.curA, rawTap, predictedNow), sim.curB = stepArena(sim.curB, rawTap, rivalNow);
      }
      sim.frame += 1;
    }
    function renderArenaUI() {
      btnPause.textContent = sim.paused ? "▶ Resume 60 Hz" : "Pause 60 Hz";
      let lag = delayFrames(sim.pingMs), latestF = sim.frame - 1, inspectF = sim.selectedTapeFrame !== null ? sim.selectedTapeFrame : latestF, inspectSlot = inspectF & 63, confirmedF = Math.max(100, latestF - lag), confHashA = hashArenaState(sim.snapA[confirmedF & 63] || sim.curA), confHashB = hashArenaState(sim.snapB[confirmedF & 63] || sim.curB), viewStateA = sim.selectedTapeFrame !== null && sim.snapA[inspectSlot] || sim.curA, viewStateB = sim.selectedTapeFrame !== null && sim.snapB[inspectSlot] || sim.curB, hA = hashArenaState(viewStateA), hB = hashArenaState(viewStateB);
      hashAEl.textContent = "Checksum " + hA, hashBEl.textContent = "Checksum " + hB;
      let isDesynced = sim.mode === "naive" && confHashA !== confHashB, waitingQueued = sim.mode === "delay" && sim.delayQueue.length > 0 ? Math.max(0, sim.delayQueue[0].frame - sim.frame + 1) : 0;
      if (drawFighterViewport(canvasA, viewStateA, { frame: inspectF, desynced: isDesynced, waitLag: waitingQueued }), drawFighterViewport(canvasB, viewStateB, { frame: inspectF, desynced: isDesynced, waitLag: 0 }), isDesynced)
        banner.className = "fp-status-banner is-desynced", banner.textContent = "DESYNC DETECTED at confirmed frame " + confirmedF + ": Peer A (" + confHashA + ") != Peer B (" + confHashB + ") — fighting two different matches!";
      else if (sim.mode === "rollback" && sim.lastRollbackInfo && sim.frame - sim.lastRollbackInfo.to <= 90) {
        let rb = sim.lastRollbackInfo;
        banner.className = "fp-status-banner is-rollback", banner.textContent = 'ROLLBACK FIRED: Late "' + rb.inputName + '" arrived for f=' + rb.from + " -> rewound & fast-forwarded " + rb.count + " frames in " + rb.ms + " ms · Checksums Match (" + confHashA + ") ✓";
      } else sim.mode === "delay" ? (banner.className = "fp-status-banner is-synced", banner.textContent = "Delay Lockstep Synced (" + confHashA + ") — Every local tap waits " + lag + " frames (" + Math.round(lag * FRAME_MS) + " ms) before your fighter moves.") : (banner.className = "fp-status-banner is-synced", banner.textContent = "0-Frame Local Response · Confirmed History Synced (" + confHashA + " == " + confHashB + ") ✓");
      clearNode(tapeStrip);
      let startF = Math.max(100, sim.frame - 16);
      for (let tf = startF; tf < sim.frame; tf++) {
        let ts = tf & 63, pred = !sim.arrivedRemote[ts], rew = sim.rewoundFlag[ts], cellDesync = sim.mode === "naive" && sim.snapA[ts] && sim.snapB[ts] && hashArenaState(sim.snapA[ts]) !== hashArenaState(sim.snapB[ts]), cls = "fp-tape-cell";
        cellDesync ? cls += " is-desync" : rew ? cls += " is-rewound" : pred && (cls += " is-predicted"), sim.selectedTapeFrame === tf && (cls += " is-selected");
        let cell = el("button", { type: "button", class: cls, "aria-label": "Inspect frame " + tf }), myTag = formatInputShort(sim.localIn[ts]), rivTag = formatInputShort(sim.predRemoteIn[ts]);
        cell.append(
          el("span", {}, String(tf)),
          el("span", {}, myTag !== "·" ? "A:" + myTag : rivTag !== "·" ? "B:" + rivTag : rew ? "↺" : "·")
        ), cell.addEventListener("click", () => {
          sim.paused = !0, sim.selectedTapeFrame = tf, renderArenaUI();
        }), tapeStrip.append(cell);
      }
      let sSlot = inspectF & 63;
      tapeDetail.textContent = "Frame " + inspectF + " | Local A: " + formatInputMask(sim.localIn[sSlot]) + " | Rival B used: " + formatInputMask(sim.predRemoteIn[sSlot]) + (sim.arrivedRemote[sSlot] ? " (confirmed)" : " (predicted)") + " | Actual B: " + formatInputMask(sim.trueRemoteIn[sSlot]) + (sim.rewoundFlag[sSlot] ? " | ↺ Re-simulated during rollback" : "") + " | Peer A Checksum: " + hA;
    }
    let lastTick = performance.now();
    function loop(now) {
      !sim.paused && now - lastTick >= 48 && (lastTick = now, advanceOneArenaTick(), renderArenaUI()), requestAnimationFrame(loop);
    }
    renderArenaUI(), requestAnimationFrame(loop), host.append(card);
  }
  var CHAPTERS = [
    {
      id: "ch-1",
      num: 1,
      shortTab: "1 · Speed of Light & Budget",
      title: "Why Waiting Kills Action Games (Delay Lockstep vs. The 16.67 ms Frame Budget)",
      promise: "Why 120 ms ocean fiber forces a 4-frame wait under lockstep—and how squeezing 4 physics ticks into < 2 ms unlocks time travel.",
      prose: [
        "A `60 Hz` action game (60 frames per second) lives inside a strict `16.67 ms` heartbeat. Every `16.67 ms`, the engine reads controller inputs, advances fighter physics by one tick, and hands the new positions to the graphics chip (`GPU`) before the display refreshes.",
        "Now put an ocean between the two players. At `120 ms` round-trip ping (`60 ms` one-way), your rival’s button press for Frame 100 is still flying through undersea glass while your clock ticks past Frames 100, 101, 102, and 103. Delay-based netcode solves this by stalling your own button presses for 4 frames—turning crisp 5-frame jabs into sluggish underwater swings.",
        "Rollback makes a radical trade: separate drawing from physics simulation! If one deterministic physics tick costs just `0.25 ms` on a modern CPU, your engine can rewind 4 frames and re-simulate all 4 ticks in `1.0 ms`—leaving over `15 ms` inside the same `16.67 ms` frame to draw the corrected picture."
      ],
      callout: "Engineering Rule of Thumb: Keep deterministic game-state ticks lightweight (`< 0.3 ms` per tick, completely separate from graphics and audio) and cap visual rollbacks at `MAX_ROLLBACK = 8` frames.",
      drawDiagram(svg, val) {
        let rtt = val, owFrames = delayFrames(rtt), resimMs = owFrames * 0.28, renderMs = 11.5, totalUsed = resimMs + renderMs;
        svg.setAttribute("viewBox", "0 0 560 148"), svg.append(sv("text", { x: 14, y: 22, class: "pk-label" }, "Inside One 16.67 ms Frame Budget at " + rtt + " ms RTT (" + owFrames + " one-way frames)"));
        let bx = 14, by = 34, bw = 532, bh = 30, pxPerMs = bw / 16.67;
        svg.append(sv("rect", { x: bx, y: by, width: bw, height: bh, rx: 5, class: "pk-cell" }));
        let resimW = Math.min(bw, Math.max(4, resimMs * pxPerMs)), renderW = Math.min(bw - resimW, renderMs * pxPerMs);
        svg.append(sv("rect", { x: bx, y: by, width: resimW, height: bh, rx: 4, class: "pk-rewound" })), svg.append(sv("rect", { x: bx + resimW, y: by, width: renderW, height: bh, class: "pk-rival" })), svg.append(sv("text", { x: bx + resimW + renderW / 2, y: by + 19, class: "pk-cell-text", "text-anchor": "middle" }, "GPU Render + Audio (11.5 ms)")), svg.append(sv("text", { x: 14, y: 84, class: "pk-note" }, "Amber = " + owFrames + "x Rollback Physics Re-Sim (" + resimMs.toFixed(2) + " ms @ 0.28 ms/tick) · Headroom left: " + Math.max(0, 16.67 - totalUsed).toFixed(2) + " ms")), svg.append(sv("text", { x: 14, y: 112, class: "pk-label" }, "Delay Lockstep Lag:"));
        for (let i = 0; i < 10; i++) {
          let cx = 152 + i * 38, kind = i === 0 ? "pk-mine" : i <= owFrames ? "pk-wait" : i === owFrames + 1 ? "pk-good-cell" : "pk-empty", txt = i === 0 ? "TAP" : i <= owFrames ? "wait" : i === owFrames + 1 ? "MOVE" : "";
          svg.append(sv("rect", { x: cx, y: 97, width: 35, height: 24, rx: 4, class: "pk-cell " + kind })), txt && svg.append(sv("text", { x: cx + 17.5, y: 113, class: "pk-cell-text", "text-anchor": "middle" }, txt));
        }
        return svg.append(sv("text", { x: 14, y: 138, class: "pk-note" }, "Rollback moves on Frame 0 (TAP) instead of stalling " + owFrames + " frames (" + Math.round(owFrames * FRAME_MS) + " ms) for the cable.")), "At " + rtt + " ms RTT, one-way flight spans " + owFrames + " frame" + (owFrames === 1 ? "" : "s") + ". Re-simulating " + owFrames + " deterministic physics ticks at 0.28 ms/tick costs " + resimMs.toFixed(2) + " ms—just " + Math.round(resimMs / 16.67 * 100) + "% of one 16.67 ms frame.";
      },
      control: { label: "Simulate Round-Trip Ping", min: 20, max: 200, step: 20, value: 120, unit: "ms" },
      workbench: {
        title: "Chapter 1 Workbench · Rollback Budget Admission Guard",
        goal: "Fix `canRollbackInBudget`: convert round-trip `rttMs` into ONE-WAY frames (`16.667 ms` per frame), enforce the 8-frame visual rollback cap (`oneWayFrames <= 8`), and verify total re-simulation cost stays within `frameBudgetMs`.",
        sigStart: "function canRollbackInBudget(rttMs, stepCostMs, frameBudgetMs) {",
        sigEnd: "}",
        starter: [
          "// Bug 1: uses full round-trip rttMs instead of one-way (rttMs / 2)!",
          "// Bug 2: missing the oneWayFrames <= 8 visual rollback ceiling!",
          "const oneWayFrames = Math.ceil(rttMs / 16.667);",
          "const resimMs = oneWayFrames * stepCostMs;",
          "return resimMs <= frameBudgetMs;"
        ].join(`
`),
        solution: [
          "const oneWayFrames = Math.ceil((rttMs / 2) / 16.667);",
          "const resimMs = oneWayFrames * stepCostMs;",
          "return oneWayFrames <= 8 && resimMs <= frameBudgetMs;"
        ].join(`
`),
        hint: "Divide rttMs by 2 before dividing by 16.667: Math.ceil((rttMs / 2) / 16.667). Then return oneWayFrames <= 8 && resimMs <= frameBudgetMs;",
        tests: [
          { name: "Metro Fiber (32 ms RTT, 0.25 ms/tick, 2.0 ms cap)", env: { rttMs: 32, stepCostMs: 0.25, frameBudgetMs: 2 }, expect: !0 },
          { name: "Trans-Oceanic Match (120 ms RTT, 0.30 ms/tick, 2.0 ms cap -> 4f = 1.20 ms)", env: { rttMs: 120, stepCostMs: 0.3, frameBudgetMs: 2 }, expect: !0 },
          { name: "Satellite Spike (320 ms RTT, 0.15 ms/tick -> 10f exceeds 8-frame cap)", env: { rttMs: 320, stepCostMs: 0.15, frameBudgetMs: 2 }, expect: !1 },
          { name: "Bloated Physics Step (120 ms RTT, 0.75 ms/tick -> 3.00 ms exceeds 2.0 ms budget)", env: { rttMs: 120, stepCostMs: 0.75, frameBudgetMs: 2 }, expect: !1 }
        ]
      }
    },
    {
      id: "ch-2",
      num: 2,
      shortTab: "2 · Input Ring & Edge Trap",
      title: 'Speculating Locally: The Input Ring Buffer & "Repeat Held Buttons" Heuristic',
      promise: "Store 64 frames in zero-allocation bitmasks, exploit why human thumbs hold directions across ~92% of frames, and fix the edge-trigger triple-punch bug.",
      prose: [
        "If your rival’s packet for Frame 105 hasn’t arrived yet, what input should your engine feed into `step(state, myInput, rivalGuess)` so the match keeps moving? Surprisingly, you don’t need machine learning—you need human thumb physics.",
        "At 60 frames per second, even a quick thumb press lasts 6 to 15 consecutive frames. Simply repeating whatever directional or block buttons the rival held on their last confirmed packet is right on ~92% of frames—so 9 out of 10 ticks never trigger a rollback at all.",
        "We pack all buttons for one frame into a **bitmask**: one integer where each power of two (`1, 2, 4, 8, 16`) represents an on/off button, so bitwise AND (`mask & 7`) keeps the low three held-direction bits (`1 + 2 + 4 = 7`) while zeroing out higher single-tap bits. Inputs split into **held** bits (`LEFT = 1`, `RIGHT = 2`, `BLOCK = 4` → `HELD_MASK = 7`) and single-frame **edge** bits (`EDGE_PUNCH = 8`, `EDGE_JUMP = 16`). Copy a raw `EDGE_PUNCH` bit across four predicted frames and your rival throws four ghost punches in four frames!"
      ],
      callout: "Data Structure Pattern: Store inputs in a fixed 64-slot circular array indexed by `frame & 63` (equivalent to `frame % 64` wraparound) for instant lookup with zero memory-cleanup pauses, and mask guesses with `HELD_MASK` (`7`) so single-tap triggers never echo.",
      drawDiagram(svg, lag) {
        svg.setAttribute("viewBox", "0 0 560 138");
        let conf = 103;
        svg.append(sv("text", { x: 14, y: 20, class: "pk-label" }, "64-Slot Input Ring Buffer (slot = frame & 63) · Confirmed up to f=" + conf + ", " + lag + " frames in flight"));
        for (let i = 0; i < 8; i++) {
          let f = 100 + i, cx = 14 + i * 67, isConf = f <= conf, isInFlight = f > conf && f <= conf + lag, cls = isConf ? "pk-rival" : isInFlight ? "pk-guess" : "pk-empty";
          svg.append(sv("rect", { x: cx, y: 32, width: 62, height: 54, rx: 5, class: "pk-cell " + cls })), svg.append(sv("text", { x: cx + 31, y: 48, class: "pk-axis", "text-anchor": "middle" }, "f=" + f + " [" + (f & 63) + "]"));
          let label = f < 103 ? "→ (2)" : f === 103 ? "→+P (10)" : isInFlight ? "→ (2)*" : "—";
          svg.append(sv("text", { x: cx + 31, y: 72, class: "pk-cell-text", "text-anchor": "middle" }, label));
        }
        return svg.append(sv("text", { x: 14, y: 108, class: "pk-note" }, "At f=103 rival sent RIGHT(2) | EDGE_PUNCH(8) = 10. Masking with HELD_MASK (7) predicts RIGHT(2) for " + lag + " in-flight frames")), svg.append(sv("text", { x: 14, y: 126, class: "pk-note" }, "without falsely re-triggering EDGE_PUNCH (bit 8) on frames 104.." + (103 + lag) + ".")), "Slot [103 & 63 = 39] holds bitmask 10 (RIGHT + EDGE_PUNCH). Stripping edge bits (10 & 7 = 2) keeps the rival walking smoothly across " + lag + " predicted frame" + (lag === 1 ? "" : "s") + ".";
      },
      control: { label: "In-Flight Predicted Frames", min: 1, max: 4, step: 1, value: 3, unit: "frames" },
      workbench: {
        title: "Chapter 2 Workbench · Ring-Buffer Hold Predictor (HELD_MASK = 7)",
        goal: "Fix `predictRemoteInput`: read from `lastConfirmedFrame` in the 64-slot ring buffer (using `& 63` wraparound) and mask with `HELD_MASK` (`7`) so `EDGE_PUNCH` (`8`) and `EDGE_JUMP` (`16`) never echo into predicted frames.",
        sigStart: "function predictRemoteInput(ring, lastConfirmedFrame, targetFrame, HELD_MASK) {",
        sigEnd: "}",
        starter: [
          "// Bug 1: reads (targetFrame - 1) instead of lastConfirmedFrame!",
          "// Bug 2: copies raw EDGE_PUNCH (8) and EDGE_JUMP (16) bits into guesses!",
          "const slot = (targetFrame - 1) & 63;",
          "return ring[slot];"
        ].join(`
`),
        solution: [
          "const slot = lastConfirmedFrame & 63;",
          "return ring[slot] & HELD_MASK;"
        ].join(`
`),
        hint: "Index the ring at const slot = lastConfirmedFrame & 63; and strip one-frame edge flags with return ring[slot] & HELD_MASK;",
        tests: [
          {
            name: "Held Walk Right (f=103 confirmed=2 -> predict f=106)",
            env: (() => {
              let r = new Array(64).fill(0);
              return r[39] = 2, { ring: r, lastConfirmedFrame: 103, targetFrame: 106, HELD_MASK: 7 };
            })(),
            expect: 2
          },
          {
            name: "Walk + Punch Edge (f=103 confirmed=10 [RIGHT|PUNCH] -> predict f=105 must strip PUNCH)",
            env: (() => {
              let r = new Array(64).fill(0);
              return r[39] = 10, { ring: r, lastConfirmedFrame: 103, targetFrame: 105, HELD_MASK: 7 };
            })(),
            expect: 2
          },
          {
            name: "Block + Jump Edge Across Ring Wraparound (f=63 confirmed=20 [BLOCK|JUMP] -> predict f=66)",
            env: (() => {
              let r = new Array(64).fill(0);
              return r[63] = 20, { ring: r, lastConfirmedFrame: 63, targetFrame: 66, HELD_MASK: 7 };
            })(),
            expect: 4
          },
          {
            name: "Neutral Tap Punch (f=200 confirmed=8 [PUNCH only] -> predict f=202 must return 0)",
            env: (() => {
              let r = new Array(64).fill(0);
              return r[8] = 8, { ring: r, lastConfirmedFrame: 200, targetFrame: 202, HELD_MASK: 7 };
            })(),
            expect: 0
          }
        ]
      }
    },
    {
      id: "ch-3",
      num: 3,
      shortTab: "3 · Deterministic Snapshots",
      title: "Saving Time: Deterministic State Snapshots (saveState / loadState)",
      promise: "Why shallow copies, Math.random() / Date.now(), and decimal floating-point rounding drift shatter rollback—and what belongs inside a rock-solid snapshot struct.",
      prose: [
        "Rollback relies on an unforgiving contract called **determinism**: if Peer A rewinds to Frame 104’s snapshot and re-runs Frames `104..107`, it must land on the exact same bit-for-bit fighter positions, hitboxes, and random rolls as Peer B, which simulated Frames `104..107` once in real time.",
        "Three everyday habits silently break this contract in production:",
        "1. Mutating snapshots in place (or shallow-copying nested objects) so stepping Frame 105 overwrites Frame 104’s saved history. 2. Calling `Math.random()` or `Date.now()`—because during a rollback, Frame 104 runs a second time `50 ms` later and rolls a different random number! 3. Using decimal floating-point roots across chips instead of integer hundredths-of-a-pixel (`100` subpixels per pixel, `71` subpixels per diagonal tick)."
      ],
      callout: "Everything that influences the next frame—integer coordinates, velocities, state timers, AND the 32-bit pseudo-random number generator (`PRNG`) seed—must live inside the unchangeable snapshot object.",
      drawDiagram(svg, frameCount) {
        svg.setAttribute("viewBox", "0 0 560 136");
        let flt = dash(frameCount, "buggy"), fix = dash(frameCount, "fixed"), crcFloatA = fingerprint(flt.a).toString(16).toUpperCase().padStart(8, "0"), crcFloatB = fingerprint(flt.b).toString(16).toUpperCase().padStart(8, "0"), crcFix = fingerprint(fix.a).toString(16).toUpperCase().padStart(8, "0");
        return svg.append(sv("text", { x: 14, y: 20, class: "pk-label" }, "Two-Machine State Checksum After " + frameCount + " Diagonal Subpixel Steps")), svg.append(sv("rect", { x: 14, y: 32, width: 532, height: 42, rx: 6, class: "pk-cell " + (crcFloatA === crcFloatB ? "pk-empty" : "pk-bad-cell") })), svg.append(sv("text", { x: 24, y: 50, class: "pk-label" }, "Float64 vs Float32 Drift:")), svg.append(sv("text", { x: 24, y: 66, class: "pk-cell-text" }, "Peer A: 0x" + crcFloatA + " (" + flt.a.toFixed(6) + ")   vs   Peer B: 0x" + crcFloatB + " (" + flt.b.toFixed(6) + ")")), svg.append(sv("rect", { x: 14, y: 84, width: 532, height: 42, rx: 6, class: "pk-cell pk-good-cell" })), svg.append(sv("text", { x: 24, y: 102, class: "pk-label" }, "Fixed-Point Integer Subpixels (+71 / 100 px) + Snapshot Seed:")), svg.append(sv("text", { x: 24, y: 118, class: "pk-cell-text" }, "Peer A: 0x" + crcFix + " (" + fix.a + " subpx) == Peer B: 0x" + crcFix + " (" + fix.b + " subpx) ✓")), "After " + frameCount + " frames, floating-point rounding produces " + (crcFloatA === crcFloatB ? "matching hashes at frame 0" : "two different checksums (0x" + crcFloatA + " != 0x" + crcFloatB + ")") + ", while integer subpixels stay bit-identical (0x" + crcFix + ").";
      },
      control: { label: "Simulated Dash Frames", min: 1, max: 30, step: 1, value: 12, unit: "frames" },
      workbench: {
        title: "Chapter 3 Workbench · Pure Deterministic Snapshot Step",
        goal: "Fix `stepSnapshot` so re-simulating history never desyncs: (1) return a fresh snapshot object `{ x, hp, seed }` instead of mutating `prevSnap` in place, and (2) derive `critBonus` from `nextSeed & 1` instead of calling `wallClockNoise()`!",
        sigStart: "function stepSnapshot(prevSnap, inputDir, wallClockNoise) {",
        sigEnd: "}",
        starter: [
          "// Bug 1: const next = prevSnap mutates historical ring-buffer snapshots!",
          "// Bug 2: wallClockNoise() returns a different value during rollback replay!",
          "const next = prevSnap;",
          "// Deterministic 32-bit PRNG step: same prevSnap.seed -> exact same nextSeed on every machine",
          "const nextSeed = (Math.imul(prevSnap.seed, 1664525) + 1013904223) >>> 0;",
          "const critBonus = wallClockNoise() & 1;",
          "next.x = prevSnap.x + inputDir * 71;",
          "next.hp = prevSnap.hp - critBonus;",
          "next.seed = nextSeed;",
          "return next;"
        ].join(`
`),
        solution: [
          "// Deterministic 32-bit PRNG step: same prevSnap.seed -> exact same nextSeed on every machine",
          "const nextSeed = (Math.imul(prevSnap.seed, 1664525) + 1013904223) >>> 0;",
          "const critBonus = nextSeed & 1;",
          "return {",
          "  x: prevSnap.x + inputDir * 71,",
          "  hp: prevSnap.hp - critBonus,",
          "  seed: nextSeed",
          "};"
        ].join(`
`),
        hint: "Delete wallClockNoise() and const next = prevSnap. Compute critBonus = nextSeed & 1; and return a brand-new object literal { x: prevSnap.x + inputDir * 71, hp: prevSnap.hp - critBonus, seed: nextSeed };",
        customVerify(code) {
          let cases = [], frozenHistory = { x: 1e4, hp: 100, seed: 42 }, tickNoise = 0, out1 = runSnippet(code, { prevSnap: frozenHistory, inputDir: 1, wallClockNoise: () => ++tickNoise }), pass1 = frozenHistory.x === 1e4 && frozenHistory.seed === 42 && out1 && out1.x === 10071;
          cases.push({
            pass: !!pass1,
            label: "Immutability: saved snapshot[104] stays {x:10000, seed:42} after stepping Frame 105 -> " + (pass1 ? "PASS" : "FAILED (prevSnap was mutated!)")
          });
          let clockA = 1, clockB = 900, sA = { x: 1e4, hp: 100, seed: 1337 }, sB = { x: 1e4, hp: 100, seed: 1337 }, dirs = [1, 1, -1, 1];
          for (let d of dirs)
            sA = runSnippet(code, { prevSnap: sA, inputDir: d, wallClockNoise: () => clockA += 3 }), sB = runSnippet(code, { prevSnap: sB, inputDir: d, wallClockNoise: () => clockB += 7 });
          let matchPeers = sA && sB && sA.x === sB.x && sA.hp === sB.hp && sA.seed === sB.seed;
          cases.push({
            pass: !!matchPeers,
            label: "Rollback Replay Determinism: Peer A (rewound) vs Peer B (live) after 4 ticks -> " + (matchPeers ? "MATCH (hp=" + sA.hp + ", seed=" + sA.seed + ")" : "DESYNC (Peer A hp=" + (sA && sA.hp) + " != Peer B hp=" + (sB && sB.hp) + ")")
          });
          let expectedSeed1 = Math.imul(42, 1664525) + 1013904223 >>> 0, expectedHp1 = 100 - (expectedSeed1 & 1), pass3 = out1 && out1.seed === expectedSeed1 && out1.hp === expectedHp1;
          return cases.push({
            pass: !!pass3,
            label: "Snapshot PRNG Roll: seed=42 advances to " + expectedSeed1 + " (hp=" + expectedHp1 + ") -> " + (pass3 ? "PASS" : "FAILED (got hp=" + (out1 && out1.hp) + ")")
          }), cases;
        }
      }
    },
    {
      id: "ch-4",
      num: 4,
      shortTab: "4 · The Rewind Loop",
      title: "The Rewind Loop: Re-Simulating History in One Frame",
      promise: "Step through the exact 6-line while (f < now) loop when Frame 104’s packet arrives during Frame 107—and see why refreshing intermediate snapshots stops cascading desyncs.",
      prose: [
        "Here is the moment everything comes together. Your local clock is at `nowFrame = 107`. Suddenly a fast network packet (`UDP`—sent directly across the internet without waiting for retries) arrives carrying your rival’s real input for Frame 104—and it contradicts what you predicted!",
        "To repair history before drawing Frame 107, the engine runs a tight synchronous loop: load the clean snapshot saved right at the start of `dirtyFrame` (`104`), then step forward frame by frame (`104 -> 105 -> 106 -> 107`) using your recorded local inputs and the newly corrected remote inputs.",
        "Watch out for a subtle bug that bites real engines when two packets arrive back-to-back (say Frame 104 arrives now, and Frame 106 arrives next tick): inside the fast-forward loop, you MUST call `saveState(f, state)` before stepping each frame! If you forget to overwrite snapshots `105` and `106` during the fast-forward, the next rollback to `106` will restore stale pre-rollback history!"
      ],
      callout: "The Golden Rewind Invariant: Rewind to the EARLIEST `dirtyFrame`, refresh `saveState(f, state)` on every fast-forward tick, and run all the way up to `nowFrame`.",
      drawDiagram(svg, dirtyFrame) {
        svg.setAttribute("viewBox", "0 0 560 138"), svg.append(sv("text", { x: 14, y: 20, class: "pk-label" }, "Packet for f=" + dirtyFrame + " Arrives While Local Clock Is at nowFrame=107"));
        for (let i = 0; i < 8; i++) {
          let f = 101 + i, cx = 14 + i * 67, isClean = f < dirtyFrame, isRewound = f >= dirtyFrame && f < 107, isNow = f === 107, cls = isNow ? "pk-good-cell" : isRewound ? "pk-rewound" : isClean ? "pk-rival" : "pk-empty";
          svg.append(sv("rect", { x: cx, y: 34, width: 62, height: 54, rx: 5, class: "pk-cell " + cls })), svg.append(sv("text", { x: cx + 31, y: 50, class: "pk-axis", "text-anchor": "middle" }, "f=" + f));
          let tag = f === dirtyFrame ? "LOAD+↺" : isRewound ? "SAVE+↺" : isNow ? "NOW ✓" : isClean ? "kept" : "next";
          svg.append(sv("text", { x: cx + 31, y: 73, class: "pk-cell-text", "text-anchor": "middle" }, tag));
        }
        let steps = 107 - dirtyFrame;
        return svg.append(sv("text", { x: 14, y: 110, class: "pk-note" }, "1. state = loadState(" + dirtyFrame + ")   2. Loop f = " + dirtyFrame + " .. 106 (" + steps + " fast-forward step" + (steps === 1 ? "" : "s") + "), calling saveState(f, state) & step(...)")), svg.append(sv("text", { x: 14, y: 128, class: "pk-note" }, "3. Arrive back at f=107 in < 0.5 ms with snapshots " + dirtyFrame + "..106 freshly updated!")), "When packet f=" + dirtyFrame + " arrives during f=107, the loop restores snapshot[" + dirtyFrame + "] and executes " + steps + " fast-forward step" + (steps === 1 ? "" : "s") + " (" + dirtyFrame + " -> 107).";
      },
      control: { label: "Late Packet Dirty Frame (at now=107)", min: 102, max: 106, step: 1, value: 104, unit: "" },
      workbench: {
        title: "Chapter 4 Workbench · The 6-Line GGPO Rewind & Fast-Forward Loop",
        goal: "Fix `rewindToNow`: (1) run the loop all the way `while (f < nowFrame)`, and (2) call `saveState(f, state)` inside the loop right before `step(...)` so intermediate snapshots stay fresh for back-to-back rollbacks!",
        sigStart: "function rewindToNow(dirtyFrame, nowFrame, loadState, saveState, step, localIn, remoteIn) {",
        sigEnd: "}",
        starter: [
          "// Bug 1: f < nowFrame - 1 stops one frame short of the present!",
          "// Bug 2: missing saveState(f, state) before step(...) leaves stale snapshots!",
          "let state = loadState(dirtyFrame);",
          "let f = dirtyFrame;",
          "while (f < nowFrame - 1) {",
          "  state = step(state, localIn[f], remoteIn[f]);",
          "  f = f + 1;",
          "}",
          "return state;"
        ].join(`
`),
        solution: [
          "let state = loadState(dirtyFrame);",
          "let f = dirtyFrame;",
          "while (f < nowFrame) {",
          "  saveState(f, state);",
          "  state = step(state, localIn[f], remoteIn[f]);",
          "  f = f + 1;",
          "}",
          "return state;"
        ].join(`
`),
        hint: "Change the loop guard to while (f < nowFrame) and add saveState(f, state); as the first line inside the while body before state = step(...).",
        customVerify(code) {
          let cases = [], snaps = { 104: 500, 105: 9999, 106: 9999 }, localIn = { 104: 10, 105: 10, 106: 10, 107: 5 }, remoteIn = { 104: 2, 105: 2, 106: 2, 107: 4 }, step = (s, a, b) => s + a - b, out107 = runSnippet(code, {
            dirtyFrame: 104,
            nowFrame: 107,
            loadState: (f) => snaps[f],
            saveState: (f, s) => {
              snaps[f] = s;
            },
            step,
            localIn,
            remoteIn
          }), passReach = out107 === 524;
          cases.push({
            pass: passReach,
            label: "Fast-Forward 104 -> 107 reaches exact present state (expected 524, got " + String(out107) + ") -> " + (passReach ? "PASS" : "FAILED")
          });
          let passRefresh = snaps[105] === 508 && snaps[106] === 516;
          cases.push({
            pass: passRefresh,
            label: "Intermediate Snapshots Refreshed: snap[105]=508 & snap[106]=516 -> " + (passRefresh ? "PASS" : "FAILED (stale snap[106]=" + snaps[106] + ")")
          }), snaps[107] = out107, remoteIn[106] = 7;
          let out108 = runSnippet(code, {
            dirtyFrame: 106,
            nowFrame: 108,
            loadState: (f) => snaps[f],
            saveState: (f, s) => {
              snaps[f] = s;
            },
            step,
            localIn,
            remoteIn
          }), passBackToBack = out108 === 520;
          return cases.push({
            pass: passBackToBack,
            label: "Back-to-Back Rollback (packet f=106 arrives at now=108) -> " + (passBackToBack ? "PASS (state=520 ✓)" : "DESYNC (got " + String(out108) + " from stale snapshot!)")
          }), cases;
        }
      }
    },
    {
      id: "ch-5",
      num: 5,
      shortTab: "5 · Hitstop, Startup & Audio",
      title: "Hiding the Seam: Startup Wind-Up Frames, Hitstop Freeze & Played-Sound Ledgers",
      promise: "How 6 startup wind-up frames + 3 hitstop freeze frames make 4-frame rollbacks invisible to human eyes—without double-firing sound effects.",
      prose: [
        'Every engineer who hears about rollback asks the exact same question: "If my rival pressed Punch 4 frames ago and my screen suddenly jumps directly to Frame 4 of their punch, why doesn’t the game look jittery and teleporty?"',
        "Fighting-game animation design and netcode work hand-in-hand through two visual buffers: (1) Startup Frames—every attack winds back the shoulder for 5 to 7 frames before the hitbox turns active, so skipping frames 1..3 of a wind-up barely shifts the torso at all; and (2) Hitstop—on impact or block, both fighters freeze in dramatic contact pose for 3 to 4 frames. A 3-frame rollback during hitstop produces ZERO pixels of positional snap!",
        'One thing cannot be rewound: your speakers. Once a sound buffer plays a punch "whoosh" on Frame 104, rewinding to Frame 103 and re-crossing Frame 104 will fire the sound a second time (a loud metallic buzz!) unless audio lives in an append-only Sound Ledger outside the physics snapshot.'
      ],
      callout: 'Perceptual Seam Formula: Visible snap only appears when `rollbackFrames > (startupFrames + hitstopFrames)`—and an external `Set` of `"frame:sfx"` IDs keeps replayed frames silent.',
      drawDiagram(svg, rbFrames) {
        let snap = Math.max(0, rbFrames - 7);
        svg.setAttribute("viewBox", "0 0 560 138"), svg.append(sv("text", { x: 14, y: 20, class: "pk-label" }, "Move Timeline vs. " + rbFrames + "-Frame Rollback (4 Startup Wind-Up + 3 Hitstop Freeze = 7f Cushion)"));
        for (let f = 0; f < 10; f++) {
          let cx = 14 + f * 53, phase = f < 4 ? "Startup" : f < 7 ? "Hitstop" : "Knockbk", cls = f < 4 ? "pk-rival" : f < 7 ? "pk-rewound" : "pk-mine";
          svg.append(sv("rect", { x: cx, y: 34, width: 49, height: 48, rx: 5, class: "pk-cell " + cls })), svg.append(sv("text", { x: cx + 24.5, y: 51, class: "pk-axis", "text-anchor": "middle" }, "f+" + f)), svg.append(sv("text", { x: cx + 24.5, y: 71, class: "pk-cell-text", "text-anchor": "middle" }, phase));
        }
        let brW = Math.min(10, rbFrames) * 53 - 4;
        return rbFrames > 0 && (svg.append(sv("line", { x1: 14, y1: 96, x2: 14 + brW, y2: 96, class: "pk-now" })), svg.append(sv(
          "text",
          { x: 14, y: 114, class: snap === 0 ? "pk-note pk-good-text" : "pk-note pk-bad-text" },
          snap === 0 ? "Rollback (" + rbFrames + "f) fits completely inside Startup + Hitstop (7f) -> 0 knockback teleport!" : "Rollback (" + rbFrames + "f) exceeds 7f cushion -> " + snap + " frame(s) of visible knockback snap!"
        ))), svg.append(sv("text", { x: 14, y: 131, class: "pk-note" }, 'Audio Ledger: event "104:hit_spark" recorded once -> skipped on rollback pass #2.')), "With 4 startup frames + 3 hitstop frames, a " + rbFrames + "-frame rollback leaves " + snap + " visible knockback-snap frame" + (snap === 1 ? "" : "s") + ".";
      },
      control: { label: "Test Rollback Depth", min: 1, max: 9, step: 1, value: 4, unit: "frames" },
      workbench: {
        title: "Chapter 5 Workbench · Seam Mask Calculator & Played-Sound Ledger",
        goal: "Fix `resolveSeamAndAudio`: (1) subtract `(startupFrames + hitstopFrames)` from `rollbackFrames` (clamped at `0` with `Math.max`) to compute `visibleSnap`, and (2) set `playSound = !soundLedger.has(eventId)` before adding `eventId` to the ledger.",
        sigStart: "function resolveSeamAndAudio(rollbackFrames, startupFrames, hitstopFrames, soundLedger, eventId) {",
        sigEnd: "}",
        starter: [
          "// Bug 1: ignores startupFrames + hitstopFrames visual cushion!",
          "// Bug 2: plays sound again on every rollback re-simulation pass!",
          "const visibleSnap = rollbackFrames;",
          "const playSound = true;",
          "soundLedger.add(eventId);",
          "return { visibleSnap: visibleSnap, playSound: playSound };"
        ].join(`
`),
        solution: [
          "const cushion = startupFrames + hitstopFrames;",
          "const visibleSnap = Math.max(0, rollbackFrames - cushion);",
          "const playSound = !soundLedger.has(eventId);",
          "soundLedger.add(eventId);",
          "return { visibleSnap: visibleSnap, playSound: playSound };"
        ].join(`
`),
        hint: "Compute const visibleSnap = Math.max(0, rollbackFrames - (startupFrames + hitstopFrames)); and const playSound = !soundLedger.has(eventId); before soundLedger.add(eventId);",
        customVerify(code) {
          let ledger = /* @__PURE__ */ new Set(), r1 = runSnippet(code, { rollbackFrames: 4, startupFrames: 5, hitstopFrames: 3, soundLedger: ledger, eventId: "104:punch" }), pass1 = r1 && r1.visibleSnap === 0 && r1.playSound === !0, r2 = runSnippet(code, { rollbackFrames: 4, startupFrames: 5, hitstopFrames: 3, soundLedger: ledger, eventId: "104:punch" }), pass2 = r2 && r2.visibleSnap === 0 && r2.playSound === !1, r3 = runSnippet(code, { rollbackFrames: 8, startupFrames: 4, hitstopFrames: 2, soundLedger: ledger, eventId: "112:heavy" }), pass3 = r3 && r3.visibleSnap === 2 && r3.playSound === !0;
          return [
            { pass: !!pass1, label: "First Pass (4f rollback, 5f startup + 3f hitstop) -> visibleSnap=0, playSound=true: " + (pass1 ? "PASS" : "FAILED") },
            { pass: !!pass2, label: 'Rollback Re-Sim Pass #2 on "104:punch" -> duplicate audio suppressed (playSound=false): ' + (pass2 ? "PASS" : "FAILED (double-played sound!)") },
            { pass: !!pass3, label: "Lag Spike (8f rollback vs 6f cushion) -> reports visibleSnap=2 frames: " + (pass3 ? "PASS" : "FAILED (got " + (r3 && r3.visibleSnap) + ")") }
          ];
        }
      }
    }
  ];
  function loadCompletedSet() {
    try {
      let raw = window.localStorage.getItem("fp_chapters_done_v2");
      if (!raw) return /* @__PURE__ */ new Set();
      let arr = JSON.parse(raw);
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return /* @__PURE__ */ new Set();
    }
  }
  function saveCompletedSet(doneSet) {
    try {
      window.localStorage.setItem("fp_chapters_done_v2", JSON.stringify([...doneSet]));
    } catch {
    }
  }
  function mount(section) {
    let nav = section.querySelector("#poke-rungs"), stage = section.querySelector("#poke-stage");
    if (!nav || !stage) return;
    clearNode(nav), clearNode(stage);
    let oldIntro = section.querySelector(".pk-intro");
    oldIntro && oldIntro.remove();
    let doneSet = loadCompletedSet(), navPills = /* @__PURE__ */ new Map(), chapterBadges = /* @__PURE__ */ new Map();
    function syncProgressBadges() {
      for (let ch of CHAPTERS) {
        let isDone = doneSet.has(ch.id), pill = navPills.get(ch.id);
        pill && (pill.classList.toggle("is-done", isDone), pill.textContent = (isDone ? "✓ " : "") + ch.shortTab);
        let badge = chapterBadges.get(ch.id);
        badge && (badge.classList.toggle("is-done", isDone), badge.textContent = isDone ? "Verified ✓" : "Interactive Lab");
        let tocBadge = document.querySelector('[data-fp-toc-badge="' + ch.id + '"]');
        tocBadge && (tocBadge.classList.toggle("is-done", isDone), tocBadge.textContent = isDone ? "Completed ✓" : "Chapter " + ch.num);
      }
    }
    let arenaHost = el("div");
    section.insertBefore(arenaHost, nav), mountLiveArena(arenaHost);
    for (let ch of CHAPTERS) {
      let link = el("a", { href: "#" + ch.id, class: "pk-step" }, ch.shortTab);
      navPills.set(ch.id, link), nav.append(link);
    }
    let stack = el("div", { class: "fp-chapters-stack" });
    for (let ch of CHAPTERS) {
      let executeWorkbench = function() {
        clearNode(resultsBox);
        let caseResults = [], runtimeErr = null;
        try {
          if (typeof wb.customVerify == "function")
            caseResults = wb.customVerify(editor.value);
          else
            for (let tc of wb.tests) {
              let actual = runSnippet(editor.value, tc.env), pass = actual === tc.expect;
              caseResults.push({
                pass,
                label: tc.name + " -> expected " + JSON.stringify(tc.expect) + ", got " + JSON.stringify(actual)
              });
            }
        } catch (err) {
          runtimeErr = err && err.message ? err.message : String(err);
        }
        if (runtimeErr) {
          resultsBox.append(el("div", { class: "fp-wb-verdict is-fail" }, "Syntax / Runtime Error: " + runtimeErr));
          return;
        }
        let passedCount = caseResults.filter((c) => c.pass).length, allPass = passedCount === caseResults.length && caseResults.length > 0;
        resultsBox.append(
          el(
            "div",
            { class: "fp-wb-verdict " + (allPass ? "is-pass" : "is-fail") },
            allPass ? "All " + caseResults.length + "/" + caseResults.length + " Netcode Invariants Verified ✓ — Chapter " + ch.num + " Complete!" : passedCount + "/" + caseResults.length + " checks passed — inspect the failing trace below and edit the function."
          )
        );
        let ul = el("ul", { class: "fp-wb-cases" });
        for (let cr of caseResults)
          ul.append(el("li", { class: "fp-wb-case " + (cr.pass ? "is-pass" : "is-fail") }, (cr.pass ? "✓ " : "✗ ") + cr.label));
        resultsBox.append(ul), allPass && (doneSet.add(ch.id), saveCompletedSet(doneSet), syncProgressBadges());
      }, art = el("article", { class: "fp-chapter", id: ch.id, "aria-labelledby": ch.id + "-title" }), head = el("header", { class: "fp-chapter-head" }), badge = el("span", { class: "fp-chapter-badge" }, "Interactive Lab");
      chapterBadges.set(ch.id, badge), head.append(
        el("p", { class: "fp-chapter-eyebrow" }, "Chapter " + ch.num + " of " + CHAPTERS.length),
        badge,
        el("h2", { id: ch.id + "-title" }, ch.title)
      ), art.append(head);
      let proseDiv = el("div", { class: "fp-prose" });
      for (let para of ch.prose) proseDiv.append(richEl("p", {}, para));
      art.append(proseDiv), art.append(richEl("div", { class: "fp-callout" }, ch.callout));
      let figBox = el("div", { class: "fp-fig-box" }), ctrls = el("div", { class: "fp-fig-controls" }), sliderId = ch.id + "-slider", lbl = el("label", { for: sliderId }, ch.control.label + ":"), slider = el("input", {
        id: sliderId,
        type: "range",
        min: String(ch.control.min),
        max: String(ch.control.max),
        step: String(ch.control.step),
        value: String(ch.control.value)
      }), valSpan = el("span", { class: "fp-ping-readout" });
      ctrls.append(lbl, slider, valSpan);
      let svg = sv("svg", { class: "pk-visual", role: "img", "aria-label": ch.title + " diagram" }), readout = el("p", { class: "fp-fig-readout" }), redrawFig = () => {
        let v = Number(slider.value);
        valSpan.textContent = v + (ch.control.unit ? " " + ch.control.unit : ""), clearNode(svg), readout.textContent = ch.drawDiagram(svg, v);
      };
      slider.addEventListener("input", redrawFig), redrawFig(), figBox.append(ctrls, svg, readout), art.append(figBox);
      let wb = ch.workbench, wbBox = el("div", { class: "fp-workbench" }), wbHead = el("div", { class: "fp-wb-head" });
      wbHead.append(
        el("span", { class: "fp-wb-title" }, wb.title),
        el("span", { class: "fp-screen-hash" }, "Runnable JS · Browser Sandbox")
      );
      let wbGoal = richEl("p", { class: "fp-wb-goal" }, wb.goal), sigStart = el("p", { class: "fp-wb-sig" }, wb.sigStart), editor = el("textarea", {
        class: "fp-wb-editor",
        spellcheck: "false",
        "aria-label": wb.title + " JavaScript editor"
      });
      editor.value = wb.starter;
      let sigEnd = el("p", { class: "fp-wb-sig-end" }, wb.sigEnd), actions = el("div", { class: "fp-wb-actions" }), btnRun = el("button", { type: "button", class: "fp-wb-run" }, "▶ Run & Verify"), btnHint = el("button", { type: "button", class: "fp-wb-sec" }, "Show Hint"), btnFix = el("button", { type: "button", class: "fp-wb-sec" }, "Load Reference Fix"), btnResetWb = el("button", { type: "button", class: "fp-wb-sec" }, "Reset Buggy Starter");
      actions.append(btnRun, btnHint, btnFix, btnResetWb);
      let hintBox = el("p", { class: "fp-wb-hint", hidden: "" }, wb.hint), resultsBox = el("div", { class: "fp-wb-results" });
      btnRun.addEventListener("click", executeWorkbench), btnHint.addEventListener("click", () => {
        hintBox.hasAttribute("hidden") ? (hintBox.removeAttribute("hidden"), btnHint.textContent = "Hide Hint") : (hintBox.setAttribute("hidden", ""), btnHint.textContent = "Show Hint");
      }), btnFix.addEventListener("click", () => {
        editor.value = wb.solution, executeWorkbench();
      }), btnResetWb.addEventListener("click", () => {
        editor.value = wb.starter, clearNode(resultsBox);
      }), wbBox.append(wbHead, wbGoal, sigStart, editor, sigEnd, actions, hintBox, resultsBox), art.append(wbBox), stack.append(art);
    }
    stage.append(stack), syncProgressBadges();
    function openDetailsForTarget(hashStr) {
      if (!hashStr || hashStr.length < 2 || !hashStr.startsWith("#")) return;
      let id = decodeURIComponent(hashStr.slice(1)), target = document.getElementById(id);
      if (!target) return;
      let cur = target, opened = !1;
      for (; cur && cur !== document.body; )
        cur.tagName && cur.tagName.toLowerCase() === "details" && !cur.open && (cur.open = !0, opened = !0), cur = cur.parentElement;
      opened && requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
    document.addEventListener("click", (e) => {
      let link = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      link && openDetailsForTarget(link.getAttribute("href"));
    }), window.addEventListener("hashchange", () => openDetailsForTarget(window.location.hash)), window.location.hash && openDetailsForTarget(window.location.hash);
  }
  if (typeof document < "u") {
    let host = document.getElementById("poke");
    host && mount(host);
  }
})();
