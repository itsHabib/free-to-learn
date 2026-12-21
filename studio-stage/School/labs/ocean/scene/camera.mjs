import * as T from './vendor/three.module.js';

export const home = Object.freeze({ yaw: -0.43, elevation: 0.23, zoom: 1, view: 'perspective' });

export function frameCamera(width, height, { yaw, elevation, zoom, view }, { span, focusY, jump }) {
  const aspect = width / height;
  const metres =
    (jump ? Math.max(span, aspect * 3.25) : span || Math.max(2.84, aspect * 1.57)) / zoom;
  if (view !== 'perspective') {
    const half = metres / 2;
    const camera = new T.OrthographicCamera(-half, half, half / aspect, -half / aspect, 0.01, 300);
    if (view === 'top') {
      camera.up.set(0, 0, -1);
      camera.position.set(0, 3, 0);
      camera.lookAt(0, 0, 0);
    } else {
      camera.position.set(0, focusY, 3);
      camera.lookAt(0, focusY, 0);
    }
    camera.updateMatrixWorld();
    return camera;
  }
  const distance = jump ? 4.2 : 2.02;
  const fov = (2 * Math.atan(metres / (2 * distance * aspect)) * 180) / Math.PI;
  const camera = new T.PerspectiveCamera(fov, aspect, 0.03, 300);
  const r = distance * Math.cos(elevation);
  camera.position.set(
    r * Math.sin(yaw),
    focusY + distance * Math.sin(elevation),
    r * Math.cos(yaw)
  );
  camera.lookAt(0, focusY, 0);
  // Shift the optical axis partway toward the near end of the board.
  camera.translateX(0.2 * Math.sin(yaw * 2));
  camera.updateMatrixWorld();
  return camera;
}

export function bindControls(canvas, { orbit, zoom, reset }) {
  const contacts = new Map();
  const input = new AbortController();
  const savedTouchAction = canvas.style.touchAction;
  const savedTabIndex = canvas.getAttribute('tabindex');
  if (savedTabIndex === null) canvas.tabIndex = 0;
  canvas.style.touchAction = 'none';
  const listen = (name, listener) =>
    canvas.addEventListener(name, listener, { signal: input.signal, passive: false });
  function pinch() {
    const [a, b] = contacts.values();
    return Math.max(8, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY));
  }
  listen('pointerdown', (e) => {
    if (e.button !== 0 || contacts.size >= 2) return;
    contacts.set(e.pointerId, e);
    canvas.setPointerCapture(e.pointerId);
  });
  listen('pointermove', (e) => {
    const last = contacts.get(e.pointerId);
    if (!last) return;
    const before = contacts.size === 2 ? pinch() : null;
    contacts.set(e.pointerId, e);
    if (before) zoom(pinch() / before);
    else orbit((last.clientX - e.clientX) * 0.006, (e.clientY - last.clientY) * 0.004);
  });
  const release = (e) => contacts.delete(e.pointerId);
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(event, release);
  listen('wheel', (e) => {
    if (document.activeElement !== canvas || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    zoom(Math.exp(-T.MathUtils.clamp(e.deltaY, -100, 100) * 0.002));
  });
  listen('keydown', (e) => {
    if (
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      (e.shiftKey && ['ArrowLeft', 'ArrowRight'].includes(e.key))
    )
      return;
    switch (e.key) {
      case 'ArrowLeft':
        orbit(-0.1, 0);
        break;
      case 'ArrowRight':
        orbit(0.1, 0);
        break;
      case 'ArrowUp':
        orbit(0, 0.08);
        break;
      case 'ArrowDown':
        orbit(0, -0.08);
        break;
      case '+':
      case '=':
        zoom(1.1);
        break;
      case '-':
        zoom(1 / 1.1);
        break;
      case 'Home':
        reset();
        break;
      default:
        return;
    }
    e.preventDefault();
    e.stopPropagation();
  });
  return () => {
    input.abort();
    contacts.clear();
    canvas.style.touchAction = savedTouchAction;
    if (savedTabIndex === null) canvas.removeAttribute('tabindex');
  };
}
