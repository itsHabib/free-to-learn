// lessons.js — From-zero visual primer + 8 progressive Raytracer & BVH chapters.
// Preserves tested invariants: L.hook <= 180 words with required <b>term</b> at first use,
// L.code <= 6 lines, no closing pitches.

export const startHere = {
  id: 'start-here',
  navLabel: '0 · Start Here: What & Why',
  title: 'What Is Ray Tracing & a BVH Tree, and Why Do Pixar Films & Game GPUs Care?',
  subtitle: 'A 3-minute, zero-jargon guide to how virtual light rays draw realistic shadows, mirrors, and glass—and how bounding-box trees skip 99% of empty space.',
  rayStages: [
    {
      id: 'primary',
      label: '1. Camera Shoots a Ray',
      title: 'One virtual ray leaves each pixel on your screen',
      body: 'Instead of simulating trillions of sun photons bouncing around a room, a raytracer works backward. From your virtual camera, it shoots one straight arrow—a primary ray—through the center of a single pixel and asks: what object do I hit first?',
      badge: 'Output: Finds the nearest visible surface (e.g. a red ball at distance t = 2.0).',
    },
    {
      id: 'shadow',
      label: '2. Shadow Check',
      title: 'A second ray checks if the sun can see that spot',
      body: 'Once the primary ray hits a surface point, the shader fires a second ray straight toward the sun. If another ball blocks that line of sight, the point sits in shadow. Otherwise it gets direct sunlight scaled by the surface angle.',
      badge: 'Output: Crisp, physically accurate shadows with zero pre-baked shadow textures.',
    },
    {
      id: 'mirror',
      label: '3. Mirror Bounce',
      title: 'Shiny surfaces bounce a new ray like a pool ball',
      body: 'A mirror does not store a paint color of its own. When a ray hits a mirror, the renderer flips the ray across the surface direction and fires a fresh bounce ray into the scene—capturing reflections of reflections automatically.',
      badge: 'Output: Real reflections of moving objects around corners.',
    },
    {
      id: 'glass',
      label: '4. Glass Bend & Split',
      title: 'Transparent glass both bends light inside and reflects outside',
      body: 'At a glass sphere, part of the light bounces off the outside sheen (more at grazing angles) and the rest bends inward into the glass, crosses the sphere, and bends back out—making objects behind the glass look flipped and magnified.',
      badge: 'Output: Realistic glass lenses, water surfaces, and sparkling highlights.',
    },
  ],
  glossary: [
    {
      title: 'Primary & Shadow Rays',
      tone: 'info',
      body: 'A straight line with a start point and a direction. Primary rays go from the camera eye into the scene to find what is visible; shadow rays go from a hit surface toward a light source.',
    },
    {
      title: 'Shader & Surface Normal',
      tone: 'safe',
      body: 'A shader is the math rule that picks a pixel color after a hit. It relies on the surface normal—an arrow of length 1 sticking straight out of the surface—to measure how directly sunlight hits.',
    },
    {
      title: 'Bounding Box (AABB)',
      tone: 'info',
      body: 'An axis-aligned bounding box: a simple rectangular crate wrapped around a messy shape. Checking if a ray hits 6 flat box walls is 20x cheaper than testing hundreds of triangles.',
    },
    {
      title: 'Box Tree (BVH)',
      tone: 'safe',
      body: 'A Bounding Volume Hierarchy: big boxes split into smaller nested boxes down to tiny triangle leaves. If a ray misses the left half of a room, it skips 500,000 triangles in one check.',
    },
  ],
  acts: [
    {
      kicker: 'Act I · Lessons 1–3',
      title: 'Shooting Rays, Fixing Bugs & Shading Surfaces',
      desc: 'Catch the subtle floating-point self-hit speckle bug, classify ray-sphere hits with one quadratic number, and compute sun brightness and shadows.',
    },
    {
      kicker: 'Act II · Lessons 4–5',
      title: 'Mirrors, Highlights & Bending Light Through Glass',
      desc: 'Bounce rays recursively across facing mirrors, shrink shiny specular spots, and split glass light into bent (refracted) and Fresnel (grazing-angle mirror glare) paths.',
    },
    {
      kicker: 'Act III · Lessons 6–8',
      title: 'Scaling to Thousands of Triangles & Smooth Edges',
      desc: 'Guard axis-aligned box math against 0 × Infinity = NaN ("Not-a-Number" math errors), build a fast SAH (Surface Area Heuristic) box tree (BVH), and smooth jagged pixel stairs with jittered samples.',
    },
  ],
};

export const lessons = [
  {
    id: 1,
    act: 'Act I · Lesson 1 of 8',
    navLabel: '1 · Self-Hit Bug',
    title: 'The self-hit speckle bug',
    subtitle: 'Why a brand-new raytracer covers a sunlit ball in black dots—and the one-number fix.',
    hook: [
      'Games and films draw real-looking scenes by tracing light <b>rays</b> backward from each screen pixel. A <b>bounding volume hierarchy (BVH)</b> wraps shapes in nested boxes so each ray skips empty space instead of checking every triangle.',
      'Below, a red ball sits on a floor under one sun. A <b>primary ray</b> (from camera) finds the visible surface, then a <b>shader</b> (surface coloring math) fires a <b>shadow ray</b> toward the sun. Rounding the hit point to 32 bits shifts it by ~0.0000001 (<code>1e-7</code>) while the minimum hit-distance floor <code>tMin = 0</code>.',
    ],
    teach: `<p>Every computer number has finite decimal digits. When your primary ray hits the surface of the red ball at distance <code>t</code>, the exact point sits right on the sphere skin. Storing that coordinate in standard 32-bit GPU math rounds it by roughly <code>0.0000001</code> (<code>1e-7</code>).</p>
<p>Half of the time, that tiny rounding error nudges the stored hit point <em>inside</em> the sphere by a hair's breadth. Next, the shader fires a shadow ray outward toward the sun to ask: "Is anything blocking the sun?"</p>
<p>If your intersection check accepts any distance <code>t &gt; 0</code> (with <code>tMin = 0</code>), the shadow ray immediately collides with the sphere's own skin just <code>0.00000002</code> units away! The ball thinks it is blocking its own sunlight, turning lit pixels black—an artifact graphics programmers call <strong>shadow acne</strong>.</p>`,
    worked: {
      title: 'Worked Example: How a 32-Bit Rounded Point Shadows Itself',
      steps: [
        'A primary ray hits a sphere of radius <code>1.0</code> at exact math coordinates <code>(0.20000000, 0.93273791, 0.30000000)</code>.',
        'Saving the point in 32-bit float rounds it slightly inward to <code>(0.20000000, 0.93273789, 0.30000000)</code>—about <code>2 × 10^-8</code> inside the skin.',
        'Fire a shadow ray toward the sun. Solving for sphere crossings returns two hits: one behind (<code>t ≈ -1.8</code>) and one right in front at <code>t = +2.3 × 10^-8</code>.',
        'With <code>tMin = 0</code>, <code>2.3 × 10^-8 &gt; 0</code> counts as a hit! Setting <code>tMin = 1e-4</code> ignores self-hits smaller than <code>0.0001</code> and keeps the real floor/other balls intact.',
      ],
      result: 'Setting a small safety floor tMin = 1e-4 eliminates 100% of self-hits without hiding real shadows.',
    },
    labIntro: 'Flip tMin between 0 and 1e-4 to see self-shadow speckles vanish, and rotate the 3D BVH laser stage to preview how bounding boxes prune empty space.',
    labSteps: [
      'Notice the red ball top is speckled with black dots while <code>tMin = 0</code>.',
      'Click <strong>tMin = 1e-4</strong> and watch the self-hit counter drop straight to <code>0</code>.',
      'In the 3D BVH stage below, drag the ray angle or toggle <strong>Brute Force (check every triangle)</strong> vs. <strong>BVH Hierarchy (skip empty boxes)</strong>.',
    ],
    predict: {
      question: 'The top of the ball faces the sun. What does the render show when tMin = 0?',
      options: ['A smooth lit top', 'A dark top', 'A lit top speckled with black dots'],
      answer: 2,
      reveal: 'Speckles. The start point rounds in 32-bit float, landing a hair inside or outside the ball. About half the points re-hit the ball at a distance like <code>2e-8</code> and shadow themselves.',
    },
    interactive: 'acne',
    code: [
      'const p = f32(pointAt(cameraRay, t));   // stored with 32-bit rounding',
      'const shadowRay = ray(p, sunDir);',
      'const hit = intersectSphere(shadowRay, ball, tMin);',
      '// tMin = 0     -> hit at t = 2e-8 counts: self-shadow',
      '// tMin = 1e-4  -> that hit is ignored: clean',
    ],
    codeNote: 'A tiny positive floor <code>tMin</code> skips microscopic rounding noise right at the ray origin.',
    codeWalkthrough: [
      { line: 'const p = f32(pointAt(cameraRay, t));', note: 'Rounds the surface hit point to 32-bit precision, nudging it slightly inside or outside.' },
      { line: 'intersectSphere(shadowRay, ball, tMin)', note: 'Ignores any crossing closer than tMin so the ray clears its own surface.' },
    ],
    flip: 'Flip <code>tMin</code> between <code>0</code> and <code>1e-4</code>. Watch the self-hit counter.',
    transfer: {
      question: 'You switch the hit points to 64-bit floats but keep tMin = 0. The rounding error shrinks to about 1e-16. What happens to the speckles?',
      options: ['They vanish, 64-bit is exact', 'They stay: sign of a tiny error is still random', 'They turn white'],
      answer: 1,
      explain: 'Smaller error is still error with a random sign. In this scene about 1 point in 5 still self-shadows (2,315 of 11,000). The fix is the floor on t, not more digits.',
    },
    takeaway: {
      summary: 'Floating-point coordinates never land exactly on a mathematical surface, so every raytracer needs a small positive tMin floor to avoid self-shadowing.',
      next: 'Now that shadow rays leave cleanly, how does the computer decide whether a ray hits a sphere in the first place?',
    },
  },
  {
    id: 2,
    act: 'Act I · Lesson 2 of 8',
    navLabel: '2 · Hit or Miss',
    title: 'Primary rays and the sphere discriminant',
    subtitle: 'How one high-school quadratic formula classifies every pixel as miss, graze, or hit.',
    hook: [
      'The camera fires a <b>primary ray</b> through each pixel. Where it hits a ball, the pixel gets the ball\'s colour. Where it misses, the pixel gets sky.',
      'Hit or miss comes from one number. Plug distance <code>t</code> along the ray into the ball\'s equation and you get a quadratic <code>a·t² + b·t + c = 0</code>. Its <b>discriminant</b> <code>b² − 4ac</code> tells you how many solutions exist.',
    ],
    teach: `<p>Every point along a ray can be written as <code>start + t × direction</code>, where <code>t</code> is how far forward the ray has traveled. A sphere of radius <code>r</code> is simply the set of all points at distance <code>r</code> from its center.</p>
<p>When you ask "At what distance <code>t</code> does the ray land at distance <code>r</code> from the center?", algebra turns that question into a classic quadratic equation: <code>a·t² + b·t + c = 0</code>.</p>
<p>You do not even need the square root until you know whether the ray hits! The expression inside the square root—<code>b² − 4ac</code>, the <strong>discriminant</strong>—gives the answer immediately: negative means zero hits (sky), zero means one grazing touch, and positive means the ray enters at <code>t0</code> and exits at <code>t1</code>.</p>`,
    worked: {
      title: 'Worked Example: Firing a Ray at a Unit Sphere at (0, 0, 0)',
      steps: [
        'Sphere sits at <code>(0, 0, 0)</code> with radius <code>r = 1</code>. Ray starts at <code>(-3, y, 0)</code> pointing right <code>(1, 0, 0)</code>.',
        'Plug <code>(-3 + t, y, 0)</code> into the unit-sphere formula: <code>(-3 + t)² + y² = 1 → t² − 6t + (8 + y²) = 0</code>.',
        'At height <code>y = 0</code> (aimed at the middle): <code>a = 1, b = -6, c = 8</code>. Discriminant <code>b² − 4ac = 36 − 32 = +4</code>.',
        'Two positive solutions: entry <code>t0 = (6 − 2) / 2 = 2</code> and exit <code>t1 = (6 + 2) / 2 = 4</code>. Raise to <code>y = 1.0</code> for <code>disc = 0</code> (graze at <code>t = 3</code>), or <code>y = 1.5</code> for <code>disc = -5 &lt; 0</code> (miss).',
      ],
      result: 'One subtraction (b² - 4ac) sorts millions of pixels into misses, grazes, and hits—and picks the closer root t0.',
    },
    labIntro: 'Slide the ray up and down across a radius-1 sphere and watch the discriminant sign and green intersection dots update live.',
    labSteps: [
      'Drag <strong>Ray height</strong> to <code>0.00</code> and verify two hits at <code>t0 = 2.000</code> and <code>t1 = 4.000</code>.',
      'Slide slowly up to <code>1.00</code> to watch the two green dots merge into one grazing touch where <code>b² − 4ac = 0</code>.',
      'Push past <code>1.05</code> and confirm <code>b² − 4ac</code> turns negative and both roots disappear.',
    ],
    predict: {
      question: 'A ray just grazes the edge of the ball, touching at one point. What is b² − 4ac?',
      options: ['Negative', 'Exactly zero', 'Positive'],
      answer: 1,
      reveal: 'Zero: one touch point, one root. Negative means the ray misses (no real root). Positive means it enters and leaves, two roots <code>t0 &lt; t1</code>. The nearer one, <code>t0</code>, is the visible surface.',
    },
    interactive: 'discriminant',
    code: [
      'const oc = sub(ray.origin, sphere.center);',
      'const a = dot(ray.dir, ray.dir);',
      'const b = 2 * dot(oc, ray.dir);',
      'const c = dot(oc, oc) - r * r;',
      'const disc = b * b - 4 * a * c; // < 0 miss; >= 0 hit (graze counts)',
      'const t0 = (-b - Math.sqrt(disc)) / (2 * a);',
    ],
    codeNote: 'Here <code>sub</code> subtracts two 3D vectors (so <code>oc = ray.origin - sphere.center</code>), and <code>dot</code> is the component-wise multiply-and-sum (<code>x1*x2 + y1*y2 + z1*z2</code>). When <code>disc &lt; 0</code>, the function returns <code>null</code> right away without taking a square root.',
    codeWalkthrough: [
      { line: 'const oc = sub(ray.origin, sphere.center);', note: 'Builds the offset vector oc from the sphere center to the ray start point.' },
      { line: 'const disc = b * b - 4 * a * c;', note: 'Negative means the ray misses the sphere completely.' },
      { line: 'const t0 = (-b - Math.sqrt(disc)) / (2 * a);', note: 'Picks the smaller root first (closest point in front of the ray).' },
    ],
    flip: 'Slide the ray up and down. Watch the sign of the discriminant and the two roots.',
    transfer: {
      question: 'The camera is placed inside the ball and fires outward. The quadratic has two roots. What are their signs?',
      options: ['Both positive', 'One negative, one positive', 'Both negative'],
      answer: 1,
      explain: 'From inside, one crossing lies behind the camera (negative t) and one ahead (positive t). That is why the code checks t > tMin on each root in turn.',
    },
    takeaway: {
      summary: 'Ray-sphere intersection reduces to checking the sign of b² − 4ac and taking the smallest positive root t > tMin.',
      next: 'Once we know where a ray hits, how do we shade the surface bright toward the sun and dark on the back side?',
    },
  },
  {
    id: 3,
    act: 'Act I · Lesson 3 of 8',
    navLabel: '3 · Sun & Shadows',
    title: 'Normals, the cosine law and shadow rays',
    subtitle: 'Why surfaces facing the sun shine brightest—and why vectors must have length 1.',
    hook: [
      'A <b>normal</b> is the direction pointing straight out of a surface. For a ball it is the line from the centre through the hit point, scaled to length 1.',
      'That second ray toward the sun is a <b>shadow ray</b>. Brightness follows one rule: the <b>dot product</b> (component-wise multiply-and-sum) of the normal and the sun direction, clamped at 0 (negatives set to 0). Two unit vectors (length 1) dotted give the cosine of the angle between them.',
    ],
    teach: `<p>Picture holding a solar panel outside. Point it straight at the sun (<code>0°</code> angle) and it catches 100% of the beam. Tilt it <code>60°</code> sideways and the sun's rays spread over twice as much area, cutting brightness in half (<code>cos 60° = 0.5</code>).</p>
<p>Tilt it past <code>90°</code> onto the shady back side of the ball and the cosine turns negative. Real light cannot subtract brightness, so we clamp negatives to <code>0</code> with <code>Math.max(0, ...)</code>.</p>
<p>In 3D code, you never even call <code>cos()</code>! If both the surface <strong>normal</strong> <code>n</code> and sun direction <code>l</code> are scaled to length <code>1</code> (normalized), their dot product <code>n.x*l.x + n.y*l.y + n.z*l.z</code> equals <code>cos(angle)</code> automatically. Finally, a <strong>shadow ray</strong> checks whether anything blocks the sun.</p>`,
    worked: {
      title: 'Worked Example: Computing Brightness at Three Angles',
      steps: [
        'At the top of the ball, surface normal points straight up: <code>n = (0, 1, 0)</code> (length <code>1</code>).',
        'Sun directly overhead (<code>0°</code>): <code>l = (0, 1, 0)</code>. Dot product <code>0×0 + 1×1 + 0×0 = 1.00</code> (full brightness).',
        'Sun tilted <code>60°</code> sideways: <code>l = (0.866, 0.5, 0)</code>. Dot product <code>n · l = 0.50</code> (50% brightness).',
        'Sun below the horizon at <code>120°</code>: <code>n · l = -0.50</code>, clamped by <code>Math.max(0, -0.5)</code> to <code>0.00</code> (plus shadow ray check for cast shadows on the floor).',
      ],
      result: 'Matte (Lambert) shading is literally two lines: dot(n, l) clamped at 0, multiplied by 1 if the shadow ray sees the sun or 0 if blocked.',
    },
    labIntro: 'Sweep the sun around the sky and toggle shadow rays on and off to separate surface tilt shading from cast shadows.',
    labSteps: [
      'Set <strong>Sun angle from the normal</strong> to <code>0°</code> and confirm brightness reads <code>1.00</code>.',
      'Drag to <code>60°</code> (brightness drops to <code>0.50</code>) and past <code>90°</code> (clamps flat at <code>0.00</code>).',
      'Return the sun to <code>30°</code> and flip <strong>Shadow rays</strong> Off vs. On to watch the floor shadow under the ball appear and disappear.',
    ],
    predict: {
      question: 'The sun is 60° away from the normal. Brightness is between 0 and 1. What is it?',
      options: ['0.87', '0.5', '0.33'],
      answer: 1,
      reveal: 'cos 60° = 0.5. Surfaces facing the sun get 1. Surfaces at 90° get 0. Anything past 90° would be negative, which the clamp turns into 0.',
    },
    interactive: 'lambert',
    code: [
      'const n = normalize(sub(hitPoint, sphere.center));',
      'const brightness = Math.max(0, dot(n, sunDir));',
      'const lit = litBySun(scene, hitPoint) ? 1 : 0;   // shadow ray',
      'colour = scale(ballColour, ambient + brightness * lit);',
    ],
    codeNote: 'Both <code>n</code> and <code>sunDir</code> must be unit vectors (length <code>1</code>) so their dot product stays in <code>[-1, +1]</code>. <code>ambient</code> adds baseline room fill light so shadows are not pitch black.',
    codeWalkthrough: [
      { line: 'const n = normalize(sub(hitPoint, sphere.center));', note: 'Divides by radius so the outward surface arrow has exact length 1.' },
      { line: 'const brightness = Math.max(0, dot(n, sunDir));', note: 'Computes cos(angle) and clamps negatives to 0 on back-facing sides.' },
      { line: 'colour = scale(ballColour, ambient + brightness * lit);', note: 'Adds baseline room fill light (ambient) plus direct sunlight when the shadow ray is unblocked.' },
    ],
    flip: 'Drag the sun around. Then turn shadow rays off and watch the floor under the ball.',
    transfer: {
      question: 'You forget to normalize the normal, and the ball has radius 2. What happens to the lit side?',
      options: ['Nothing changes', 'It is twice as bright, and clips to white', 'It goes black'],
      answer: 1,
      explain: 'An unnormalized normal has length 2, so the dot product doubles. Normalize first; the cosine law only works with unit vectors.',
    },
    takeaway: {
      summary: 'Matte shading combines unit-normal cosine brightness with a shadow ray check toward the light.',
      next: 'Matte clay scatters light everywhere. What happens when a surface acts like chrome or polished plastic?',
    },
  },
  {
    id: 4,
    act: 'Act II · Lesson 4 of 8',
    navLabel: '4 · Mirrors',
    title: 'Highlights and mirror bounces',
    subtitle: 'How one recursive ray call turns any triangle or sphere into a crisp mirror.',
    hook: [
      'A <b>highlight</b> is the bright spot where the sun reflects off a shiny surface. It depends on where you look from, not just where the sun is.',
      'A <b>mirror</b> ball does not have a colour of its own. When a ray hits it, the code fires a new ray in the reflected direction and uses whatever that ray sees. Each new ray is one <b>bounce</b>. The limit is <code>maxDepth</code>.',
    ],
    teach: `<p>Unlike matte paint, a mirror does not have a color of its own—it steals its color from whatever sits in the reflected direction. To compute that reflected arrow, take the incoming ray direction <code>d</code> and flip only the piece pointing into the surface: <code>d - 2 * dot(d, n) * n</code>.</p>
<p>Then call the exact same <code>shade()</code> function recursively on that reflected ray! Each bounce increments <code>depth</code> by <code>1</code>. Without a cap <code>maxDepth</code>, two facing mirrors would bounce forever and freeze your browser.</p>
<p>Plastic and painted surfaces sit in between: they have a matte base color plus a glossy <strong>highlight</strong> where the halfway arrow between the sun and camera lines up with the surface normal. Higher <code>shininess</code> exponents shrink that highlight into a razor-sharp glint.</p>`,
    worked: {
      title: 'Worked Example: Tracing Bounces Between Two Facing Mirrors',
      steps: [
        'Ray hits Mirror A at <code>depth = 0</code>. With <code>maxDepth = 1</code>, <code>0 &lt; 1</code> is true, so it fires Bounce #1 toward Mirror B.',
        'Bounce #1 arrives at Mirror B with <code>depth = 1</code>. Check <code>depth &lt; maxDepth</code>: <code>1 &lt; 1</code> is false!',
        'Mirror B refuses to bounce again and falls through to plain background shading (the sky color).',
        'Result: Mirror A shows Mirror B as a sky-colored ball. Raise <code>maxDepth</code> to <code>3</code> and Mirror A shows Mirror B reflecting Mirror A reflecting the room.',
      ],
      result: 'maxDepth caps recursion cleanly: depth 0 disables mirrors, depth 1 shows one reflection layer, depth 3+ reveals nested mirror tunnels.',
    },
    labIntro: 'Step maxDepth from 0 to 5 to watch nested reflections appear inside the mirrors, and sweep shininess to tighten the red ball highlight.',
    labSteps: [
      'Drag <strong>maxDepth</strong> down to <code>0</code>: both mirror balls turn flat gray with zero reflections.',
      'Set <strong>maxDepth</strong> to <code>1</code>: the big mirror reflects the small mirror, which appears blank sky-colored inside.',
      'Slide <strong>maxDepth</strong> up to <code>4</code> and adjust <strong>shininess</strong> from <code>16</code> to <code>256</code> to watch the highlight shrink.',
    ],
    predict: {
      question: 'Two mirror balls face each other. maxDepth = 1. What does the mirror show in the reflection of the other mirror?',
      options: ['An endless tunnel', 'Black', 'The sky colour'],
      answer: 2,
      reveal: 'After the last allowed bounce, the code stops bouncing and treats the mirror like a plain surface, which here falls through to the sky. With a tiny depth, mirrors reflect only one layer.',
    },
    interactive: 'mirror',
    code: [
      'const reflected = sub(d, scale(n, 2 * dot(d, n)));',
      'if (m.kind === "mirror" && depth < maxDepth) {',
      '  return shade(scene, ray(hitPoint, reflected), depth + 1);',
      '}',
      'const h = normalize(add(sunDir, toCamera));           // halfway vector',
      'highlight = Math.pow(Math.max(0, dot(n, h)), shininess);',
    ],
    codeNote: 'Recursion stops cleanly once <code>depth === maxDepth</code> so two facing mirrors never loop forever.',
    codeWalkthrough: [
      { line: 'const reflected = sub(d, scale(n, 2 * dot(d, n)));', note: 'Mirrors incoming direction d across surface normal n.' },
      { line: 'highlight = Math.pow(Math.max(0, dot(n, h)), shininess);', note: 'Higher powers crush off-center angles, shrinking the shiny spot.' },
    ],
    flip: 'Slide maxDepth from 0 to 4 and watch the mirror. Slide shininess to see the spot shrink.',
    transfer: {
      question: 'Shininess goes from 16 to 256. The highlight becomes…',
      options: ['Larger and softer', 'Smaller and sharper', 'Brighter overall'],
      answer: 1,
      explain: 'A higher power punishes any angle away from the perfect reflection, so the spot shrinks. The peak stays at 1.',
    },
    takeaway: {
      summary: 'Mirrors recurse with a reflected ray up to maxDepth, while glossy highlights tighten as the Blinn-Phong exponent grows.',
      next: 'Mirrors bounce light away. What happens when light travels through a clear glass sphere instead?',
    },
  },
  {
    id: 5,
    act: 'Act II · Lesson 5 of 8',
    navLabel: '5 · Glass & Fresnel',
    title: 'Glass, Snell and Fresnel',
    subtitle: 'Why glass looks clear head-on, turns mirror-like at grazing edges, and traps steep rays inside.',
    hook: [
      'Light bends when it enters glass. <b>Snell\'s law</b> gives the bent direction from one number, the <b>index of refraction</b> (<b>IOR</b>): how much slower light moves in the material. Air is 1.0, glass about 1.5, diamond 2.4.',
      'Glass also reflects. That split between reflected and bent light, called the <b>Fresnel</b> effect, changes with angle. <b>Schlick\'s formula</b> approximates it with one line using <code>eta</code>, the index ratio (from / to).',
    ],
    teach: `<p>Look straight down into a clear shop window and you see right through it—only about <strong>4%</strong> of light reflects back at you. Walk sideways until you view the same glass at a shallow grazing angle and it turns into a shiny mirror reflecting nearly <strong>100%</strong> of the street!</p>
<p>That angle-dependent split between reflection and transmission is the <strong>Fresnel</strong> effect. <strong>Schlick's formula</strong> computes it fast: start from the head-on reflection fraction <code>r0 = ((1 - IOR) / (1 + IOR))²</code> and climb steeply toward <code>1</code> as the angle approaches <code>90°</code>.</p>
<p>For the light that enters, <strong>Snell's law</strong> bends the ray toward the normal when slowing down (air → glass, <code>eta = 1 / 1.5</code>) and away from the normal when speeding back up (glass → air, <code>eta = 1.5</code>). When an inside ray hits too steeply, <code>sin²(exit) &gt; 1</code> has no real angle—creating <strong>total internal reflection</strong> (the sparkle inside diamonds).</p>`,
    worked: {
      title: 'Worked Example: Head-On Glass Reflection vs. Steep Exit Trap',
      steps: [
        'For glass with <code>IOR = 1.5</code>, head-on reflectance is <code>r0 = ((1 - 1.5) / (1 + 1.5))² = (-0.5 / 2.5)² = (-0.2)² = 0.04</code> (only <strong>4%</strong> reflects).',
        'Tilt your viewing angle to <code>80°</code> (grazing edge): <code>(1 - cos 80°)⁵ ≈ 0.39</code>, pushing reflectance up above <strong>41%</strong> (and <code>100%</code> at <code>90°</code>).',
        'Now trace a ray <em>inside</em> glass hitting the exit wall at <code>60°</code>: <code>eta = 1.5</code>, so <code>sin(exit) = 1.5 × sin(60°) = 1.5 × 0.866 = 1.30</code>.',
        'Because sine can never exceed <code>1.0</code>, no exit ray exists! The ray bounces 100% back inside the glass (total internal reflection).',
      ],
      result: 'Schlick blends reflection and refraction smoothly by angle, and Snell triggers total internal reflection whenever sin²T > 1.',
    },
    labIntro: 'Sweep the glass Index of Refraction (IOR) and viewing angle to watch the Schlick reflectance curve and rendered glass ball update together.',
    labSteps: [
      'At <code>IOR = 1.50</code> and <code>0°</code>, confirm <code>r0 = 4.0%</code>—almost completely see-through in the center.',
      'Drag <strong>Viewing angle</strong> past <code>75°</code> and watch the curve shoot up toward <code>100%</code> (bright rim on the ball).',
      'Toggle <strong>Fresnel split</strong> Off vs. On to see how flat glass looks without grazing rim reflections.',
    ],
    predict: {
      question: 'You look straight down at a glass pane with IOR 1.5. What fraction of light reflects?',
      options: ['About 4%', 'About 50%', 'About 90%'],
      answer: 0,
      reveal: 'r0 = ((1 − 1.5)/(1 + 1.5))² = 0.04. Head-on, glass is almost clear. Near a grazing angle the term (1 − cos)⁵ takes over and the reflection climbs toward 100%.',
    },
    interactive: 'glass',
    code: [
      'const cosI = -dot(d, n), eta = outside ? 1 / ior : ior;',
      'const sin2T = eta * eta * (1 - cosI * cosI);',
      'if (sin2T > 1) return null;                    // total internal reflection',
      'const bent = add(scale(d, eta), scale(n, eta * cosI - Math.sqrt(1 - sin2T)));',
      'let r0 = ((1 - ior) / (1 + ior)) ** 2;',
      'const reflectance = r0 + (1 - r0) * (1 - cosI) ** 5;',
    ],
    codeNote: 'When <code>refract()</code> returns <code>null</code>, the shader uses the reflected direction 100% of the time.',
    codeWalkthrough: [
      { line: 'if (sin2T > 1) return null;', note: 'Catches total internal reflection when a ray inside glass tries to exit steeper than the critical angle.' },
      { line: 'const reflectance = r0 + (1 - r0) * (1 - cosI) ** 5;', note: 'Schlick approximation: 4% head-on for glass, climbing rapidly to 100% at grazing edges.' },
    ],
    flip: 'Slide the IOR and the viewing angle. Watch the reflectance curve and the glass ball together.',
    transfer: {
      question: 'A ray inside glass (IOR 1.5) reaches the surface at 60° from the normal. sin 60° × 1.5 = 1.3. What happens?',
      options: ['It bends out at a wider angle', 'It cannot leave: total internal reflection', 'It passes straight through'],
      answer: 1,
      explain: 'Snell needs sin of the exit angle ≤ 1. Here it would be 1.3, so refract() returns null and all the light reflects back inside.',
    },
    takeaway: {
      summary: 'Realistic glass combines Snell bending, total internal reflection inside steep walls, and Schlick Fresnel rim reflections.',
      next: 'Spheres are easy, but real games and films use thousands or millions of triangles. Why does naive ray tracing grind to a halt?',
    },
  },
  {
    id: 6,
    act: 'Act III · Lesson 6 of 8',
    navLabel: '6 · Box Shortcut',
    title: 'Why brute force dies at 1,000 triangles',
    subtitle: 'How a 6-wall box test skips thousands of triangles—and the NaN trap hiding on axis-aligned rays.',
    hook: [
      'Real models are made of <b>triangles</b>. With no shortcut, every ray tests every triangle. One ray against 1,000 triangles is 1,000 tests. A small image fires tens of thousands of rays, each with a shadow ray on top.',
      'The shortcut is a cheap test first. An <b>AABB</b> is a box aligned with the x, y, z axes. If a ray misses the box, it misses everything inside.',
    ],
    teach: `<p>Checking 1,000 triangles for every single pixel (plus every shadow ray) multiplies into tens of millions of checks per frame—even for rays pointing at empty sky! Instead, wrap a group of triangles inside a tight <strong>AABB</strong> (Axis-Aligned Bounding Box).</p>
<p>The fastest AABB check is the <strong>slab method</strong>: picture a box as the overlap of three infinite pairs of parallel walls (left/right along <code>x</code>, bottom/top along <code>y</code>, front/back along <code>z</code>). A ray hits the box if and only if the time interval inside all three wall pairs overlaps (<code>t0 &lt;= t1</code>).</p>
<p>To go fast, precompute <code>invDir = 1 / dir</code> once per ray so wall checks use multiplication instead of division. Watch out for one subtle trap: when a ray flies parallel to an axis (<code>dir.y = 0</code>), <code>invDir.y = Infinity</code>. If the ray also grazes the exact wall (<code>box.max.y - origin.y = 0</code>), JavaScript computes <code>0 * Infinity = NaN</code>—and textbook <code>Math.max(t0, NaN)</code> poisons the whole result with <code>NaN</code>!</p>`,
    worked: {
      title: 'Worked Example: Grazing a Unit Box Face (0 × Infinity = NaN)',
      steps: [
        'Box spans <code>[0, 1]</code> on every axis. Ray starts on the top edge at <code>(0, 1, 0.5)</code> pointing right <code>dir = (1, 0, 0)</code>.',
        'Precompute inverse direction: <code>invDir = (1, Infinity, Infinity)</code>.',
        'Test the <code>y</code> slab: <code>tNear = (0 - 1) × Infinity = -Infinity</code>, and <code>tFar = (1 - 1) × Infinity = 0 × Infinity = NaN</code>.',
        '<code>Math.min(t1, NaN)</code> returns <code>NaN</code>, falsely reporting a miss! By contrast, <code>if (tFar &lt; t1)</code> evaluates <code>NaN &lt; t1</code> as <code>false</code>, safely ignoring the <code>NaN</code> and keeping the hit.',
      ],
      result: 'Replacing Math.max/Math.min with explicit < and > comparisons makes the slab test NaN-safe with zero extra branches.',
    },
    labIntro: 'Drag the triangle count from 10 to 1,500 to feel brute-force render times climb, then toggle the NaN comparison guard on an axis-grazing ray.',
    labSteps: [
      'Slide <strong>Triangle count</strong> from <code>100</code> up to <code>1500</code> and watch total triangle tests jump into the tens of millions.',
      'Below the divider, notice <strong>textbook max/min</strong> turns <code>0 × ∞ = NaN</code> into <code>MISS (wrong)</code>.',
      'Click <strong>NaN guard</strong> to switch to <code>if (tNear &gt; t0)</code> and watch the grazing ray immediately recover <code>HIT</code>.',
    ],
    predict: {
      question: 'The box test uses invDir = 1 / dir. The ray runs exactly along x, so dir.y = 0 and invDir.y = Infinity. The ray starts exactly on the box\'s y face. What does (min.y − origin.y) × invDir.y give?',
      options: ['Infinity', '0', 'NaN'],
      answer: 2,
      reveal: '0 × Infinity is NaN. Textbook <code>Math.max(t0, NaN)</code> returns NaN, every comparison with NaN is false, and the ray reports a miss on its own box. Plain <code>if (tNear &gt; t0)</code> ignores NaN. A ray lying in a triangle\'s own plane is the mirror case: its flat box says hit, yet the triangle test sees a zero determinant and reports a miss.',
    },
    interactive: 'brute',
    code: [
      'for (const k of ["x", "y", "z"]) {',
      '  let tNear = (box.min[k] - o[k]) * invDir[k];',
      '  let tFar  = (box.max[k] - o[k]) * invDir[k];',
      '  if (tNear > tFar) [tNear, tFar] = [tFar, tNear];',
      '  if (tNear > t0) t0 = tNear;   if (tFar < t1) t1 = tFar;   // NaN-safe',
      '  if (t1 < t0) return null; }',
    ],
    codeNote: 'Because any comparison with <code>NaN</code> is <code>false</code>, <code>if (tNear &gt; t0)</code> leaves <code>t0</code> untouched instead of poisoning it.',
    codeWalkthrough: [
      { line: 'let tNear = (box.min[k] - o[k]) * invDir[k];', note: 'Finds when the ray crosses the min wall on axis k using fast multiplication.' },
      { line: 'if (tNear > t0) t0 = tNear; if (tFar < t1) t1 = tFar;', note: 'NaN-safe interval tightening: ignores NaN on exact edge grazes.' },
    ],
    flip: 'Raise the triangle count and watch tests per ray. Then toggle the NaN guard on the edge case.',
    transfer: {
      question: 'A ray starts inside a box and points along +x. On the x axis, what are the signs of tNear and tFar?',
      options: ['Both positive', 'tNear negative, tFar positive', 'Both negative'],
      answer: 1,
      explain: 'The near face is behind the start point and the far face ahead. The interval still overlaps the others, so a ray that starts inside a box counts as hitting it.',
    },
    takeaway: {
      summary: 'A NaN-safe AABB slab test filters empty space fast—but one box around 1,000 triangles still forces every hitting ray to test all 1,000.',
      next: 'How do we nest boxes inside boxes so a ray narrows 1,000 triangles down to 2 in a dozen steps?',
    },
  },
  {
    id: 7,
    act: 'Act III · Lesson 7 of 8',
    navLabel: '7 · BVH Tree',
    title: 'Building a BVH tree',
    subtitle: 'Nesting boxes inside boxes to turn 1,000 triangle tests per ray into ~50 cheap box checks.',
    hook: [
      'One box around everything still makes a ray test every triangle once it enters. The cure is boxes inside boxes: a <b>bounding volume hierarchy</b> (<b>BVH</b>). Each node is a box. A node with children splits its triangles into two smaller boxes. A node with no children, a <b>leaf</b>, holds a few triangles.',
      'Where to cut? <b>Midpoint</b> cuts the longest axis in half. The <b>surface area heuristic</b> (<b>SAH</b>) tries several cuts and picks the first axis/cut with strictly lowest cost (box area × triangle count summed across sides). Ties keep the earlier cut (x, then y, then z), and any zero-width axis is skipped.',
    ],
    teach: `<p>Instead of one giant crate around the whole room, put two medium crates inside it, then two smaller crates inside each of those, repeating until each tiny <strong>leaf</strong> crate holds only 2 triangles. That tree of nested boxes is a <strong>BVH</strong>.</p>
<p>When a ray arrives, it tests the big root crate first. If it misses, it stops immediately. If it hits, it peeks into the left and right child crates—skipping any branch whose box it misses entirely. Out of 1,000 triangles, a single ray usually enters only a small handful of boxes along its path.</p>
<p>How should we choose each split? Splitting blindly at the geometric <strong>midpoint</strong> works when triangles are spread evenly, yet leaves huge bloated boxes when triangles cluster on one side. The <strong>Surface Area Heuristic (SAH)</strong> scores candidate cuts by <code>surfaceArea × triangleCount</code> because a box's surface area directly measures how likely a random ray is to hit it!</p>`,
    worked: {
      title: 'Worked Example: Brute Force vs. Balanced 1,000-Triangle BVH',
      steps: [
        'With <code>1,000</code> triangles and leaf size <code>2</code>, a balanced binary tree has <code>~500</code> leaves and depth <code>log₂(500) ≈ 9–11</code> levels.',
        'At each level the ray tests <code>2</code> child boxes. It usually enters 1 child and skips the sibling—occasionally clipping both.',
        'Total work along the path: roughly <code>50–100</code> fast AABB checks and only <code>2–6</code> triangle tests (vs. <code>1,000</code> triangle tests for brute force).',
        'SAH prefers tight boxes around dense clusters plus big empty gaps, slashing ray work far more than blind midpoint splits.',
      ],
      result: 'Every pixel matches brute-force rendering bit-for-bit while cutting triangle work by 10x–50x (and 1,000x+ on large scenes).',
    },
    labIntro: 'Step through the BVH tree build box by box, sweep the ray in 2D or 3D, and compare SAH vs. Midpoint splits against brute force.',
    labSteps: [
      'Drag <strong>Build step</strong> from <code>0</code> upward to watch the root box recursively split into tighter blue inner boxes and green leaves.',
      'Drag the <strong>Ray direction</strong> slider (or drag in the 3D viewport) and compare <code>brute force triangle tests</code> vs. <code>tree box tests</code>.',
      'Toggle <strong>SAH</strong> vs. <strong>Midpoint</strong> at <code>1000</code> triangles and verify <code>same hit: yes</code> with a fraction of the tests.',
    ],
    predict: {
      question: '1,000 triangles, leaves of 2, a balanced tree. About how many boxes does a ray that hits one triangle test?',
      options: ['About 1,000', 'About 50 to 100', 'About 2'],
      answer: 1,
      reveal: 'A balanced tree over 1,000 items is 10 to 12 levels deep. A ray walks down one path, peeking into siblings whose boxes it clips. About 50 to 100 box tests replace a thousand triangle tests.',
    },
    interactive: 'bvh',
    code: [
      'function build(items, depth) {',
      '  const box = union(items.map(boxOf));',
      '  if (items.length <= 2) return leaf(box, items);',
      '  const { left, right } = sahSplit(items, box);   // or midpointSplit',
      '  return node(box, build(left, depth + 1), build(right, depth + 1));',
      '}',
    ],
    codeNote: 'The tree never changes the answer—it only skips boxes a ray cannot possibly hit.',
    codeWalkthrough: [
      { line: 'if (items.length <= 2) return leaf(box, items);', note: 'Stops splitting once a box holds at most 2 triangles.' },
      { line: 'const { left, right } = sahSplit(items, box);', note: 'Chooses the cut that minimizes area × count across the two child boxes.' },
    ],
    flip: 'Step through the build. Switch midpoint ↔ SAH. Move the ray and compare box tests to brute-force triangle tests.',
    transfer: {
      question: 'All 1,000 triangles are stacked at almost the same spot, so every child box overlaps every other. What happens to the ray count?',
      options: ['Still about 50 to 100 tests', 'Close to brute force: the boxes stop cutting anything away', 'Zero tests'],
      answer: 1,
      explain: 'A box only helps when a ray can miss it. Overlapping boxes let the ray through everywhere. A tree is as good as its cuts.',
    },
    takeaway: {
      summary: 'A BVH wraps geometry in a tree of tight boxes scored by surface area (SAH), pruning away 90–99% of empty space.',
      next: 'Our raytracer is fast and physically accurate—yet look closely at the ball edges. Why are they still jagged staircases?',
    },
  },
  {
    id: 8,
    act: 'Act III · Lesson 8 of 8',
    navLabel: '8 · Antialiasing',
    title: 'Antialiasing and Monte Carlo convergence',
    subtitle: 'Why 1 ray per pixel draws jagged edges—and how stratified sampling smooths them cleanly.',
    hook: [
      'One ray per pixel asks the colour at one exact point. Along the ball\'s edge, a pixel that is half ball and half sky comes out all one or all the other: jagged stairs, called <b>aliasing</b>.',
      'The fix is to average several rays per pixel at different spots inside it. Picking spots at random is <b>Monte Carlo</b> sampling, and steady <b>convergence</b> toward the exact colour follows the sample count. <b>Stratified</b> sampling splits the pixel into a grid and jitters one sample inside each cell, so no region is left empty.',
    ],
    teach: `<p>Every pixel is actually a tiny square window, not an infinitely thin needle. Firing just one ray through the exact dead center <code>(0.5, 0.5)</code> forces an edge pixel to be either 100% red ball or 100% blue sky—creating ugly staircase jaggies called <strong>aliasing</strong>.</p>
<p>If instead we shoot <code>N</code> rays spread across each pixel square and average their colors, a pixel covered 40% by the ball blends smoothly to 40% red + 60% sky. Picking those spots randomly is <strong>Monte Carlo</strong> sampling.</p>
<p>Plain random points sometimes clump together by bad luck, leaving blind spots. <strong>Stratified sampling</strong> fixes that by dividing the pixel into a neat <code>√N × √N</code> sub-grid (like <code>4 × 4</code> for 16 samples) and putting one jittered ray inside every single sub-cell—cutting noise faster for the same render budget.</p>`,
    worked: {
      title: 'Worked Example: Error Scaling & Seeded Reproducibility',
      steps: [
        'Monte Carlo averaging noise shrinks with <code>1 / √N</code>, where <code>N</code> is the sample count per pixel.',
        'Increasing from <code>4</code> samples to <code>16</code> samples multiplies <code>N</code> by <code>4×</code>, which cuts error by <code>√4 = 2×</code>.',
        'With <strong>Stratified</strong> <code>4 × 4</code> sampling, every <code>0.25 × 0.25</code> quadrant inside the pixel gets exactly one sample—eliminating clumps.',
        'Using a deterministic seeded generator (<code>seed = 1</code>) guarantees two runs produce identical pixels to the last bit so automated tests can verify every change.',
      ],
      result: 'Averaging 16 stratified samples per pixel turns jagged pixel stairs into smooth edges while staying 100% deterministic.',
    },
    labIntro: 'Compare 1, 4, and 16 samples per pixel across center, random, and stratified modes against a 64-sample ground-truth reference.',
    labSteps: [
      'Start at <code>1</code> sample (<code>pixel centre</code>) and zoom your eyes onto the curved silhouette of the red ball—notice the stair-stepped jaggies.',
      'Switch to <strong>random</strong> and step samples from <code>4</code> to <code>16</code>: watch the mean error drop roughly in half.',
      'Keep <code>16</code> samples and switch <strong>random → stratified</strong> to see the error drop even lower at the exact same sample count.',
    ],
    predict: {
      question: 'Going from 4 random samples to 16 cuts the error by…',
      options: ['4×', '2×', '16×'],
      answer: 1,
      reveal: 'Random averaging shrinks error with the square root of the sample count. 4× the samples halves the noise. Stratified samples do better than plain random for the same count because they never clump.',
    },
    interactive: 'aa',
    code: [
      'for (const [sx, sy] of sampleOffsets(mode, samples, rnd)) {',
      '  acc = add(acc, shade(scene, cameraRay(cam, x, y, w, h, sx, sy)));',
      '}',
      'pixel = scale(acc, 1 / offsets.length);',
      '// stratified: [(i + rnd()) / n, (j + rnd()) / n] per grid cell',
    ],
    codeNote: 'Averaging jittered sub-pixel rays replaces hard binary edges with smooth partial coverage.',
    codeWalkthrough: [
      { line: 'for (const [sx, sy] of sampleOffsets(mode, samples, rnd))', note: 'Generates sub-pixel offsets inside [0, 1) × [0, 1) for each pixel.' },
      { line: '// stratified: [(i + rnd()) / n, (j + rnd()) / n]', note: 'Places one jittered ray inside each sub-cell so samples never clump.' },
    ],
    flip: 'Change the sample count and the sampling mode. The number is the mean difference from a 64-sample reference.',
    transfer: {
      question: 'Two runs of the random sampler use the same seed. The images are…',
      options: ['Slightly different, randomness is random', 'Identical to the last bit', 'Identical only at 1 sample'],
      answer: 1,
      explain: 'The random numbers come from a seeded generator. Same seed, same sequence, same picture. That is what makes a renderer testable.',
    },
    takeaway: {
      summary: 'Stratified Monte Carlo sampling inside each pixel eliminates stair-step aliasing and converges predictably while remaining bit-reproducible via seeds.',
      next: 'You now have every piece of a real raytracer: primary rays, shadows, mirrors, Fresnel glass, NaN-safe AABB slabs, SAH BVH trees, and stratified antialiasing.',
    },
  },
];
