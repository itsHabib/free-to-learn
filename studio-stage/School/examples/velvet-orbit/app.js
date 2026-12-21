(() => {
  const get = (id) => document.getElementById(id);
  const canvas = document.querySelector("canvas");
  const paint = Stage.mount(canvas, velvet(), update);
  let fixed = false;

  function update() {
    const degrees = +get("aim").value,
      x = +get("space").value;
    const { eye, target, fov } = Orbit.view(degrees, x, fixed);
    // Keep the mesh at its local origin. Express the camera in that frame.
    const offset = [-x, 0, 0];
    const view = {
      eye: Stage.add(eye, offset),
      target: Stage.add(target, offset),
      fov,
    };
    const turn = Stage.turn([0, degrees]);
    paint({
      ...view,
      key: turn([-0.84, 0.89, 0.69]),
      bounce: turn([1, 0.03, 0.81]),
      power: 1.13,
      fill: 0.53,
    });

    // Project the axle through the same lens that drew the shot.
    const camera = Stage.camera(view);
    const w = Stage.dot(camera.back, view.eye);
    const horiz =
      (-Stage.dot(camera.right, view.eye) * camera.lens * canvas.height) /
      (w * 2 * canvas.width);
    const miss = Math.round(Math.abs(horiz) * 1000) / 10;
    const scene = document.querySelector(".photo");
    scene.style.setProperty("--axle", 50 + horiz * 100 + "%");
    scene.style.setProperty("--scale", String(8.3 / w));
    get("angle").value = degrees + "°";
    get("at").value = x === 0 ? "Room center" : "+" + x;
    get("distance").value = Math.hypot(...view.eye).toFixed(2) + " units";
    get("error").value = miss.toFixed(1) + "%";
    get("fix").setAttribute("aria-pressed", String(fixed));
    get("broken").setAttribute("aria-pressed", String(!fixed));
    get("result").textContent = fixed
      ? "The camera circles the axle. Turn it halfway around, then move the box. Watch the white dot stay under the gold mark."
      : x === 0
        ? "The two centers coincide. Move the box away from zero and turn the camera."
        : degrees === 0
          ? "Both views line up at the start. Try 90°, then a half turn to 180°."
          : "The white dot marks the axle. Try 180°. Then choose Box axle and watch the gap close.";
  }
  function reset() {
    get("space").value = Orbit.startX;
    get("aim").value = 75;
    fixed = false;
    update();
  }
  get("broken").onclick = () => {
    fixed = false;
    update();
  };
  get("fix").onclick = () => {
    fixed = true;
    update();
  };
  get("space").oninput = get("aim").oninput = update;
  get("reset").onclick = reset;
  reset();
})();
