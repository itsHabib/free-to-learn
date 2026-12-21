// Lights and camera travel together so "right" stays on the viewer's right.
const Desk = (() => {
  const get = (id) => document.getElementById(id);
  const replies = typeof proposals !== "undefined";
  const lamps = replies ? proposals : { mine: safeFillPower };
  const mask = paradeMask();
  const art = get("mask"),
    panel = get("face"),
    main = get("main"),
    angle = get("angle");
  const defaults = replies ? "a" : "mine";
  let active = defaults;
  let still = null,
    guest = null;
  const guestButton = document.createElement("button");
  guestButton.type = "button";
  guestButton.textContent = "Saved";
  guestButton.dataset.light = "saved";
  guestButton.hidden = true;
  document.querySelector(".modes").append(guestButton);
  const stage = Stage.mount(art, mask, refresh);
  const visible = () =>
    art.style.visibility === "hidden" ? art.nextElementSibling : art;
  const at = (key, power) =>
    key === "off" ? 0 : key === "saved" ? guest : lamps[key](power);
  const round = (v) => Math.round(v * 100) / 100;
  function valid(v) {
    return Number.isFinite(v) && v >= 0 && v <= 100;
  }
  function setup(main, fill, angle) {
    const turn = Stage.turn([0, -angle]);
    return {
      eye: turn([0, 0, 8]),
      target: [0, 0, 0],
      fov: 27,
      key: turn([-1, 0.57, 0.36]),
      bounce: turn([1, 0.13, 0.62]),
      power: main * 0.014,
      fill: fill * 0.014,
    };
  }
  function cameraPoint(point, params) {
    const cam = Stage.camera(params);
    const delta = point.map((n, i) => n - cam.eye[i]);
    const k = (-0.5 * cam.lens) / Stage.dot(delta, cam.back);
    return [
      0.5 + k * Stage.dot(delta, cam.right),
      0.5 - k * Stage.dot(delta, cam.up),
    ];
  }
  // Inspect a patch of the actual picture. Never read a learner’s files.
  function imageMark(name, params) {
    const [x, y] = cameraPoint(mask.marks[name], params);
    const frame = visible(),
      w = frame.width;
    const spot = document.createElement("canvas");
    spot.width = spot.height = 7;
    const ctx = spot.getContext("2d");
    ctx.drawImage(
      frame,
      Math.round(x * w) - 3,
      Math.round(y * w) - 3,
      7,
      7,
      0,
      0,
      7,
      7,
    );
    const rgba = ctx.getImageData(0, 0, 7, 7).data;
    const rgb = [0, 1, 2].map((ch) => {
      let sum = 0;
      for (let i = ch; i < rgba.length; i += 4) sum += rgba[i];
      return Math.round(sum / 49);
    });
    return { x, y, rgb };
  }
  function lead(power, fill) {
    const text = round(power * 0.4);
    if (active === "saved")
      return (
        "Saved view. The fill stays at " +
        fill +
        " for this shot. Choose a rule to start testing again."
      );
    if (active === "off")
      return "The right lamp is off. Turn left three times. Can the main lamp catch the star on its own?";
    if (replies) {
      if (power === 80)
        return "At 80, both ideas give 32. Dim to 40, then switch between A and B.";
      if (power === 40 && fill === 0)
        return "A turned off the fill lamp. Look below the right eye. Try B at the same angle.";
      if (active === "b")
        return `B gives ${text} at ${power}. That’s 40%. Try A without moving the mask.`;
      return `A gives ${round(fill)}. At 40% of ${power} the fill should read ${text}. Try B at the same setting.`;
    }
    if (!valid(fill))
      return (
        "At " +
        power +
        ", fill.js needs a number from 0 to 100. We turned the fill off. Check the return line. Use main and * for multiplication, without a % sign."
      );
    if (power === 80 && fill === 32)
      return "32 fits this shot. Try the same rule at 40 and 60. Check the star both times.";
    if (Math.abs(fill - power * 0.4) < 1e-7)
      return "That’s 40%. Turn the fill off and back on. Does the star stand out?";
    return `The fill should read ${text} at ${power}. Check the return line in fill.js.`;
  }
  function refresh() {
    const power = +main.value,
      degrees = +angle.value;
    const raw = at(active, power),
      fill = valid(raw) ? round(raw) : 0;
    const params = setup(power, fill, degrees);
    stage(params);
    get("power").value = power;
    get("fill").value = valid(raw) ? fill : "?";
    get("copy").disabled = get("download").disabled = !valid(raw);
    get("status").textContent = lead(power, raw);
    get("degrees").value = degrees + "°";
    get("front").setAttribute(
      "aria-label",
      "Face forward. Angle now " + degrees + " degrees",
    );
    for (const button of document.querySelectorAll("[data-light]"))
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.light === active),
      );
    for (const slider of [main, angle])
      slider.style.setProperty(
        "--progress",
        (100 * (slider.value - slider.min)) / (slider.max - slider.min) + "%",
      );
    get("printPose").textContent = valid(raw)
      ? `Main ${power} · Fill ${fill} · ${degrees}°`
      : "Preview with fill off. Repair fill.js to print.";

    get("face").setAttribute(
      "aria-label",
      `Ivory fox mask with red paint, two tassels and a star below the right eye. Angle ${degrees} degrees. Left lamp ${power}, right lamp ${fill}.`,
    );
    const side = degrees === 0 ? "C" : degrees < 0 ? "L" : "R";
    get("code").textContent = valid(raw)
      ? `FIG1-${power}-${fill}-${side}${Math.abs(degrees)}`
      : "Check fill.js first";
    get("saved").textContent = "";
    if (still) still();
  }
  function set(power, mode, degrees) {
    if (mode !== "off" && mode !== "saved" && !Object.hasOwn(lamps, mode))
      throw Error("Unknown lamp");
    guestButton.hidden = mode !== "saved";
    main.value = power;
    angle.value = degrees;
    active = mode;
    refresh();
  }
  for (const key of document.querySelectorAll("[data-main]"))
    key.onclick = () => set(key.dataset.main, active, angle.value);
  for (const key of document.querySelectorAll("[data-light]"))
    key.onclick = () => set(main.value, key.dataset.light, angle.value);
  get("reset").onclick = () => set(80, defaults, 0);
  get("front").onclick = () => set(main.value, active, 0);
  get("west").onclick = () => set(main.value, active, +angle.value - 10);
  get("east").onclick = () => set(main.value, active, +angle.value + 10);
  main.oninput = angle.oninput = refresh;
  let start = null,
    frame = 0;
  panel.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    panel.setPointerCapture(e.pointerId);
    start = { x: e.clientX, degrees: +angle.value };
  };
  panel.onpointermove = (e) => {
    if (!start || !panel.hasPointerCapture(e.pointerId)) return;
    angle.value = Math.round(
      start.degrees + ((e.clientX - start.x) * 100) / panel.clientWidth,
    );
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(refresh);
  };
  panel.onlostpointercapture = () => {
    start = null;
  };
  function backdrop() {
    const canvas = get("sky"),
      g = canvas.getContext("2d");
    const b = panel.getBoundingClientRect(),
      s = canvas.getBoundingClientRect();
    const k = Math.min(
      devicePixelRatio || 1,
      2,
      2800 / s.width,
      2400 / s.height,
    );
    canvas.width = s.width * k;
    canvas.height = s.height * k;
    g.scale(k, k);
    nightTown(
      g,
      s.width,
      s.height,
      b.left - s.left + b.width / 2,
      b.top - s.top + b.height / 2,
      b.width,
    );
  }
  new ResizeObserver(backdrop).observe(get("poster"));
  document.fonts.ready.then(backdrop);
  backdrop();
  set(80, defaults, 0);
  function openCode(input) {
    const result =
      /^FIG1-([0-9]{2,3})-([0-9]{1,3}(?:\.[0-9]{1,2})?)-([CLR])([0-9]{1,2})$/.exec(
        input.trim().toUpperCase(),
      );
    if (!result) return false;
    const power = +result[1],
      fill = +result[2],
      degrees = +result[4];
    if (
      power < 40 ||
      power > 100 ||
      power % 5 ||
      fill > 100 ||
      degrees > 30 ||
      (result[3] === "C") !== (degrees === 0)
    )
      return false;
    guest = fill;
    const mode = ["off", ...Object.keys(lamps)].find(
      (k) => round(at(k, power)) === guest,
    );
    set(power, mode || "saved", result[3] === "L" ? -degrees : degrees);
    return true;
  }
  return {
    at,
    setup,
    set,
    visible,
    imageMark,
    stage,
    refresh,
    openCode,
    onLight(fn) {
      still = fn;
    },
  };
})();
