(() => {
  const get = (id) => document.getElementById(id);
  let fixed = false;
  const paint = Stage.mount(document.querySelector("canvas"), pip(0), update);
  function update() {
    const angle = +get("aim").value;
    const { power, fill } = Portrait.lights(+get("key").value, fixed);
    const n = Math.round(fill * 100) / 100;
    get("angle").value = angle + "°";
    get("power").value = String(power);
    get("fill").value = String(n);
    get("fix").setAttribute("aria-pressed", String(fixed));
    get("broken").setAttribute("aria-pressed", String(!fixed));
    const turn = Stage.turn([0, -angle]);
    // Move the camera and both lamps together around the stationary mesh.
    paint({
      eye: turn([0, 1.48, 7.9]),
      target: [0, -0.068, 0],
      fov: 30.5,
      key: turn([-1, 0.69, 0.24]),
      bounce: turn([0.97, 0.15, 0.61]),
      power: (power / 100) * 1.2,
      fill: (fill / 100) * 1.2,
    });
    document.querySelector(".glow").style.opacity = String(fixed ? 0.93 : 0.21);
    get("result").textContent = fixed
      ? "The fill is " +
        Math.round(Portrait.ratio * 100) +
        "% of the main lamp. Compare the gold ring at −22° with Main only."
      : "Choose Add fill to light the far side. Will the brightest part of the helmet stay bright?";
  }
  get("broken").onclick = () => {
    fixed = false;
    update();
  };
  get("fix").onclick = () => {
    fixed = true;
    update();
  };
  get("aim").oninput = get("key").oninput = update;
  get("reset").onclick = () => {
    get("aim").value = -22;
    get("key").value = 100;
    fixed = false;
    update();
  };
  update();
})();
