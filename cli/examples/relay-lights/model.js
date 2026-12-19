// The compass lies in the x,z plane. Up is y, north is negative z.
// Rotating a point clockwise from north gives x = sin(a), z = -cos(a).
const radians = degrees => degrees * Math.PI / 180
const radius = 7.8
const beamHeight = 2.31
const brass = 0xefa94e
const edge = 0xffde90
const teal = 0x196270
const ink = 0x183549
const copper = 0xae523a

function polar(r, a, y) {
  return [r * Math.sin(a), y, -r * Math.cos(a)]
}

function ring(r, y, sides = 64) {
  return Array.from({ length: sides }, (_, i) => polar(r, 2*Math.PI*i/sides, y))
}

// Stack tapered layers or leave the centre open for a raised rim.
function tier(mesh, y, r, top, upper, paint, sides = 64) {
  const upperRing = ring(upper, top, sides)
  mesh.join(ring(r, y, sides), upperRing, paint)
  mesh.face(upperRing, paint)
}

function plinth() {
  const base = new Mesh()
  tier(base, -5.1, 4.1, -1.09, 5.03, ink, 16)
  tier(base, -1.06, 5.08, -0.83, 5.22, brass, 32)
  tier(base, -0.82, 5.17, -0.35, 5.29, copper, 32)
  tier(base, -0.32, 5.36, -0.14, 5.39, edge)
  tier(base, -0.13, 5.38, 0, 5.26, teal)
  tier(base, 0.01, 5.02, 0.08, 4.9, ink)
  tier(base, 0.09, 3.53, 0.16, 3.47, teal)
  for (const r of [1.76, 3.18, 3.48, 4.15, 4.84, 5.17]) {
    const h = r < 3.48 ? 0.18 : r <= 4.84 ? 0.092 : 0.014
    base.join(ring(r, h), ring(r + 0.045, h), brass)
  }
  // Give the shader a separate band for the chosen arc and its progress.
  base.join(ring(4.24, 0.12, 144), ring(4.74, 0.12, 144), ink, -2)
  for (let i = 0; i < 72; i++) {
    const a = radians(i * 5)
    const major = i % 6 === 0
    base.rod(polar(major ? 3.61 : 3.87, a, 0.11), polar(4.05, a, 0.11),
      major ? 0.063 : 0.028, major ? edge : brass, 0, 5)
    if (!major) continue
    const north = i === 0
    const p = polar(5.105, a, 0.02)
    base.rod(p, [p[0], 0.127, p[2]], 0.108, brass)
    const point = polar(north ? 3.48 : 2.84, a, 0.22)
    const foot = polar(1.37, a, 0.22)
    base.face([foot, point, polar(2.15,a-0.11,0.2)], north ? 0xff7047 : brass)
    base.face([foot, point, polar(2.15,a+0.11,0.2)], north ? 0xffd09a : copper)
  }
  for (const target of [left,right]) {
    const [x,,z] = polar(4.49,radians(target),0)
    base.rod([x,0.1,z], [x,0.22,z], 0.205, edge, 0, 12)
    base.rod([x,0.22,z], [x,0.26,z], 0.121, ink, 0, 12)
  }
  tier(base, 0.21, 1.77, 0.48, 1.62, ink)
  tier(base, 0.49, 1.59, 0.65, 1.49, brass)
  tier(base, 0.66, 1.45, 0.87, 1.37, teal)
  tier(base, 0.88, 1.38, 0.98, 1.36, edge)
  return base
}

function lantern() {
  const lamp = new Mesh()
  const h = beamHeight
  tier(lamp, 0.99, 1.22, 1.26, 1.07, ink)
  for (const side of [-1, 1]) {
    lamp.box(side * 0.89, 1.81, 0, 0.26, 1.23, 0.62, copper)
    lamp.box(side * 1.04, 1.71, 0, 0.08, 0.83, 0.28, brass)
    lamp.rod([0,h,0],[side*1.17,h,0], 0.44, edge, 0, 24)
    lamp.rod([side*1.16,h,0],[side*1.24,h,0], 0.29, teal, 0, 16)
    lamp.rod([side*1.24,h,0],[side*1.31,h,0], 0.17, brass)
  }
  function tube(a, b, r, colour, glow = 0) {
    lamp.rod([0,h,a], [0,h,b], r, colour, glow, 36)
  }
  tube(1.49, 0.98, 0.52, brass)
  tube(1.31, -1.34, 0.78, teal)
  tube(1.39, 1.19, 0.83, edge)
  tube(1.52, 1.38, 0.68, copper)
  tube(1.54, 1.51, 0.4, ink)
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8
    const x = Math.sin(a) * 0.78
    const y = h + Math.cos(a) * 0.78
    lamp.rod([x,y,1.26], [x,y,-1.22], 0.043, i%2 ? ink : brass)
  }
  tube(0.81, 0.67, 0.83, brass)
  tube(-0.63, -0.86, 0.87, brass)
  tube(-1.1, -1.63, 1.03, ink)
  tube(-1.21, -1.32, 1.07, brass)
  tube(-1.6, -1.89, 1.12, edge)
  tube(-1.88, -1.95, 0.93, teal)
  tube(-1.94, -2, 0.83, 0xbbfff2, 1)
  return lamp
}

function beam() {
  const cone = new Mesh()
  function end(z, r) {
    return ring(r, z, 48).map(([x, depth, y]) => [x, beamHeight + y, -depth])
  }
  cone.join(end(2, 0.82), end(radius, 1.14), 0x6affef, -3)
  cone.join(end(2, 0.29), end(radius, 0.31), 0xeaffec, -3)
  return cone
}

function receiver() {
  const tower = new Mesh()
  tier(tower, -4, 0.97, -0.39, 1.32, copper, 8)
  tier(tower, -0.38, 1.37, -0.26, 1.42, edge, 8)
  tier(tower, -0.25, 1.43, -0.14, 1.39, ink, 8)
  tier(tower, -0.12, 0.94, 0.14, 0.76, brass, 8)
  tier(tower, 0.15, 0.63, 1.08, 0.49, teal, 8)
  tier(tower, 1.09, 0.6, 1.27, 0.88, copper, 16)
  tier(tower, 1.28, 0.95, 1.49, 0.86, edge, 16)
  for (const x of [-0.79, 0.79]) {
    tower.rod([x*0.68,1.41,0],[x,2.42,0],0.078,ink)
    tower.rod([x,2.42,0],[x*0.67,3.07,0],0.076,brass)
  }
  // The receiver's crystal changes from dark glass to a light source.
  const equator = ring(0.64, beamHeight, 6)
  tower.join(ring(0.1,1.51,6), equator, teal, -1)
  tower.join(equator, ring(0.03,3.28,6), ink, -1)
  return tower
}

// Build overlapping terraces and trees with a fixed seed for the replay.
function canyon() {
  const rocks = new Mesh()
  let seed = 1417
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function pillar(x, z, height, size, paint) {
    const sides = 8
    const profile = ring(size, 0, sides).map(([i,,j]) => {
      const factor = 0.72 + 0.56 * random()
      return [factor*i, factor*j]
    })
    function layer(y, scale, dx = 0) {
      return profile.map(([i, j]) => [x + i*scale + dx, y, z + j*scale])
    }
    const base = layer(-10, 1.5, -0.24)
    const middle = layer(height - 1.65, 1.025, 0.03)
    const ridge = layer(height - 1.48, 1.08, 0.06)
    const rim = layer(height - 0.13, 1)
    const top = layer(height, 0.87)
    rocks.join(base, middle, paint)
    rocks.join(middle, ridge, 0xb8775e)
    rocks.join(ridge, rim, paint)
    rocks.join(rim, top, 0xedbd94)
    rocks.face(top, 0xdda282)
  }
  function crown(x, y, z, size, colour) {
    function band(r, h) {
      return ring(size*r, h, 7).map(([i,,j]) => [x+i, y+size*h, z+j])
    }
    const rim = band(1, 0)
    rocks.join(band(0.46,-0.48), rim, colour)
    rocks.join(rim, band(0.56,0.49), colour)
    rocks.face(band(0.56,0.49), colour)
  }
  function tree(x, y, z, size) {
    const root = [x, y - 0.12, z]
    const fork = [x - size*0.17, y + size*1.1, z]
    rocks.rod(root, fork, 0.105*size, 0x693340)
    const paints = [0xbd2d31,0xd33925,0xf2611a,0xff9426]
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4
      const u = x + Math.sin(a)*size*1.09
      const v = z + Math.cos(a)*size*0.82
      const h = y + size*(1.59 + 0.79*random())
      rocks.rod(fork, [u,h,v], 0.057*size, 0x693340)
      crown(u, h, v, size*(0.5 + random()*0.42), paints[i%3])
    }
    crown(x, y+size*2.4, z, size*0.96, paints[3])
  }
  rocks.box(0, -10.2, 0, 160, 0.15, 160, 0xffd2a6)
  for (let i = 0; i < 37; i++) {
    const x = -24 + random()*48
    const z = -9 - random()*15
    pillar(x, z, random()*7 - 3, random()*2.3+1, 0x9a6473)
  }
  for (let i = 0; i < 26; i++) {
    const a = 2 * Math.PI * i / 26
    const [x,,z] = polar(10 + random()*2.5, a, 0)
    const h = random()*2.2 - 4.6
    pillar(x, z, h, 1.5 + random(), 0x9f4c45)
    if (i%3 === 0) tree(x, h, z, 0.72+random()*0.44)
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = side * (6.1 + i * 0.69)
      const y = -1.97 + i * 0.32
      const z = 3.8 - random()*2.5
      pillar(x, z, y, 1.3, 0xb35549)
      if (i%2 === 1) tree(x, y, z, 0.88 + 0.22*random())
    }
  }
  return rocks
}
