// The room's center is x=0. The carousel sits beside it. World y is up.
const Orbit = (() => {
  const startX = 1;
  const distance = 8.3;

  // Start facing the axle. Turn both the camera and its aim around a pivot.
  // A point on the pivot stays where it was.
  function view(degrees, boxX, repaired) {
    const angle = degrees * Math.PI / 180;
    const c = Math.cos(angle), s = Math.sin(angle);
    const pivotX = repaired ? boxX : 0;
    function turn(x, y, z) {
      const offset = x - pivotX;
      return [pivotX + c * offset + s * z, y, c * z - s * offset];
    }
    return {
      eye: turn(boxX, 0.7, distance),
      target: turn(boxX, 0, 0),
      fov: 32,
    };
  }

  return { view, startX };
})();
