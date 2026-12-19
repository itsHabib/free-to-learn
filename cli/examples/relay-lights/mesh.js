// Each polygon becomes a fan of triangles. Every vertex carries its
// position, the face normal, a paint colour and an amount of emitted light.
function unit([x, y, z]) {
  const scale = 1 / Math.hypot(x, y, z)
  return [x * scale, y * scale, z * scale]
}

function cross([x, y, z], [i, j, k]) {
  return [y * k - z * j, z * i - x * k, x * j - y * i]
}

class Mesh {
  vertices = []

  face(points, paint, glow = 0) {
    const [a, b, c] = points
    const edge = p => p.map((v, k) => v - a[k])
    const normal = unit(cross(edge(b), edge(c)))
    const rgb = [paint >> 16, paint >> 8 & 255, paint & 255].map(c => c / 255)
    const put = p => this.vertices.push(...p, ...normal, ...rgb, glow)
    for (let i = 2; i < points.length; i++) {
      put(a)
      put(points[i - 1])
      put(points[i])
    }
  }

  join(low, high, paint, glow) {
    for (let i = 0; i < low.length; i++) {
      const next = (i + 1) % low.length
      this.face([low[i], low[next], high[next], high[i]], paint, glow)
    }
  }

  box(x, y, z, width, height, depth, paint, glow) {
    const ring = h => [[-1,-1], [1,-1], [1,1], [-1,1]].map(
      ([i, j]) => [x + i * width / 2, h, z + j * depth / 2]
    )
    const low = ring(y - height / 2)
    const high = ring(y + height / 2)
    this.join(low, high, paint, glow)
    this.face(low, paint, glow)
    this.face(high, paint, glow)
  }

  rod(a, b, radius, paint, glow = 0, sides = 8) {
    const axis = unit(b.map((v, i) => v - a[i]))
    const reference = Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]
    const u = unit(cross(axis, reference))
    const v = cross(u, axis)
    const ring = p => Array.from({ length: sides }, (_, i) => {
      const angle = 2 * Math.PI * i / sides
      return p.map((c, j) => c + radius * (u[j] * Math.cos(angle) + v[j] * Math.sin(angle)))
    })
    const low = ring(a)
    const high = ring(b)
    this.join(low, high, paint, glow)
    this.face(low, paint, glow)
    this.face(high, paint, glow)
  }
}

// Move rigid meshes with uniforms. Only upload their triangles once.
function painter(gl, camera, shade) {
  const program = gl.createProgram()
  function compile(stage, source) {
    const shader = gl.createShader(stage)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw Error(gl.getShaderInfoLog(shader))
    }
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }

  const inputs = `
    precision highp float;
    varying vec3 point, normal;
    varying vec4 paint;
    uniform vec3 eye;
    uniform vec4 state;
  `
  compile(gl.VERTEX_SHADER, inputs + `
    attribute vec3 position, face;
    attribute vec4 colour;
    uniform mat3 view;
    uniform vec2 lens;
    uniform vec4 pose;

    void main() {
      mat2 turn = mat2(pose.z, pose.w, -pose.w, pose.z);
      point = position;
      point.xz = turn * position.xz + pose.xy;
      normal = face;
      normal.xz = turn * face.xz;
      paint = colour;
      vec3 local = view * (point - eye);
      float depth = -local.z;
      gl_Position = vec4(local.xy * lens, depth * 1.01 - 2.01, depth);
    }
  `)
  compile(gl.FRAGMENT_SHADER, inputs + shade)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw Error(gl.getProgramInfoLog(program))
  }
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)

  const { centre, distance, yaw, pitch, width } = camera
  const right = [Math.cos(yaw), 0, -Math.sin(yaw)]
  const back = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)]
  const up = cross(back, right)
  const eye = centre.map((c, i) => c + distance * back[i])
  const view = [0, 1, 2].flatMap(i => [right[i], up[i], back[i]])
  const lens = 2 * distance / width
  const uniform = name => gl.getUniformLocation(program, name)
  gl.uniformMatrix3fv(uniform("view"), false, view)
  gl.uniform3fv(uniform("eye"), eye)
  gl.uniform2f(uniform("lens"), lens, lens * gl.canvas.width / gl.canvas.height)

  // Project a world point for the matching halo on the clear overlay.
  function project(x, y, z) {
    const p = [x, y, z].map((v, i) => v - eye[i])
    const dot = a => a[0] * p[0] + a[1] * p[1] + a[2] * p[2]
    const scale = -gl.canvas.width * lens / (2 * dot(back))
    return [gl.canvas.width / 2 + dot(right) * scale, gl.canvas.height / 2 - dot(up) * scale, scale]
  }

  const pose = uniform("pose")
  const state = uniform("state")
  const attributes = ["position", "face", "colour"].map(name => gl.getAttribLocation(program, name))
  function upload(mesh) {
    const buffer = gl.createBuffer()
    const vertices = new Float32Array(mesh.vertices)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
    return function draw(x = 0, z = 0, angle = 0) {
      gl.uniform4f(pose, x, z, Math.cos(angle), Math.sin(angle))
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      attributes.forEach((index, i) => {
        gl.enableVertexAttribArray(index)
        gl.vertexAttribPointer(index, i === 2 ? 4 : 3, gl.FLOAT, false, 40, i * 12)
      })
      gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 10)
    }
  }

  function begin(values) {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform4fv(state, values)
  }
  return { begin, upload, project }
}
