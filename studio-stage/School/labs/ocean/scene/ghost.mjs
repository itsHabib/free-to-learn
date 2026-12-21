import * as T from './vendor/three.module.js';

// Stencil the previous hull and fins at their actual 3D pose. Only draw the
// outside contour, keeping the current board readable even in an overlap.
export function previousOutline(board) {
  const target = new T.WebGLRenderTarget(1, 1, { samples: 2 });
  const silhouette = new T.Scene();
  const ghost = board.clone();
  silhouette.add(ghost);
  silhouette.overrideMaterial = new T.MeshBasicMaterial({ color: 0xffffff });
  const material = new T.ShaderMaterial({
    uniforms: { mask: { value: target.texture }, pixel: { value: new T.Vector2() } },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 coord;
      void main() {
        coord = uv;
        gl_Position = vec4(position.xy,0.,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D mask;
      uniform vec2 pixel;
      varying vec2 coord;
      float outline(float k) {
        vec2 d = k*pixel;
        float lo = 1., hi = 0.;
        vec2 u = vec2(d.x,0.), v = vec2(0.,d.y);
        vec4 samples = vec4(
          texture2D(mask,coord+u).r,
          texture2D(mask,coord-u).r,
          texture2D(mask,coord+v).r,
          texture2D(mask,coord-v).r
        );
        lo = min(min(samples.x,samples.y),min(samples.z,samples.w));
        hi = max(max(samples.x,samples.y),max(samples.z,samples.w));
        return hi-lo;
      }
      void main() {
        float inner = outline(1.2);
        float outer = outline(2.5);
        float st = (coord.x/pixel.x+.7*coord.y/pixel.y)/13.;
        float ink = smoothstep(-.15,.08,sin(st*6.283185)+.4);
        vec3 color = mix(vec3(.03,.158,.22),vec3(.97,1.,.96),inner*ink);
        gl_FragColor=vec4(color,.95*max(inner,.90*outer));
      }
    `,
  });
  const layer = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  layer.frustumCulled = false;
  layer.renderOrder = 5;
  return {
    layer,
    resize(width, height, scale) {
      target.setSize(width, height);
      material.uniforms.pixel.value.set(scale / width, scale / height);
    },
    update(renderer, camera, y, pitch) {
      ghost.position.y = y;
      ghost.rotation.z = pitch;
      renderer.setRenderTarget(target);
      renderer.setClearColor(0, 0);
      renderer.render(silhouette, camera);
      renderer.setRenderTarget(null);
    },
    dispose() {
      target.dispose();
      silhouette.overrideMaterial.dispose();
    },
  };
}
