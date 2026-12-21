// One world unit is the radius of the planet. Looking from +z at the
// origin, +x is right and +y is up. Use radians here and degrees in the UI.
globalThis.Optics = (() => {
  const turn = 2 * Math.PI;
  const period = 24;
  const radius = 2.16;
  const tilt = (14 * Math.PI) / 180;

  // A circular orbit. At 0 s the moon is behind the planet for yaw = 0.
  function moon(seconds) {
    const phase = (seconds * turn) / period;
    return { x: radius * Math.sin(phase), y: 0, z: -radius * Math.cos(phase) };
  }

  // Orthographic camera. This rotation preserves the length of every vector.
  // Keep z. Two points with the same x and y can have different depths.
  function camera(point, yaw, elevation = tilt) {
    const { x, y, z } = point;
    const a = x * Math.sin(yaw) + z * Math.cos(yaw);
    return {
      x: x * Math.cos(yaw) - z * Math.sin(yaw),
      y: y * Math.cos(elevation) - a * Math.sin(elevation),
      z: y * Math.sin(elevation) + a * Math.cos(elevation),
    };
  }

  // On x² + y² + z² = 1, the positive root is the near side. If the ray
  // misses the sphere there is nothing here to cover the marker.
  function cover(point) {
    const d = 1 - point.x ** 2 - point.y ** 2;
    if (d < 0) return { front: null, hidden: false };
    const front = Math.sqrt(d);
    return { front, hidden: point.z < front };
  }

  // The label lives in the overlay, which exactly covers the drawing.
  // The browser has already converted the rectangle to display pixels.
  function layout(width, height) {
    const scale = Math.min(width / 5.4, height / 2.78);
    return { x: width / 2, y: height / 2, scale };
  }
  function project(point, rect) {
    return {
      x: rect.x + point.x * rect.scale,
      y: rect.y - point.y * rect.scale,
    };
  }
  function observe(seconds, yaw, rect) {
    const world = moon(seconds);
    const point = camera(world, yaw);
    return { world, point, pixel: project(point, rect), ...cover(point) };
  }
  return { moon, camera, cover, layout, project, observe, period, turn, tilt, radius };
})();
