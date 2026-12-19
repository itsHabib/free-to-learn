// The two nose positions drive the strips between the rails,
// contact shadows, headlight pools and mesh translations together.
const night = `
  void main() {
    vec3 look = normalize(eye - point);
    vec3 n = faceforward(normal, -look, normal);
    vec3 light = normalize(vec3(0.67, 0.76, 0.32));
    float lit = max(dot(n, light), 0.0);
    float edge = max(dot(n, normalize(vec3(-0.8, 0.6, -0.5))), 0.0);
    float gloss = pow(max(dot(n, normalize(look + light)), 0.0), 28.0);
    vec3 colour = paint.rgb * (vec3(0.36, 0.43, 0.59) + lit * vec3(0.78, 0.64, 0.50));
    colour += vec3(0.35, 0.66, 0.95) * edge * 0.34 + gloss * vec3(0.31, 0.26, 0.22);
    colour = mix(colour, paint.rgb, paint.a);

    // Falloff from the lit windows and the lamps along the bridges.
    float lamp = length(vec2(mod(point.x + 4.0, 6.0) - 3.0, point.z) * vec2(1.25, 0.45));
    float pool = exp(-0.38 * lamp * lamp - 0.44 * abs(point.y - 1.5));
    colour += vec3(0.74, 0.31, 0.12) * pool;

    // A soft pool across the track in front of the car.
    float nose = point.z > 0.0 ? state.x : state.y;
    float x = point.x - nose;
    float z = abs(abs(point.z) - state.z);
    if (point.y < 0.13 && z < 2.64) {
      float wash = cos(point.x*0.58 + point.z*0.34);
      colour *= (0.70 + 0.14 * wash);
      colour += vec3(0.69, 0.36, 0.17) * exp(-1.64*abs(z - 2.36)
        - 0.54 * abs(x+3.9) - 0.65 * abs(point.y));
    }
    if (point.y < 0.13 && point.y > -0.37 && z < 2.62) {
      float shadow = 1.0 - smoothstep(3.72, 4.81, abs(x + 3.9));
      colour *= 1.0 - 0.83 * shadow * (1.0 - smoothstep(1.33, 2.26, z));
      float headlight = exp(-0.48 * abs(x - 0.83) - 0.88*z*z);
      colour += vec3(0.92, 0.58, 0.21) * headlight * step(-0.23, x);
      if (z < 0.136 && x >= 0.0 && point.x < state.w && point.y > 0.01) {
        colour = point.z > 0.0 ? vec3(1., 0.54, 0.28) : vec3(0.26, 1., 0.94);
      }
    }
    if (point.z < -7.4) {
      float level = 0.93 + 0.19*sin(point.x*0.36 + point.y*0.21);
      colour *= vec3(0.59, 0.69, 0.82) * level;
      colour += vec3(0.37, 0.26, 0.14) * pow(paint.a, 3.);
    }
    vec3 haze = mix(vec3(0.07, 0.16, 0.36), vec3(0.73, 0.32, 0.54),
      smoothstep(6., 28., -point.z));
    float mist = smoothstep(4., 25., -point.z);
    colour = mix(colour, haze, 0.79 * mist);
    colour = mix(colour, vec3(0.10, 0.095, 0.225), smoothstep(1.6, 11., -point.y) * 0.88);
    vec2 screen = gl_FragCoord.xy / vec2(1500., 956.) - 0.5;
    colour *= 1.0 - 0.47*dot(screen, screen);
    gl_FragColor = vec4(colour, 1.);
  }
`

function nightView(gl, overlay) {
  const camera = { centre: [-2.5, 0.4, 0], distance: 53, yaw: 0.35, pitch: 0.51, width: 32 }
  const { begin, project, upload } = painter(gl, camera, night)
  const streets = upload(city())
  const red = upload(tram(0xff4926, 0x5d2742))
  const blue = upload(tram(0x28d9d4, 0x144061))
  const light = overlay.getContext("2d")

  function glow(x, y, z, radius, colour) {
    const [u, v, scale] = project(x, y, z)
    const r = scale * radius
    const halo = light.createRadialGradient(u, v, 0, u, v, r)
    halo.addColorStop(0, colour + "d0")
    halo.addColorStop(0.21, colour + "55")
    halo.addColorStop(0.5, colour + "19")
    halo.addColorStop(1, colour + "00")
    light.fillStyle = halo
    light.fillRect(u-r, v-r, 2*r, 2*r)
  }

  function lamps(tip, z) {
    for (const side of [-1, 1]) {
      glow(tip, 1.04, z + 0.72 * side, 1.66, "#ffb650")
      glow(stopX + 0.12, 0.53, z + side * 2.31, 1.28, "#ffb044")
    }
    for (let x = -6.62; x < -1; x += 1.06) {
      glow(tip+x, 2.25, z+1.45, 1.26, "#ff922a")
    }
  }

  return function draw(redGap, blueGap) {
    const near = stopX - redGap
    const far = stopX - blueGap
    begin([near, far, lane, stopX])
    streets()
    blue(far, -lane)
    red(near, lane)
    light.clearRect(0, 0, overlay.width, overlay.height)
    light.globalCompositeOperation = "screen"
    lamps(near, lane)
    lamps(far, -lane)
    for (const x of [-19, -13, -7, -1, 5, 11, 17]) {
      if (x < near - 9.3 || x > near + 0.3) glow(x, 1.48, 0, 2.0, "#ffb044")
    }
  }
}
