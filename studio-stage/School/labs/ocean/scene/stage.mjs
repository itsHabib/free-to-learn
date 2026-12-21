import * as T from './vendor/three.module.js';
import { createBoard } from './board.mjs';
import { sunDirection } from './waves.mjs';
import { createSky, waterTexture } from './sea-light.mjs';
import { createCove } from './islands.mjs';
import { createWater, createSection } from './water.mjs';
import { createRun } from './run.mjs';
import { previousOutline } from './ghost.mjs';

function reflected(camera, waterY) {
  const mirror = camera.clone();
  const target = camera.getWorldDirection(new T.Vector3()).add(camera.position);
  target.y = 2 * waterY - target.y;
  mirror.position.y = 2 * waterY - camera.position.y;
  mirror.up.set(0, -1, 0);
  mirror.lookAt(target);
  mirror.updateMatrixWorld();
  return mirror;
}

export function createStage(canvas, context) {
  const scene = new T.Scene();
  const key = new T.DirectionalLight(0xffddba, 1.8);
  const fill = new T.HemisphereLight(0xfffcf3, 0x8fd5da, 1.75);
  const bounce = new T.DirectionalLight(0xdef5fb, 1.1);
  bounce.position.set(-2, 3, 1);
  scene.add(key, fill, bounce);
  const board = createBoard();
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: false });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.NeutralToneMapping;

  const reflection = new T.WebGLRenderTarget(1, 1);
  reflection.texture.colorSpace = T.SRGBColorSpace;
  const uniforms = {
    lightDir: { value: new T.Vector3() },
    field: { value: waterTexture() },
    elapsed: { value: 0 },
    swell: { value: new T.Vector4() },
    phase: { value: new T.Vector2() },
    wind: { value: 0.4 },
    wire: { value: false },
    relief: { value: false },
    top: { value: false },
    boardHeight: { value: 0 },
    boardPitch: { value: 0 },
    hasBoard: { value: true },
    mirror: { value: new T.Matrix4() },
    reflection: { value: reflection.texture },
  };
  const sky = createSky(uniforms);
  const water = createWater(uniforms);
  const cove = createCove(uniforms);
  const section = createSection(uniforms);
  const ghost = previousOutline(board);
  const course = createRun();
  scene.add(course.local, board, sky, water, cove, section, ghost.layer);

  function resize(width, height, scale) {
    renderer.setDrawingBufferSize(width, height, scale);
    reflection.setSize(Math.ceil(canvas.width * 0.55), Math.ceil(canvas.height * 0.55));
    ghost.resize(canvas.width, canvas.height, scale);
  }

  function render({ camera, view, sample, waterY, boardY, previousY }) {
    board.position.set(0, boardY, 0);
    board.rotation.z = sample.pitch;
    course.update(sample, boardY);
    board.visible = !sample.hideBoard;
    const light = uniforms.lightDir.value;
    light.fromArray(sunDirection(sample.sun));
    key.position.copy(light);
    key.intensity = 1.85 + 0.7 * light.y;
    uniforms.swell.value.set(
      sample.wave,
      (Math.PI * 2) / sample.wavelength,
      sample.time * sample.speed,
      sample.cross
    );
    uniforms.phase.value.set(sample.phase, sample.phase2);
    uniforms.elapsed.value = sample.time;
    uniforms.wind.value = sample.wind;
    uniforms.boardHeight.value = boardY;
    uniforms.boardPitch.value = sample.pitch;
    uniforms.hasBoard.value = board.visible;
    uniforms.top.value = view === 'top';
    uniforms.wire.value = Boolean(sample.wire);
    uniforms.relief.value = Boolean(sample.relief);

    cove.visible = view === 'perspective';
    section.visible = view === 'side';
    if (cove.visible) {
      const mirrored = reflected(camera, waterY);
      uniforms.mirror.value.multiplyMatrices(
        mirrored.projectionMatrix,
        mirrored.matrixWorldInverse
      );
      water.visible = sky.visible = ghost.layer.visible = false;
      renderer.setRenderTarget(reflection);
      renderer.setClearColor(0, 0);
      renderer.render(scene, mirrored);
      renderer.setRenderTarget(null);
    }
    ghost.layer.visible = Boolean(sample.ghost && board.visible);
    if (ghost.layer.visible)
      ghost.update(renderer, camera, previousY, sample.previousPitch ?? sample.pitch);
    water.visible = !section.visible;
    sky.visible = cove.visible;
    renderer.setClearColor(view === 'top' ? 0x043749 : 0xe7f1ef, 1);
    renderer.render(scene, camera);
  }

  let meter;
  function measureBoard(camera, rect) {
    meter ??= createBoardMeter();
    return meter.read(renderer, camera, board, rect);
  }

  function destroy() {
    meter?.dispose();
    const owned = new Set([uniforms.field.value, reflection, ghost]);
    scene.traverse((o) => {
      if (!o.isMesh) return;
      owned.add(o.geometry).add(o.material);
      if (o.material?.map) owned.add(o.material.map);
    });
    for (const obj of owned) obj.dispose();
    renderer.dispose();
  }
  return { resize, render, measureBoard, destroy };
}

// Draw only the board origin. A six-pixel mark fades linearly from its centre
// along each axis, so neighbouring pixels share the light as the board moves.
function createBoardMeter() {
  const scene = new T.Scene();
  scene.background = new T.Color(0);
  const geometry = new T.BufferGeometry().setFromPoints([new T.Vector3()]);
  const material = new T.ShaderMaterial({
    vertexShader: /* glsl */ `
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        gl_PointSize = 6.;
      }
    `,
    fragmentShader: /* glsl */ `
      void main() {
        vec2 weight = 1. - abs(2. * gl_PointCoord - 1.);
        gl_FragColor = vec4(vec3(weight.x * weight.y), 1.);
      }
    `,
  });
  const mark = new T.Points(geometry, material);
  scene.add(mark);
  const target = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  function read(renderer, camera, board, rect) {
    // Cap readback at 4 MiB, independent of screen density or drawing scale.
    const scale = Math.min(1, 1024 / Math.max(rect.width, rect.height));
    const w = Math.round(rect.width * scale);
    const h = Math.round(rect.height * scale);
    if (w < 9 || h < 9) return null;
    target.setSize(w, h);
    board.getWorldPosition(mark.position);
    const pixels = new Uint8Array(4 * w * h);
    const previous = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.readRenderTargetPixels(target, 0, 0, w, h, pixels);
    } catch (error) {
      if (error.name === 'SecurityError' || renderer.getContext().isContextLost()) return null;
      throw error;
    } finally {
      renderer.setRenderTarget(previous);
    }
    return locateMark(pixels, w, h, rect);
  }
  function dispose() {
    geometry.dispose();
    material.dispose();
    target.dispose();
  }
  return { read, dispose };
}

// WebGL starts at the bottom left. Weigh the centre of every lit pixel by
// its brightness, counting rows from the top, then convert to displayed pixels.
function locateMark(pixels, w, h, rect) {
  let light = 0,
    x = 0,
    y = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const value = pixels[i];
    if (!value) continue;
    const col = (i / 4) % w;
    const row = h - 1 - Math.floor(i / 4 / w);
    if (!col || !row || col === w - 1 || row === h - 1) return null;
    light += value;
    x += (col + 0.5) * value;
    y += (row + 0.5) * value;
  }
  // The weights along each axis sum to 3. Allow half a byte of rounding
  // per pixel in the 6 × 6 mark. Missing or corrupt readbacks are unusable.
  if (Math.abs(light - 3 * 3 * 255) > 6 * 6 * 0.5) return null;
  x /= light;
  y /= light;
  const left = T.MathUtils.clamp(Math.floor(x) - 4, 0, w - 9);
  const top = T.MathUtils.clamp(Math.floor(y) - 4, 0, h - 9);
  const values = [];
  for (let row = top; row < top + 9; row++) {
    const start = (h - 1 - row) * w + left;
    for (let i = start; i < start + 9; i++) values.push(pixels[4 * i]);
  }
  return {
    seen: { x: (x * rect.width) / w, y: (y * rect.height) / h },
    targetWidth: w,
    targetHeight: h,
    crop: { left, top, width: 9, height: 9, values },
  };
}
