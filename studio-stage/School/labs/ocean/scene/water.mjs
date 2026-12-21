import * as T from './vendor/three.module.js';
import { atmosphere } from './sea-light.mjs';

// Keep the dense part of the grid where it can touch the board. Beyond it,
// increase cell spacing toward the horizon. Both axes have a vertex at zero.
function seaGrid() {
  const g = new T.PlaneGeometry(2, 2, 128, 128);
  const p = g.attributes.position;
  const expand = (v) => 3.7 * v + 116 * v ** 9;
  for (let i = 0; i < p.count; i++) {
    p.setXYZ(i, expand(p.getX(i)), 0, -expand(p.getY(i)));
  }
  return g;
}

const waves = /* glsl */ `
  uniform vec4 swell;
  uniform vec2 phase;
  vec2 angles(vec2 p) {
    vec2 distance = vec2(p.x, dot(vec2(.86,1.32),p));
    return swell.y*(distance - swell.z * vec2(1.,1.24)) + phase;
  }
  float heightAt(vec2 p) {
    vec2 waves = sin(angles(p));
    return swell.x*(waves.x+swell.w*waves.y);
  }
  vec2 slopeAt(vec2 p) {
    vec2 grad = cos(angles(p));
    return swell.x*swell.y*(vec2(grad.x,0.)+swell.w*grad.y*vec2(.86,1.32));
  }
`;

export function createWater(uniforms) {
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    side: T.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec3 location;
      ${waves}
      void main() {
        location = vec3(position.x,heightAt(position.xz),position.z);
        gl_Position = projectionMatrix*viewMatrix*vec4(location,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 location;
      uniform float elapsed;
      uniform float wind;
      uniform float boardHeight;
      uniform float boardPitch;
      uniform bool hasBoard;
      uniform bool top;
      uniform bool wire;
      uniform bool relief;
      uniform sampler2D reflection;
      uniform mat4 mirror;
      ${waves}
      ${atmosphere}

      // X and Z are horizontal. This is an approximate footprint shadow,
      // softened on high jumps so it never becomes a substitute measurement.
      float footprint(vec2 p) {
        float gap = boardHeight + sin(boardPitch)*p.x - location.y;
        vec2 pos = p + .1*lightDir.xz*max(gap,0.);
        pos.x /= cos(boardPitch);
        float r = length(pos * vec2(1.,3.38));
        float softness = .22+clamp(gap,0.,1.)*1.2;
        float weight = 1.-smoothstep(.94-softness,1.+softness,r);
        return weight*exp(-2.2*max(0.,gap));
      }

      // Slice the curved hull at the surface in board-local space.
      // The mark disappears when the hull is clear of the water.
      float meniscus(float noise) {
        vec3 offset = location-vec3(0.,boardHeight,0.);
        float c = cos(boardPitch), s = sin(boardPitch);
        vec2 q = mat2(c,-s,s,c)*offset.xy;
        float x = abs(q.x);
        if (x >= 1.) return 0.;
        float base = (q.x < 0.) ? .047*x*x*x : .16*x*x*x*x;
        float height = .076 * (1.-.64*x*x) * pow(1.-pow(x,12.),.35);
        if (q.y <= base || q.y >= base+height) return 0.;
        float width = .278*sqrt(1.-pow(x,q.x<0.?3.7:1.95))*(1.-.12*q.x);
        float yy = abs(2.*(q.y-base)/height-1.);
        float radius = width*pow(max(0.,1.-pow(yy,2./.68)),.78/2.);
        float edge = abs(location.z)-radius;
        float inside = 1.-smoothstep(.0,.028,abs(edge));
        return max(inside,(1.-smoothstep(.0,.11,abs(edge)))*smoothstep(.49,.73,noise));
      }

      float grid(vec2 p) {
        vec2 span = fwidth(p);
        vec2 line = abs(fract(p-.5)-.5)/max(span,vec2(.0001));
        float m = min(line.x,line.y);
        return 1.-min(m,1.);
      }

      void main() {
        vec2 p = location.xz;
        vec3 ray = cameraPosition - location;
        float r = length(ray);
        vec3 eye = top ? vec3(0.,1.,0.) : ray/r;
        vec2 t = elapsed * vec2(.027,-.032);
        vec4 longWave = texture2D(field, p*.22+t);
        vec4 ripple = texture2D(field, p*.81-t*1.57 + longWave.rg*.027);
        vec2 fine = texture2D(field,p.yx*2.35+t*3.3).rg - .5;
        float gust = smoothstep(.23,.84,longWave.b);
        vec2 bumps = (longWave.rg-.5)*.72 + (ripple.rg-.5)*.44 + fine*.18;
        bumps *= (.12+.77*wind)*(.53+.59*gust);
        vec2 slope = slopeAt(p);
        vec3 normal = normalize(vec3(-slope.x+bumps.x,1.,-slope.y+bumps.y));
        vec3 reflected = reflect(-eye,normal);
        float facing = clamp(dot(normal,eye),0.,1.);
        float fresnel = .035+.82*pow(1.-facing,4.3);

        vec3 deep = vec3(.012,.168,.282);
        vec3 shallow = vec3(.053,.808,.785);
        float tint = smoothstep(.2,.83,texture2D(field,p*.131+bumps*.23).b);
        float depth = exp(-.24*max(0.,r-1.5));
        vec3 body = mix(deep,shallow,.18+depth*(.42+.29*tint));
        body += .13*vec3(.02,.93,.89)*(gust+longWave.b-.89);
        // Caustics visible beneath the grazing reflections in the shallows.
        vec2 bed = p*.30 + bumps*.34;
        float veins = texture2D(field,bed).a;
        float highlights = (1.-smoothstep(.0,.09,veins))*depth;
        body += vec3(.08,.14,.09)*highlights;

        vec3 clouds = skyAt(reflected);
        float shaft = max(0.,dot(reflected,lightDir));
        float glare = .22*pow(shaft,52.) + .86*pow(shaft,850.) + 1.8*pow(shaft,4600.);
        glare += .5*pow(max(0.,dot(reflected,normalize(lightDir + vec3(.0,.14,.0)))),3500.);
        vec3 sea = mix(body,clouds,fresnel) + glare*solarGlow();
        // Reflect the land and board in a slightly broken mirror.
        if (!top) {
          vec4 ref = mirror * vec4(location,1.);
          vec2 uv = ref.xy/ref.w*.5+.5 + vec2(bumps.x,bumps.y*1.7)*.225;
          vec4 image = texture2D(reflection,clamp(uv,0.,1.));
          float weight = 1.-smoothstep(.47,.53,max(abs(uv.x-.5),abs(uv.y-.5)));
          float reflectionStrength = (.25+.36*fresnel)*image.a*weight;
          sea = mix(sea,image.rgb*vec3(.99,1.08,1.14),reflectionStrength);
          sea += vec3(.0,.066,.053)*reflectionStrength;
        }

        float occlusion = hasBoard ? footprint(p) : 0.;
        sea = mix(sea,vec3(.022,.16,.199),occlusion*.53);
        float crest = smoothstep(.058,.225,location.y);
        float rim = smoothstep(.8,1.,gust)*step(.78,ripple.b);
        sea += vec3(.16,.39,.36)*rim;
        float foam = smoothstep(.47,.55,ripple.b-.62*ripple.a+.045*gust);
        sea = mix(sea,vec3(.87,.97,.925),foam*crest*(.2+.8*wind));
        sea = mix(sea,horizon(),.76*smoothstep(8.,110.,r));
        float contact = hasBoard ? meniscus(ripple.b-ripple.a*.32) : 0.;
        sea = mix(sea,vec3(.89,1.,.99),contact*.93);
        // Optional false-colour survey. Fixed centimetres map to the same
        // colour from every camera. Outline calm level and each 4 cm band.
        if (relief) {
          float cm = location.y * 100.;
          float h = clamp(.5 + cm / 64., 0., 1.);
          vec3 neutral = vec3(.058,.555,.556);
          sea = mix(vec3(.018,.135,.245), neutral, smoothstep(0.,.5,h));
          sea = mix(sea,vec3(.91,1.,.66),smoothstep(.5,1.,h));
          float aa = max(.02,fwidth(cm));
          float line = abs(fract(cm*.25+.5)-.5)*4.;
          float contour = 1.-smoothstep(.0,1.2*aa,line);
          float zero = 1.-smoothstep(.0,1.6*aa,abs(cm));
          sea = mix(sea,vec3(.03,.24,.30),.5*contour*(1.-smoothstep(.45,2.,aa)));
          sea = mix(sea,vec3(1.),zero*(1.-smoothstep(.7,2.,aa)));
          sea = mix(sea,vec3(.67,.83,.84),smoothstep(6.,40.,r));
        }
        if (wire) {
          float fade = 1.-smoothstep(1.,6.,r);
          sea = mix(sea,vec3(.68,1.,.948),grid(p*5.) * fade * .72);
        }
        gl_FragColor = vec4(sea,1.-.53*occlusion*(1.-contact));
      }
    `,
  });
  material.forceSinglePass = true;
  return new T.Mesh(seaGrid(), material);
}

// A literal slice through z = 0. Fragment height comes from the same
// functions as the perspective grid. Looking through the water lets a
// learner inspect the underside and fins after a landing.
export function createSection(uniforms) {
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 positionXY;
      void main() {
        positionXY = position.xy;
        gl_Position = projectionMatrix*viewMatrix*vec4(position.xy,1.,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 positionXY;
      uniform sampler2D field;
      uniform bool wire;
      uniform float elapsed;
      ${waves}
      void main() {
        vec2 p = positionXY;
        float d = heightAt(vec2(p.x,0.)) - p.y;
        float px = fwidth(p.y);
        vec2 scale = abs(fract(p*5.-.5)-.5);
        float lines = (1.-smoothstep(0.,5.*px,min(scale.x,scale.y)));
        vec3 lit = vec3(.94,.97,.95);
        if (d < 0.) {
          vec3 air = mix(vec3(1.,.85,.693),lit,smoothstep(.0,.57,-d));
          gl_FragColor = vec4(mix(air,vec3(.12,.24,.31),wire ? .54*lines : .0),.26);
        } else {
          float dist = 1.-exp(-d*3.);
          vec3 sea = mix(vec3(.078,.735,.741),vec3(.015,.184,.28),dist);
          vec2 shift = vec2(elapsed*.012,0.);
          float rays = texture2D(field,p*vec2(.50,.065)+shift).b;
          sea += vec3(.11,.17,.18)*(rays-.5);
          sea += vec3(.11,.21,.20)*exp(-d*28.);
          if (wire) sea = mix(sea,lit,.46*lines);
          float edge = 1.-smoothstep(px,2.5*px,d);
          sea = mix(sea,vec3(.035,.181,.231),edge);
          gl_FragColor = vec4(sea,.75+.25*edge);
        }
      }
    `,
  });
  return new T.Mesh(new T.PlaneGeometry(64, 64), material);
}
