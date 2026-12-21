// The lamp rotates in the mesh, the trail fills on the dial and the
// receiving crystal lights up. All three read the same result from aim().
const sunset = `
  void main() {
    vec3 look = normalize(eye - point);
    vec3 n = faceforward(normal, -look, normal);
    float r = length(point.xz);
    float turn = state.y;
    float side = sign(turn);
    float heading = state.x + side * state.z;
    vec2 toward = vec2(sin(heading), -cos(heading));
    float along = dot(point.xz, toward);
    float across = abs(dot(point.xz, vec2(toward.y, -toward.x)));

    if (paint.a < -2.5) {
      // Add both sides of the translucent cone. Fade toward the tip.
      float centre = abs(dot(n, look));
      float ray = (0.17 + 0.37*centre) * (1.0 - smoothstep(2.1, 9.2, r));
      gl_FragColor = vec4(paint.rgb, ray);
      return;
    }

    vec3 sun = normalize(vec3(-0.69, 0.91, 0.27));
    vec3 light = vec3(0.51, 0.45, 0.54) + max(dot(n,sun),0.) * vec3(0.78, 0.74, 0.65);
    vec3 colour = paint.rgb * light;
    float shine = pow(max(dot(n, normalize(look + sun)),0.), 17.);
    float rim = pow(1. - clamp(dot(n,look),0.,1.), 3.);
    colour += vec3(0.47,0.31,0.16)*shine + vec3(0.18,0.09,0.05)*rim;

    if (paint.a < -1.5) {
      float arc = mod(side*(atan(point.x,-point.z) - state.x), 6.2831853);
      colour = vec3(0.065,0.13,0.18);
      if (arc <= abs(turn)) colour = vec3(1.,0.42,0.19);
      if (arc <= state.z) colour = vec3(0.22,1.,0.89);
    } else if (paint.a < -0.5) {
      if (state.w * point.x > 0.) {
        colour = vec3(0.37,1.,0.91) + 0.36 * light;
      } else {
        colour = paint.rgb * light + 0.46*shine + vec3(0.28,0.2,0.21)*rim;
      }
    } else {
      colour = mix(colour, paint.rgb, paint.a);
      if (point.y > -0.2 && point.y < 0.28 && r < 5.47) {
        float shadow = length(point.xz - vec2(0.84,-0.36));
        float post = 1. - smoothstep(1.28, 2.09, shadow);
        float lamp = (1. - smoothstep(0.84, 1.43, abs(across-0.65))) *
                      (1. - smoothstep(1.2, 2.9, abs(along)));
        colour *= 1. - 0.57 * max(post,lamp);
      }
    }
    if (along > 1.2 && r < 8.65) {
      float pool = exp(-0.48*across*across - 0.21*abs(point.y-2.2));
      colour += vec3(0.10,0.59,0.62)*pool*exp(-0.13*(r-2.));
    }

    // Depth softens peaks into a pale sky. Low parts fade into the clouds.
    float far = smoothstep(6.4, 14., -point.z);
    if (r > 9.) {
      colour *= vec3(0.87,0.83,0.84);
      colour = mix(colour, vec3(0.63,0.40,0.42), 0.17);
    }
    float low = smoothstep(0.5, 5.6, -point.y);
    float mist = clamp(0.74*far + low, 0., 1.);
    vec3 fog = mix(vec3(1.,0.68,0.52), vec3(1.,0.92,0.74), far*0.6 + low*0.4);
    colour = mix(colour, fog, mist);
    vec2 screen = gl_FragCoord.xy / vec2(1500., 956.) - 0.5;
    colour *= 1.0 - 0.34*dot(screen, screen);
    gl_FragColor = vec4(colour, 1.);
  }
`

function relayView(gl, overlay) {
  const camera = { centre: [0,1.09,-1.24], yaw: 0, pitch: 0.79, distance: 33, width: 21.8 }
  const { begin, project, upload } = painter(gl, camera, sunset)
  const valley = upload(canyon())
  const dial = upload(plinth())
  const tower = upload(receiver())
  const lamp = upload(lantern())
  const beamOfLight = upload(beam())
  const light = overlay.getContext("2d")
  const [ax,,az] = polar(radius, radians(left), 0)
  const [bx,,bz] = polar(radius, radians(right), 0)
  function place(id, x, y, z) {
    const [u,v] = project(x,y,z)
    const label = document.getElementById(id)
    label.style.left = u * 100 / overlay.width + "%"
    label.style.top = "max(1.9em, " + v * 100 / overlay.height + "%)"
  }
  place("a", ax, 3.38, az)
  place("b", bx, 3.38, bz)
  place("north", 0, 0.1, -5.57)

  function glow(x, y, z, size) {
    const [u,v,scale] = project(x,y,z)
    const r = size * scale
    const halo = light.createRadialGradient(u,v,0,u,v,r)
    halo.addColorStop(0,"#fcffe1")
    halo.addColorStop(0.18,"#96fff4da")
    halo.addColorStop(0.46,"#35fff68c")
    halo.addColorStop(1,"#84fffb00")
    light.fillStyle = halo
    light.fillRect(u-r, v-r, 2*r, 2*r)
  }

  return function draw(from, result) {
    const { turn, angle, leftToGo, lit } = result
    const end = from === left ? 1 : -1
    const active = lit ? end : angle === from ? -end : 0
    begin([radians(from), radians(turn), radians(Math.abs(turn) - leftToGo), active])
    valley()
    dial()
    tower(ax,az)
    tower(bx,bz)
    lamp(0,0,radians(angle))
    gl.enable(gl.BLEND)
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE)
    gl.depthMask(false)
    beamOfLight(0,0,radians(angle))
    gl.depthMask(true)
    gl.disable(gl.BLEND)
    light.clearRect(0,0,overlay.width,overlay.height)
    light.globalCompositeOperation = "screen"
    if (active) glow(...polar(radius,radians(angle),beamHeight), 2.12)
    glow(...polar(2.04,radians(angle),beamHeight), 1.68)
  }
}
