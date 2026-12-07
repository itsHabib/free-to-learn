// lessons.js — From-zero visual primer + 10 progressive Post-Quantum Cryptography chapters.
// Every code line in lessons[i].code is <= 44 chars so a 390px phone screen shows it whole.

export const startHere = {
  id: 'start-here',
  navLabel: '0 · Start Here: What & Why',
  title: 'What Is Post-Quantum Cryptography, and Why Does Anyone Care Now?',
  subtitle: 'A 3-minute, zero-jargon guide to internet padlocks, quantum waves, and why Apple, Signal, and Chrome switched early.',
  wifiStages: [
    {
      id: 'problem',
      label: '1. Public Wi-Fi Problem',
      title: 'Everyone in the café can hear the airwaves',
      body: 'When your phone opens a bank app on coffee-shop Wi-Fi, every radio packet flies through the air. Anyone nearby with a laptop can record those packets. You and the bank have never met in person to whisper a shared password beforehand.',
      badge: 'Problem: How do two strangers agree on a secret key in public?',
    },
    {
      id: 'handshake',
      label: '2. Public Handshake Lock',
      title: 'A one-way math trap agrees on a key in public',
      body: 'To solve this, your phone and the bank run a public handshake (historically RSA or Diffie-Hellman). Think of mixing paint colors in public: easy to mix together, nearly impossible to un-mix back into the secret starter colors—until a future quantum computer finds the hidden shortcut.',
      badge: 'Danger: Future quantum computers break today’s handshake math.',
    },
    {
      id: 'aes',
      label: '3. Fast Shared Blender (AES)',
      title: 'Once both sides share a key, AES-256 scrambles the data',
      body: 'After the handshake creates a shared 256-bit secret key, both sides switch to symmetric encryption (AES-256) (meaning both sides lock and unlock with the exact same key). AES scrambles gigabytes per second into pure chaos. Because AES has zero repeating number loops, quantum wave tricks do not break it.',
      badge: 'Safe: AES-256 stays strong even after quantum computers arrive.',
    },
    {
      id: 'sig',
      label: '4. Digital ID Badge',
      title: 'Digital signatures prove you are talking to your real bank',
      body: 'A key handshake alone does not prove who is at the other end of the Wi-Fi. Your bank also signs the handshake with a digital signature—a mathematical ID badge that anyone can verify with a public key, yet only the bank’s secret key can stamp.',
      badge: 'Note: Handshakes need upgrading now; signatures protect live connections when quantum arrives.',
    },
  ],
  harvestScenarios: [
    {
      id: 'otp',
      label: 'One-Time Login Code',
      shelfYears: 0.01,
      shelfText: '1 minute',
      note: 'Expires almost immediately after you log in.',
    },
    {
      id: 'strategy',
      label: 'Company Strategy Doc',
      shelfYears: 5,
      shelfText: '5 years',
      note: 'Confidential company buyout plans, product roadmaps, or pricing models.',
    },
    {
      id: 'messages',
      label: 'Private Messages & Legal Files',
      shelfYears: 15,
      shelfText: '15 years',
      note: 'Personal chats (iMessage, Signal), whistleblower sources, contracts.',
    },
    {
      id: 'medical',
      label: 'Medical & Genetic Records',
      shelfYears: 50,
      shelfText: '50 years',
      note: 'Your DNA and health history stay sensitive for your whole lifetime.',
    },
  ],
  acts: [
    {
      kicker: 'Act I · Chapters 1–4',
      title: 'Why Old Locks Break & How Noisy Grids Work',
      desc: 'Watch a quantum wave filter crack a toy RSA clock while failing on AES-256, see how ±1 noise wrecks equation solvers, compare good vs. skewed grids in 3D, and speed up math 256x.',
    },
    {
      kicker: 'Act II · Chapters 5–8',
      title: 'The US Standards Inside Phones & Servers',
      desc: 'Round noisy numbers on a 3,329-step clock (ML-KEM, post-quantum key exchange), block active error-probing attacks, and sign messages safely (ML-DSA lattice signatures and SLH-DSA hash-ladder backup).',
    },
    {
      kicker: 'Act III · Chapters 9–10',
      title: 'Internet Packets & Your Hybrid Channel',
      desc: 'Fit keys inside one 1,460-byte TCP (internet data packet) message, combine classic + post-quantum locks into one hybrid TLS (HTTPS padlock handshake) channel, and run 65 automated tests.',
    },
  ],
};

export const lessons = [
  {
    id: 'quantum-cycles',
    lab: 'quantum-cycles',
    act: 'Act I · Lesson 1 of 10',
    navLabel: '1 · Quantum Waves',
    title: '1. How Quantum Waves Crack Old Locks (and Why AES Survives)',
    subtitle: 'See why repeating clock arithmetic leaks keys to quantum wave interference—while chaotic bit blenders stay safe.',
    teach: `<p>Every encrypted connection uses two separate tools. First, a <strong>key exchange</strong> (such as <strong>RSA</strong> or <strong>Diffie-Hellman (DH)</strong>) lets two strangers agree on a shared secret over public Wi-Fi. Then a <strong>symmetric cipher</strong> (such as <code>AES-256</code>) uses that shared key to scramble your actual messages into unreadable bytes.</p>
<p>Older key exchanges are built out of <strong>modular arithmetic</strong>—calculating remainders around a number clock of size <code>N</code>, written <code>mod N</code>. When you multiply a number <code>a</code> by itself repeatedly around a clock (<code>a^x mod N</code>, meaning the remainder of <code>a</code> to the power <code>x</code> divided by <code>N</code>), the sequence always loops back to <code>1</code> and repeats every <strong>period</strong> <code>r</code> steps.</p>
<p>In 1994, Peter Shor proved that a future quantum computer can feed <code>a^x mod N</code> into a <strong>Quantum Fourier Transform (QFT)</strong>—a quantum wave-interference filter that spots repeating rhythms. Wrong guesses cancel out like colliding ocean waves, while whole-number multiples <code>k = 1, 2, 3...</code> of the loop frequency <code>k/r</code> spike upward. In the lab below, the <strong>wave spike ratio</strong> measures the tallest frequency bar divided by the average bar height. Knowing <code>r</code> lets an attacker factor <code>N</code> and recover the secret key.</p>
<p>By contrast, <code>AES-256</code> and <code>SHA-256</code> (a one-way fingerprint scrambler) mix bits with zero repeating cycle. A quantum wave filter sees flat static. The best quantum attack left is <strong>Grover search</strong> (unstructured guessing), which only cuts <code>256</code>-bit strength in half to <code>128</code> bits—still roughly <code>3 × 10^38</code> steps, completely unbreakable.</p>`,
    worked: {
      title: 'Worked Example: Spotting the Hidden Loop on a Tiny 15-Hour Clock',
      steps: [
        'Pick starter base <code>a = 2</code> and clock size <code>N = 15</code>. Start at step <code>x = 0</code>: <code>2^0 mod 15 = 1</code>.',
        'Multiply by <code>2</code> and take the remainder after dividing by <code>15</code>: <code>2^1 = 2</code>, <code>2^2 = 4</code>, <code>2^3 = 8</code>.',
        'Next step: <code>2^4 = 16</code>. Divide <code>16</code> by <code>15</code> and keep the remainder: <code>1</code>. We are right back at the start.',
        'From here it repeats forever: <code>[1, 2, 4, 8, 1, 2, 4, 8, ...]</code>—a clean cycle of length <code>r = 4</code>.',
      ],
      result: 'Because the pattern repeats every 4 steps, a 32-step wave filter (QFT) spikes sharply at multiples k/4 (k = 1, 2, 3, placing spikes at slots 8, 16, 24). Switch to AES-256 output and the spikes vanish.',
    },
    labIntro: 'Compare a repeating clock sequence against chaotic AES-256 output in 3D and on the 2D wave frequency chart.',
    labSteps: [
      'Leave Target System on <strong>Modular Power (RSA/DH)</strong> and observe the repeating bars and tall red QFT spikes.',
      'Switch Parameters to <code>a=2, N=21</code> and count how many steps pass before the sequence returns to <code>1</code>.',
      'Flip Target System to <strong>AES-256 Output</strong> and watch every red frequency spike collapse into flat gray noise.',
    ],
    predict: {
      q: 'Why does Shor’s quantum wave filter (QFT) break RSA key exchange while leaving AES-256 safe?',
      options: [
        'AES-256 uses larger keys than RSA so quantum waves run out of memory',
        'RSA powers repeat in a clean cycle r that quantum waves amplify; AES-256 scrambles bits with no repeating cycle',
        'Quantum computers cannot process numbers smaller than 1,000',
      ],
      answer: 1,
      reveal: 'Modular powers <code>a^x mod N</code> repeat every <code>r</code> steps, so QFT waves align peak-to-peak at frequency <code>k/r</code> and expose factors of <code>N</code>. AES-256 and SHA-256 mix bits with zero repeating cycle, leaving only Grover search (which still needs ~<code>2^128</code> steps).',
    },
    code: [
      '// Shor finds r where a^r = 1 (mod N)',
      'for (let x = 0; x < 32; x++) {',
      '  y[x] = modPow(a, x, N);',
      '}',
      '// QFT spikes at k/r -> factors N!',
    ],
    codeNote: 'This loop generates the sequence fed into the frequency spectrum.',
    codeWalkthrough: [
      { line: 'y[x] = modPow(a, x, N);', note: 'Computes the remainder of a^x divided by N for x = 0..31.' },
      { line: '// QFT spikes at k/r', note: 'Whenever y[x] repeats every r steps, the wave filter spikes at whole multiples k = 1, 2, 3... of 1/r.' },
    ],
    transfer: {
      q: 'New case: Set a = 2 and clock size N = 21. The sequence 2^x mod 21 starts [1, 2, 4, 8, 16, 11, 1, 2...] using a 32-step wave filter (QFT). What is the repeating loop length r, and where do the spikes appear?',
      options: [
        'r = 6, spikes at multiples of 1/6 across the spectrum',
        'r = 4, spikes at multiples of 1/4',
        'No repeating loop exists',
      ],
      answer: 0,
      why: '2^6 = 64 = 3 × 21 + 1, so 2^6 mod 21 = 1 and the loop repeats every 6 steps (r = 6). Any sequence with period 6 places QFT spikes at whole multiples k = 1, 2, 3... of 1/6.',
    },
    takeaway: {
      summary: 'Quantum computers break RSA and Diffie-Hellman because repeating clock cycles let quantum waves interfere into sharp spikes. AES-256 has no cycle, so it survives.',
      next: 'Next, we build a brand-new public lock with zero repeating cycles by adding tiny ±1 noise to simple equations.',
    },
  },
  {
    id: 'lwe-trap',
    lab: 'lwe-trap',
    act: 'Act I · Lesson 2 of 10',
    navLabel: '2 · Noisy Equations',
    title: '2. The Equation-Solver Trap: Why ±1 Noise Stops Attackers',
    subtitle: 'See how adding a tiny ±1 wobble to ordinary linear equations turns high-school algebra into a quantum-resistant puzzle.',
    teach: `<p>If quantum waves exploit repeating cycles, we need a new math trap with <strong>no cycles at all</strong>. The winning idea—used in modern standards inside iMessage, Signal, and Chrome—is called <strong>Learning With Errors (LWE)</strong>.</p>
<p>Start with a public 4×4 table of numbers called a <strong>matrix</strong> <code>A</code>, a hidden 4-number list called a <strong>vector</strong> <code>s</code>, and a 17-hour clock (<strong>modulo prime</strong> <code>q = 17</code>, so every answer wraps into <code>0..16</code>). Throughout this chapter, the words <strong>entry</strong>, <strong>slot</strong>, and <strong>coordinate</strong> all mean one position (0, 1, 2, or 3) in that 4-number list. Without noise, you compute <code>b = A × s mod 17</code>: each row of table <code>A</code> multiplies against list <code>s</code> element by element (<code>row0[0]*s[0] + row0[1]*s[1] + row0[2]*s[2] + row0[3]*s[3] mod 17</code>) to give one output number in <code>b</code>.</p>
<p>With zero noise, any high-school algebra solver—<strong>Gaussian elimination</strong> (row reduction)—can compute the undo matrix (<strong>matrix inverse</strong> <code>A^(-1) mod 17</code>) and recover <code>s</code> in one step.</p>
<p>Now hide the secret by adding a tiny error list <code>e</code> made of just <code>-1, 0, +1</code> before wrapping around the 17-hour clock: <code>b = (A × s + e) mod 17</code>. When an attacker multiplies <code>b</code> by <code>A^(-1) mod 17</code>, that undo matrix contains large, spread-out numbers from <code>0</code> to <code>16</code>. Multiplying tiny <code>±1</code> noise by large undo entries blows up every single position across the entire clock.</p>`,
    worked: {
      title: 'Worked Example: How One +1 Error Spreads Through inv(A)',
      steps: [
        'Each output of <code>A × s mod 17</code> takes one row of <code>A</code> and sums <code>row[0]*s[0] + row[1]*s[1] + row[2]*s[2] + row[3]*s[3] mod 17</code>.',
        'Suppose the true secret list is <code>s = [4, 7, 2, 11]</code>, and Column 0 of the undo matrix <code>inv(A) mod 17</code> is <code>[6, 12, 3, 9]</code>.',
        'If noise is zero (<code>e = [0, 0, 0, 0]</code>), multiplying <code>inv(A) × b</code> cancels <code>A</code> cleanly and recovers <code>[4, 7, 2, 11]</code>.',
        'Now nudge just slot 0 of noise to <code>+1</code> (<code>e = [1, 0, 0, 0]</code>). Multiplying <code>inv(A) × b</code> adds <code>1 × [6, 12, 3, 9]</code> to <code>s</code>: slot 0 jumps to <code>(4 + 6) mod 17 = 10</code>, slot 1 jumps to <code>(7 + 12) mod 17 = 2</code>, and all four positions scramble.',
      ],
      result: 'Adding +1 to one equation did not nudge one answer by +1—modular inversion spread that +1 error across all four secret numbers.',
    },
    labIntro: 'Toggle noise e between zero and ±1 wobble, or nudge individual noise slots to watch A^(-1) × e scramble the recovered secret.',
    labSteps: [
      'Start at <code>e = [0, 0, 0, 0]</code> and confirm all 4 green boxes match the true secret <code>[4, 7, 2, 11]</code>.',
      'Click <strong>e[0] +1</strong> just once. Notice all four boxes turn red instead of only slot 0.',
      'Switch Noise Preset to <strong>e = [1,0,-1,1] (±1 LWE)</strong> and inspect how far <code>A^(-1) × e mod 17</code> scatters.',
    ],
    predict: {
      q: 'When you change only the first noise slot e[0] from 0 to +1 and multiply b by A^(-1) mod 17, what happens to the recovered vector?',
      options: [
        'Only entry 0 shifts by +1; the rest stay [7, 2, 11]',
        'Every entry scrambles across 0..16',
        'Gaussian elimination throws a division-by-zero error',
      ],
      answer: 1,
      reveal: 'Because <code>A^(-1) mod 17</code> has large numbers spread across every row, multiplying by <code>e = [1, 0, 0, 0]</code> adds Column 0 of <code>A^(-1)</code> to <code>s</code>, scrambling every position around the 17-hour clock.',
    },
    code: [
      '// LWE: b = (A * s + e) mod 17',
      'const b = vecAddMod(matVec(A, s), e);',
      '// Attacker inverts A:',
      'const guess = matVec(invA, b);',
      '// guess = s + invA * e -> chaos!',
    ],
    codeNote: 'Inverting A works only when e = 0. Any nonzero e multiplies through invA.',
    codeWalkthrough: [
      { line: 'const b = vecAddMod(matVec(A, s), e);', note: 'Multiplies public matrix A by secret s, then adds tiny ±1 noise e mod 17.' },
      { line: 'const guess = matVec(invA, b);', note: 'The attacker multiplies b by A^(-1), which produces s + invA * e mod 17.' },
    ],
    transfer: {
      q: 'New case: Suppose Column 0 of A^(-1) mod 17 is [6, 12, 3, 9]. If secret s = [4, 7, 2, 11] and noise e = [1, 0, 0, 0], what is entry 0 of guess = (s + A^(-1) * e) mod 17?',
      options: [
        '5 (just 4 + 1)',
        '10 (4 + 6 mod 17)',
        '4 (noise cancels out)',
      ],
      answer: 1,
      why: 'Entry 0 picks up s[0] + invA[0][0] * e[0] mod 17 = (4 + 6 × 1) mod 17 = 10. Every position shifts by Column 0 of invA.',
    },
    takeaway: {
      summary: 'Tiny ±1 noise breaks ordinary equation solvers completely because inverting the public matrix blows up small errors across every slot.',
      next: 'Wait: if noise blocks attackers, how does the rightful key owner remove the noise to read the secret? Next chapter shows the geometric trapdoor.',
    },
  },
  {
    id: 'lattice-basis',
    lab: 'lattice-basis',
    act: 'Act I · Lesson 3 of 10',
    navLabel: '3 · Grid Geometry',
    title: '3. 2D & 3D Lattices: Good Secret Grid vs. Skewed Public Grid',
    subtitle: 'Discover how two arrow pairs can describe the exact same infinite grid of dots—yet only short, square arrows can cancel noise.',
    teach: `<p>If ±1 noise defeats algebra solvers, how does the real key owner recover the message? Through geometry. Every repeating grid of evenly spaced points in 2D, 3D, or <strong>768-dimensional (768D)</strong> space is called a <strong>lattice</strong>.</p>
<p>You can describe a lattice using two starter arrows called a <strong>basis</strong>. Stepping forward or backward by whole-number multiples of those two arrows lands on every dot in the grid. Remarkably, two completely different arrow pairs can generate the <strong>exact same infinite set of dots</strong> (and have the same tile area, called the <strong>determinant</strong>).</p>
<p>A <strong>good basis</strong> uses short, nearly perpendicular (<strong>orthogonal</strong>) arrows like <code>B_good = [(4, 1), (1, 4)]</code>—forming clean near-square tiles. A <strong>skewed basis</strong> uses long, almost parallel arrows like <code>B_bad = [(16, 19), (11, 14)]</code>—forming razor-thin needle tiles.</p>
<p>To decode a noisy point back to the nearest grid dot, you run <strong>Babai rounding</strong>: measure how many basis arrows reach the noisy point, round each number to the nearest whole integer, and step there. On square tiles, small noise stays inside the home tile. On skewed needle tiles, tiny noise flips your rounded integer counts by ±2 and shoots you far across the grid.</p>`,
    worked: {
      title: 'Worked Example: Snapping Noisy Point (5.9, 4.2) Back to (5, 5)',
      steps: [
        'True grid dot is <code>1 × (4, 1) + 1 × (1, 4) = (5, 5)</code>. Add noise <code>(+0.9, -0.8)</code> to land at target <code>(5.9, 4.2)</code>.',
        '<strong>Good basis [(4, 1), (1, 4)]:</strong> write <code>(5.9, 4.2)</code> in good-basis coordinates: <code>u = [1.29, 0.73]</code>. Rounding to whole integers gives <code>[1, 1]</code>, snapping right back to <code>(5, 5)</code>.',
        '<strong>Skewed public basis [(16, 19), (11, 14)]:</strong> write the exact same point <code>(5.9, 4.2)</code> in skewed coordinates: <code>u = [2.43, -3.00]</code>. Rounding gives <code>[2, -3]</code>.',
        'Step <code>2 × (16, 19) - 3 × (11, 14) = (-1, -4)</code>—wrong by <code>10.8</code> units.',
      ],
      result: 'Both bases generate the exact same grid (tile area = 15), yet the skewed basis amplifies tiny noise into a huge jump to (-1, -4).',
    },
    labIntro: 'Orbit the 3D crystal stage and click anywhere on the 2D dot grid while toggling Good Basis vs. Skewed Public Basis.',
    labSteps: [
      'Keep <strong>Good Basis (Orthogonal)</strong> selected and click near <code>(5, 5)</code>. Watch the green dashed line snap cleanly back to <code>(5, 5)</code>.',
      'Toggle to <strong>Skewed Public Basis</strong> without moving the target point. Watch the red line shoot across the screen.',
      'Drag the <strong>Noise Radius</strong> slider to <code>1.35</code> and compare the 200-trial hit rate: ~95%+ good vs. &lt;35% skewed.',
    ],
    predict: {
      q: 'We start at lattice dot (5, 5), add small noise (+0.9, -0.8) to reach (5.9, 4.2), and round to the nearest basis integers (Babai rounding). Which basis snaps back to (5, 5)?',
      options: [
        'Both snap back because they span the exact same dot grid',
        'The good basis snaps back to (5, 5); the skewed basis leaps to a far-away dot',
        'Neither works whenever noise has decimals',
      ],
      answer: 1,
      reveal: 'Because <code>B_bad</code> uses two nearly parallel arrows, small noise blows up into ±2 integer flips when solving <code>B_bad × u = target</code>, jumping to <code>(-1, -4)</code> instead of <code>(5, 5)</code>.',
    },
    code: [
      'function babaiRound(basis, target) {',
      '  const u = solve2x2(basis, target);',
      '  const snap = u.map(Math.round);',
      '  return matVec(basis, snap);',
      '} // Skewed basis amplifies noise!',
    ],
    codeNote: 'At 768 dimensions, turning a skewed public basis into a short secret basis has no fast classical or quantum algorithm.',
    codeWalkthrough: [
      { line: 'const u = solve2x2(basis, target);', note: 'Finds the exact fractional arrow counts u needed to hit target.' },
      { line: 'const snap = u.map(Math.round);', note: 'Rounds each count to the nearest whole number—safe only when tiles are nearly square.' },
    ],
    transfer: {
      q: 'New case: Two 2D bases both have tile area (determinant) 15. Basis X has arrow lengths 4.1 and 4.1; Basis Y has arrow lengths 24.8 and 17.8. Which basis survives larger noise without jumping to the wrong dot?',
      options: [
        'Basis X (short, nearly square arrows keep rounding errors inside the tile)',
        'Basis Y (longer arrows reach farther so they cover more error)',
        'Both survive the exact same noise because their tile areas match',
      ],
      answer: 0,
      why: 'Shorter, nearly perpendicular vectors keep the inverse B^(-1) small, so small target noise stays inside [-0.5, +0.5] in basis coordinates.',
    },
    takeaway: {
      summary: 'A good short basis lets the owner round noise away; a skewed public basis spans the same grid yet traps attackers in giant rounding errors.',
      next: 'In 768 dimensions, storing a giant grid matrix takes 600 KB per key. Next, see how wrapping polynomials shrink keys 256x.',
    },
  },
  {
    id: 'poly-ntt',
    lab: 'poly-ntt',
    act: 'Act I · Lesson 4 of 10',
    navLabel: '4 · Fast Polynomials',
    title: '4. Shrinking Keys 256x: Wrapping Polynomials & the Number Theoretic Transform (NTT)',
    subtitle: 'Replace huge 600 KB random matrices with compact wrapping lists of numbers, then multiply them 256x faster.',
    teach: `<p>Plain LWE requires a massive <code>768 × 768</code> random matrix—nearly <strong>600 KB</strong> just for one public key. Sending that on every website visit would clog the internet. Real-world <strong>ML-KEM</strong> (<strong>Module-Lattice Key Encapsulation Mechanism</strong>, the new US key-exchange standard) shrinks the matrix <strong>256x</strong> by packing numbers into <strong>polynomials</strong> (lists written as powers of <code>X</code>, like <code>3 + 2X</code>).</p>
<p>To keep polynomial products from growing longer and longer, we work inside a <strong>polynomial ring</strong> modulo <code>(X^n + 1, q = 3329)</code>. All numbers wrap around clock size <code>q = 3329</code>, and whenever an exponent reaches <code>n</code>, <code>X^n</code> wraps back around as <code>-1</code>—called a <strong>negacyclic wrap</strong>.</p>
<p>Because each shifted wrap flips signs cleanly, one short list of <code>n = 256</code> numbers acts like an entire structured matrix. Still, multiplying two degree-256 lists directly ("schoolbook" style—cross-multiplying every pair of terms) takes <code>n × n = 256 × 256 = 65,536</code> single-number multiplications.</p>
<p>The <strong>Number Theoretic Transform (NTT)</strong> solves this speed problem. First, NTT converts each list in <code>n × log2(n)</code> fast butterfly steps by plugging in a special wrap-around number (for <code>n = 8</code>, <code>w = 2642</code> satisfies <code>2642^8 = -1 mod 3329</code>). Once transformed, multiplying two lists in NTT space takes just <strong><code>n</code> slot-by-slot multiplications</strong> (<code>8</code> at <code>n = 8</code>, <code>256</code> at <code>n = 256</code>—256x fewer pointwise products than <code>65,536</code>), plus an inverse NTT in <code>n × log2(n)</code> steps to convert back (~<code>O(n log n)</code> end-to-end instead of <code>O(n^2)</code>).</p>`,
    worked: {
      title: 'Worked Example: Negacyclic Wrap (3 + 2X)(1 + X) where X^2 = -1',
      steps: [
        'Multiply every pair normally: <code>3×1 + 3×X + 2X×1 + 2X×X = 3 + 5X + 2X^2</code>.',
        'Notice the degree-2 term <code>2X^2</code> hits the wrap limit <code>n = 2</code>.',
        'Apply the negacyclic rule <code>X^2 = -1</code>: <code>2X^2</code> turns into <code>2 × (-1) = -2</code>.',
        'Combine the constant numbers: <code>3 + (-2) = 1</code>, giving final wrapped product <code>1 + 5X</code>.',
      ],
      result: 'If X^2 wrapped as +1 (cyclic), the constant term would be 3 + 2 = 5. With X^2 = -1 (negacyclic), it wraps to 3 - 2 = 1.',
    },
    labIntro: 'Tweak polynomial coefficients, flip between Negacyclic (X^8 = -1) and Cyclic (X^8 = +1) wrap rules, and compare 64 schoolbook products against 8 NTT products.',
    labSteps: [
      'Start in <strong>Negacyclic (X^8 = -1)</strong> mode and verify <code>EXACT NTT MATCH: true</code>—8 NTT slot multiplies match all 64 schoolbook multiplies.',
      'Click <strong>Inc a[0] (+1)</strong> and watch both lists update identically.',
      'Switch Wrap Rule to <strong>Cyclic (X^8 = +1)</strong> and see the wrapped signs diverge from negacyclic NTT.',
    ],
    predict: {
      q: 'Multiply (3 + 2X) by (1 + X) in a degree-2 ring where X^2 wraps to -1 mod 3329. What is the constant term (the X^0 number)?',
      options: [
        '3',
        '1 (from 3×1 - 2×1)',
        '5 (from 3 + 2)',
      ],
      answer: 1,
      reveal: 'Expanding gives <code>3 + 5X + 2X^2</code>. Because <code>X^2 = -1</code>, <code>2X^2</code> wraps back as <code>-2</code>, making the constant term <code>3 - 2 = 1</code>.',
    },
    code: [
      'for (let i = 0; i < n; i++)',
      '  for (let j = 0; j < n; j++) {',
      '    const s = i + j >= n ? -1 : 1;',
      '    const k = (i + j) % n;',
      '    c[k] = modQ(c[k] + s * a[i] * b[j]);',
      '  } // NTT: 8 slot muls vs 64!',
    ],
    codeNote: 'Schoolbook loop shows the exact X^n = -1 sign flip that NTT accelerates.',
    codeWalkthrough: [
      { line: 'const s = i + j >= n ? -1 : 1;', note: 'Flips the sign to -1 whenever exponent i + j reaches or exceeds n.' },
      { line: 'c[k] = modQ(c[k] + s * a[i] * b[j]);', note: 'Accumulates each wrapped term modulo q = 3329.' },
    ],
    transfer: {
      q: 'New case: For length n = 256, schoolbook multiplication takes 256 × 256 = 65,536 single-number multiplies. Once transformed into NTT coordinates, how many slot-by-slot multiplications does it take?',
      options: [
        '256 slot-by-slot multiplies (256x fewer)',
        '65,536 multiplies (same count)',
        '128 additions only',
      ],
      answer: 0,
      why: 'In NTT coordinates, polynomial multiplication becomes strictly slot-by-slot: 256 single-number multiplies (or 128 tiny 2-term pairs in full ML-KEM) instead of 65,536.',
    },
    takeaway: {
      summary: 'Negacyclic polynomial rings compress 600 KB matrices by 256x, and NTT lets phones multiply them with 256x fewer multiplications.',
      next: 'Act I is complete! In Act II, we step inside the official US standards—starting with how ML-KEM agrees on a secret bit despite noise.',
    },
  },
  {
    id: 'mlkem-clock',
    lab: 'mlkem-clock',
    act: 'Act II · Lesson 5 of 10',
    navLabel: '5 · Clock Rounding',
    title: '5. Agreeing Across Noise: The 0 vs. 1665 ML-KEM Clock',
    subtitle: 'See how NIST’s ML-KEM standard encodes secret bits at opposite poles of a 3,329-step clock so small noise never flips a bit.',
    teach: `<p>Now we enter <strong>ML-KEM</strong>, standardized by <strong>NIST</strong> (the <strong>US National Institute of Standards and Technology</strong>) in <strong>FIPS 203</strong> (Federal Information Processing Standard 203)—the post-quantum key exchange running inside iMessage, Signal, and Chrome. After lattice math finishes, Alice wants to transmit a secret key made of <code>0</code> and <code>1</code> bits to Bob—even though lattice noise shifts every number.</p>
<p>Think of the numbers <code>0..3328</code> arranged around a giant <strong>3,329-hour clock</strong>. To send bit <code>0</code>, Alice puts her number at the very top: <code>0</code> (12 o’clock). To send bit <code>1</code>, she puts it at the exact opposite pole: <code>1665</code> (6 o’clock, half of <code>3329</code> rounded up). This encoding step is called <strong>decompress_1</strong>.</p>
<p>Channel noise nudges Alice’s number clockwise or counter-clockwise. Bob receives a noisy value <code>v</code> and runs <strong>compress_1(v)</strong>: check whether <code>v</code> sits closer to <code>0</code> (top half) or closer to <code>1665</code> (bottom half).</p>
<p>Because a quarter turn around a <code>3,329</code>-hour clock is <code>3329 / 4 = 832.25</code>, the exact dividing line sits at 3 o’clock (<code>832</code> / <code>833</code>) and 9 o’clock (<code>2496</code> / <code>2497</code>). Any received number inside <code>[833, 2496]</code> decodes to <code>1</code>; anything outside decodes to <code>0</code>.</p>`,
    worked: {
      title: 'Worked Example: Decoding Noisy Value v = 820 vs. v = 1712',
      steps: [
        '<strong>Case A:</strong> Bob receives <code>v = 820</code>. Distance to <code>0</code> (top) is <code>820</code> steps. Distance to <code>1665</code> (bottom) is <code>1665 - 820 = 845</code> steps.',
        'Since <code>820 &lt; 845</code>, <code>compress_1(820) = 0</code>—even though <code>820</code> is just 13 steps shy of the <code>833</code> equator.',
        '<strong>Case B:</strong> Alice sends bit <code>1</code> (<code>1665</code>) and noise adds <code>+47</code>, so Bob receives <code>v = 1712</code>.',
        'Distance to <code>1665</code> is just <code>47</code>, well inside <code>[833, 2496]</code>, so <code>compress_1(1712) = 1</code>.',
      ],
      result: 'As long as noise stays smaller than ±832 steps (a quarter-clock margin), Bob recovers Alice’s exact bit 100% of the time.',
    },
    labIntro: 'Drag the noise slider around the 3,329-step clock in 2D and 3D to watch Bob’s decoded bit stay green until crossing 832 or 2497.',
    labSteps: [
      'Set Alice Shared Bit to <strong>Bit 1 (1665)</strong> and Channel Noise to <code>+47</code>. Confirm Bob receives <code>1712</code> and decodes <code>1</code>.',
      'Drag Channel Noise up to <code>+840</code> so Bob lands at <code>2505</code>, crossing the <code>2496</code> boundary and flipping to <code>0</code>.',
      'Switch to <strong>Bit 0 (0)</strong> and drag noise to <code>+833</code> to see the exact 3-o’clock flip threshold.',
    ],
    predict: {
      q: 'Suppose Bob receives the noisy number v = 820 around the 3,329 clock. What bit does compress_1(820) decode to?',
      options: [
        '1, because 820 is closer to 1665',
        '0, because 820 is closer to 0 (distance 820 < 845)',
        'Error: 820 is not an exact multiple of 1665',
      ],
      answer: 1,
      reveal: 'Distance from <code>820</code> to <code>0</code> is <code>820</code>; distance to <code>1665</code> is <code>845</code>. Since <code>820 &lt; 845</code>, <code>compress_1(820)</code> outputs <code>0</code>.',
    },
    code: [
      'const decompress1 = (b) => b ? 1665 : 0;',
      'function compress1(v) {',
      '  const x = ((v % 3329) + 3329) % 3329;',
      '  return Math.floor((2*x + 1664)/3329) & 1;',
      '} // 1 when 833 <= x <= 2496',
    ],
    codeNote: 'Exact integer rounding formula from NIST FIPS 203 with zero floating-point drift.',
    codeWalkthrough: [
      { line: 'const x = ((v % 3329) + 3329) % 3329;', note: 'Normalizes negative or wrapped numbers into 0..3328.' },
      { line: 'Math.floor((2*x + 1664)/3329) & 1', note: 'Outputs 1 exactly when x lies in [833, 2496] and 0 otherwise.' },
    ],
    transfer: {
      q: 'New case: Alice encodes bit 1 as 1665. Bob receives v = 2496. What does compress_1(2496) output, and what happens one step later at v = 2497?',
      options: [
        '2496 -> 1; 2497 -> 0',
        'Both -> 1',
        '2496 -> 0; 2497 -> 1',
      ],
      answer: 0,
      why: 'At 2496, distance to 1665 is 831 while distance to 3329 (= 0) is 833, so it rounds to 1. At 2497, distance to 0 drops to 832 and floor((4994+1664)/3329) = 2 -> 0.',
    },
    takeaway: {
      summary: 'ML-KEM places bits 0 and 1 at opposite poles (0 and 1665) of a 3,329 clock, leaving a ±832-step noise cushion.',
      next: 'What if an active attacker deliberately pushes a scrambled packet (ciphertext) onto that 832/833 cliff to spy on your secret key? Next chapter stops active probing.',
    },
  },
  {
    id: 'fo-cca',
    lab: 'fo-cca',
    act: 'Act II · Lesson 6 of 10',
    navLabel: '6 · Active Probes',
    title: '6. Stopping Active Spies: Fujisaki-Okamoto (FO) Defense',
    subtitle: 'Learn why returning an error message on bad packets leaks your secret key bit by bit—and how ML-KEM silences the leak.',
    teach: `<p>In a key encapsulation mechanism (<strong>KEM</strong>), <strong>encapsulation</strong> wraps a random shared key inside a <strong>ciphertext</strong> (<code>c</code>, the scrambled packet), and <strong>decapsulation</strong> unwraps it using your secret key (<code>sk</code>). Up to now, we only defended against passive eavesdroppers who listen quietly (<strong>CPA</strong>, Chosen-Plaintext Attack). Real servers face active attackers who alter <code>c</code>, send tampered packets, and watch replies (<strong>IND-CCA2</strong>, Indistinguishability under Adaptive Chosen-Ciphertext Attacks).</p>
<p>Suppose your server decrypts a tweaked ciphertext <code>c</code> and replies <code>ERR_INVALID_CT</code> whenever decryption breaks. That single yes/no reply turns your server into a <strong>decryption oracle</strong>—a clue box that leaks <strong>1 bit of secret key <code>sk</code> per probe</strong>. By nudging a number right onto the <code>832/833</code> clock cliff, an attacker extracts all <code>8</code> secret entries in just <code>33</code> queries.</p>
<p>NIST FIPS 203 <strong>ML-KEM</strong> closes this leak using the <strong>Fujisaki-Okamoto (FO) transform</strong>:</p>
<p>1) Run inner public-key decryption (<code>pkeDecrypt(sk, c)</code>) to recover candidate message <code>m</code>. 2) Feed <code>m</code> and the public-key hash <code>H(pk)</code> into SHA-256 helper <code>hashG</code> (representing <code>G</code>) to get key <code>K</code> and deterministic <strong>randomness</strong> <code>r</code>, then re-encrypt <code>m</code> under public key <code>pk</code> (<code>pkeEncrypt(pk, m, r)</code>) to build what <code>c</code> <em>should</em> look like (<code>cCheck</code>). 3) Compare <code>c</code> and <code>cCheck</code> in <strong>constant time</strong> (taking the exact same CPU nanoseconds whether equal or not so timing reveals nothing). On mismatch, <strong>never return an error</strong>—use SHA-256 helper <code>hashJ</code> (representing <code>H</code>) to silently return fallback key <code>H(z || c)</code>, where <code>||</code> means joining bytes end-to-end (not JavaScript OR) from secret seed <code>z</code> and <code>c</code>.</p>`,
    worked: {
      title: 'Worked Example: Probing the 832/833 Cliff vs. Silent Fallback',
      steps: [
        'Attacker takes a valid ciphertext <code>c</code> and adds a crafted offset <code>208 × guess</code> to one slot, trying to push the server’s internal value across <code>832 -> 833</code>.',
        '<strong>Naive server (explicit error):</strong> if the bit flips, re-check fails and the server returns <code>ERR_INVALID_CT</code>. The attacker immediately learns whether <code>secret_s > threshold</code>.',
        '<strong>FIPS 203 FO server:</strong> when <code>c != cCheck</code>, it never prints an error. It computes <code>Krej = H(z || c)</code> (joining secret seed <code>z</code> and packet <code>c</code> end-to-end) and continues.',
        'Every forged packet produces indistinguishable random garbage—0 secret bits leak.',
      ],
      result: 'Naive explicit-error decaps leaks 8/8 secret coefficients in 33 queries; FO implicit rejection leaks 0 bits.',
    },
    labIntro: 'Switch Decapsulation Policy between Naive Explicit Error and FIPS 203 FO, then click Run CCA Probe Attack to watch key recovery fail.',
    labSteps: [
      'Start in <strong>Naive Explicit Error</strong> mode and click <strong>Run CCA Probe Attack</strong>. Watch all 8 entries of <code>s[0]</code> appear in 33 queries.',
      'Switch policy to <strong>FIPS 203 FO (Implicit H(z||c))</strong> and click <strong>Run CCA Probe Attack</strong> again.',
      'Confirm recovered entries stay <code>[?, ?, ?, ?, ?, ?, ?, ?]</code> with <code>0 BITS LEAKED</code>.',
    ],
    predict: {
      q: 'Under the Fujisaki-Okamoto (FO) transform, what does ML-KEM decapsulation do when a tampered ciphertext fails the re-encryption check?',
      options: [
        'Throws ERR_INVALID_CIPHERTEXT immediately so the caller knows',
        'Silently returns a pseudorandom fallback key H(z || c) with no error signal',
        'Retries decryption with noise set to zero',
      ],
      answer: 1,
      reveal: 'Returning an error tells the attacker whether their nudge crossed the decoding boundary. FO silently outputs <code>H(z || c)</code> (byte-joining secret seed <code>z</code> and <code>c</code>), starving the oracle of any clue.',
    },
    code: [
      'const m = pkeDecrypt(sk, c);',
      'const [K, r] = hashG(m, pkHash);',
      'const cCheck = pkeEncrypt(pk, m, r);',
      'const Krej = hashJ(sk.z, c);',
      'return ctEqual(c, cCheck) ? K : Krej;',
    ],
    codeNote: 'Re-encryption + constant-time comparison + silent H(z || c) fallback (no error returned).',
    codeWalkthrough: [
      { line: 'const cCheck = pkeEncrypt(pk, m, r);', note: 'Rebuilds the expected ciphertext from decrypted m using deterministic randomness r from SHA-256 hashG.' },
      { line: 'return ctEqual(c, cCheck) ? K : Krej;', note: 'Constant-time compare takes identical CPU nanoseconds either way; returns real key K if matched, else secret fallback Krej.' },
    ],
    transfer: {
      q: 'New case: Suppose a developer "optimizes" ML-KEM by returning null and logging "bad re-encrypt" instead of computing H(z || c). What breaks?',
      options: [
        'Nothing breaks; rejecting bad packets early is safer',
        'Active probe protection (IND-CCA2) breaks: the error reply leaks 1 bit of the secret key per try',
        'Only performance slows down',
      ],
      answer: 1,
      why: 'Even a single error/ok signal or timing difference lets an attacker probe boundary-straddling ciphertexts and extract secret key s one entry at a time.',
    },
    takeaway: {
      summary: 'Never leak whether a tampered ciphertext failed to re-encrypt. Silent fallback H(z || c) turns active chosen-ciphertext probes blind.',
      next: 'Now we can agree on secret keys safely. Next, how do we prove identity with post-quantum digital signatures without leaking our signing key?',
    },
  },
  {
    id: 'mldsa-reject',
    lab: 'mldsa-reject',
    act: 'Act II · Lesson 7 of 10',
    navLabel: '7 · Safe Signatures',
    title: '7. Digital Signatures Without Leaking s: ML-DSA Rejection',
    subtitle: 'See why naive lattice signatures slowly reveal your secret key over 1,000 messages—and how throwing away edge cases keeps s invisible.',
    teach: `<p>Now turn to <strong>digital signatures</strong>—the cryptographic ID badges proving a bank certificate or software update is genuine. In <strong>ML-DSA</strong> (<strong>Module-Lattice Digital Signature Algorithm</strong>, NIST FIPS 204), Alice owns secret vector <code>s</code> and public key <code>t = A × s</code>.</p>
<p>To sign message <code>msg</code>, Alice draws a fresh random mask <code>y</code> <strong>uniformly</strong> inside <code>[-gamma1, +gamma1]</code> (meaning every whole number in that range is picked with equal chance, e.g. <code>[-100, +100]</code>). She commits to <code>w = A × y</code>, hashes <code>c = H(w || msg)</code> (joining bytes of <code>w</code> and <code>msg</code> end-to-end), and publishes <code>z = y + c × s</code>. To verify, Bob computes <code>A × z - c × t</code> using Alice’s public key <code>t = A × s</code> and checks that it equals <code>w</code>—because <code>A × (y + c × s) - c × (A × s) = A × y = w</code>, any forged <code>z</code> fails the match.</p>
<p>Here is the subtle trap: because <code>y</code> is centered at <code>0</code>, adding <code>+c × s</code> shifts the entire distribution center to <code>+c × s</code>. Collect <code>1,000</code> public signatures, average <code>z</code>, divide by <code>c</code>, and you read secret <code>s</code> straight off the bar chart.</p>
<p>ML-DSA prevents this with <strong>rejection sampling</strong>. Let <code>beta</code> be the largest possible value of <code>|c × s|</code> (here <code>beta = 12</code>, so safe range is <code>gamma1 - beta = 100 - 12 = 88</code>). Whenever the largest entry of <code>z</code> (written <code>||z||_inf</code>) reaches or exceeds <code>gamma1 - beta</code> (<code>|z| >= 88</code>), Alice throws <code>z</code> away and restarts with a fresh <code>y</code>. Every published <code>z</code> sits cleanly inside <code>(-88, +88)</code>, centered right at <code>0</code>.</p>`,
    worked: {
      title: 'Worked Example: Mask Range gamma1 = 100, Shift c×s = +12 (beta = 12)',
      steps: [
        'Pick <code>gamma1 = 100</code> and <code>beta = 12</code>, so the rejection boundary is <code>gamma1 - beta = 88</code>.',
        'Suppose <code>c = 4</code> and secret <code>s = 3</code>, so every signature shifts by <code>c × s = +12</code>.',
        '<strong>Without rejection:</strong> <code>y</code> spans <code>[-100, +100]</code>, so <code>z = y + 12</code> spans <code>[-88, +112]</code> with average <code>+12</code>. Dividing <code>12 / 4 = 3</code> leaks secret <code>s = 3</code>.',
        '<strong>With rejection:</strong> if a random draw gives <code>y = 79</code>, then <code>z = 79 + 12 = 91</code>. Since <code>91 >= 88</code>, discard it and draw a fresh <code>y</code>. Only values in <code>[-87, +87]</code> are published—leaving the mean at <code>0</code>, while Bob still verifies <code>A × z - c × t == w</code>.',
      ],
      result: 'Every number inside (-88, +88) occurs with equal probability regardless of s, erasing the leak completely.',
    },
    labIntro: 'Generate 1,000 signatures with Rejection Sampling OFF vs. ON (|z| < 88) and watch the bar chart snap back to center zero.',
    labSteps: [
      'Start with <strong>Rejection Sampling: OFF</strong> and <code>Secret Key s = 3</code>. Read <code>s_est = mean(z)/c</code>—notice it hovers right around <code>3</code>.',
      'Slide <strong>Secret Key s</strong> from <code>3</code> to <code>-4</code> and see the entire red histogram slide left.',
      'Toggle <strong>Rejection Sampling: ON (|z| &lt; 88)</strong>. Watch the bars snap into a flat green box centered at <code>0</code> with <code>s_est ~ 0</code>.',
    ],
    predict: {
      q: 'Suppose y is drawn uniformly from [-100, +100] and c × s = +12. Without filtering out boundary signatures, what is the average value of z = y + 12 over 1,000 signatures?',
      options: [
        '0, because y is uniform around zero',
        '+12, exposing c × s directly',
        '+100, the upper bound of y',
      ],
      answer: 1,
      reveal: 'Because <code>mean(y) = 0</code>, shifting every sample by <code>+12</code> gives <code>mean(z) = +12</code>. Any observer can divide <code>mean(z)</code> by <code>c</code> and recover secret <code>s</code>.',
    },
    code: [
      'while (true) {',
      '  const y = sampleUniform(-gamma1, gamma1);',
      '  const z = y + c * s;',
      '  if (Math.abs(z) < gamma1 - beta) return z;',
      '} // Retry with fresh y if near edge!',
    ],
    codeNote: 'Retries with a fresh random mask y until |z| lands strictly inside the safe box.',
    codeWalkthrough: [
      { line: 'const z = y + c * s;', note: 'Combines random mask y with secret-dependent shift c * s.' },
      { line: 'if (Math.abs(z) < gamma1 - beta) return z;', note: 'Drops edge values that could only happen for one sign of s.' },
    ],
    transfer: {
      q: 'New case: With gamma1 = 100 and beta = 12 (safe cutoff 88), a signer computes z = +91. What must ML-DSA do?',
      options: [
        'Publish z = +91 because 91 is less than 100',
        'Discard z and restart the loop with a fresh random mask y',
        'Clamp z down to 87 before publishing',
      ],
      answer: 1,
      why: 'Because 91 >= 88 (gamma1 - beta), it could only occur when c × s > 0 (since y <= 100). Publishing leaks s, and clamping breaks Bob’s verification check A × z - c × t == w. It must be discarded and retried.',
    },
    takeaway: {
      summary: 'Rejection sampling discards any signature near the mask edge (|z| >= gamma1 - beta), making the published histogram completely independent of secret key s.',
      next: 'What if a mathematical breakthrough ever weakens lattice signatures decades from now? Next chapter builds a pure hash-only backup.',
    },
  },
  {
    id: 'slh-dsa',
    lab: 'slh-dsa',
    act: 'Act II · Lesson 8 of 10',
    navLabel: '8 · Hash Ladders',
    title: '8. Pure Hash Backup: SLH-DSA (WOTS+ & Merkle Trees)',
    subtitle: 'Build digital signatures that assume only one thing—that SHA-256 cannot be run backward—using one-time hash ladders and Merkle trees.',
    teach: `<p>Lattice cryptography is fast and well-studied, yet long-lived systems like firmware updates keep a conservative backup whose security depends solely on <strong>SHA-256 being one-way</strong>. That standard is <strong>SLH-DSA</strong> (<strong>Stateless Hash-Based Digital Signature Algorithm</strong>, NIST FIPS 205).</p>
<p>Its building block is a tiny one-time hash ladder called <strong>WOTS+</strong> (<strong>Winternitz One-Time Signature Plus</strong>). To sign a single hex digit <code>d</code> from <code>0..15</code>, Alice picks a secret starting seed, hashes it <code>d</code> times forward, and publishes that intermediate link. To verify, Bob hashes Alice’s link the remaining <code>15 - d</code> times and checks that it reaches Alice’s published top value.</p>
<p>Without extra protection, if Alice publishes step <code>6</code>, an attacker can simply run SHA-256 three more times forward to forge digit <code>9</code>. Going backward to <code>4</code> is impossible, yet going forward is free. Adding a paired <strong>checksum chain</strong> for <code>15 - d</code> fixes this: raising <code>d</code> from <code>6</code> to <code>9</code> drops the checksum from <code>9</code> to <code>6</code>, forcing an impossible backward hash.</p>
<p>Because one WOTS+ key can only sign once safely, SLH-DSA packs thousands of WOTS+ public keys under a <strong>Merkle tree</strong>—a binary tree of hashes where pairs of keys are hashed together level by level up to a single 32-byte <strong>root</strong>. To prove any leaf belongs to the root, you only need the sibling hash at each level up the tree.</p>`,
    worked: {
      title: 'Worked Example: WOTS+ Checksum (d = 6) & 8-Leaf Merkle Tree Proof',
      steps: [
        '<strong>Step 1 (WOTS+ Sign):</strong> To sign <code>d = 6</code>, Alice computes checksum <code>15 - 6 = 9</code> and publishes message-chain step <code>6</code> plus checksum-chain step <code>9</code>.',
        '<strong>Step 2 (Block Forgery):</strong> An attacker trying to forge <code>d\' = 9</code> can step the message chain forward <code>6 -> 9</code>, yet cannot step the checksum chain backward from <code>9 -> 6</code>.',
        '<strong>Step 3 (Build 8-Leaf Merkle Tree):</strong> Pair 8 WOTS+ public keys <code>L0..L7</code> into <code>4</code> parent hashes <code>(H01, H23, H45, H67)</code>, hash those pairs into <code>2</code> grandparent hashes <code>(H03, H47)</code>, and hash once more into <code>1</code> 32-byte root.',
        '<strong>Step 4 (Verify Leaf L2):</strong> To prove <code>L2</code> matches the root, Alice sends only <strong>3 sibling hashes</strong> (<code>L3</code>, <code>H01</code>, and <code>H47</code>)—never all 8 keys.',
      ],
      result: 'Raising d breaks the checksum chain, lowering d breaks the message chain, and 3 sibling hashes verify any leaf in an 8-leaf Merkle tree.',
    },
    labIntro: 'Test WOTS+ forgery with Checksum OFF vs. ON, and click any leaf L0..L7 in the 8-leaf Merkle tree to trace its 3-hash verification path.',
    labSteps: [
      'Set <strong>Checksum Chain: OFF</strong>, leave Signed Digit <code>d = 6</code> and Attacker Forges <code>d\' = 9</code>, and confirm the readout says <strong>FORGED!</strong>.',
      'Flip <strong>Checksum Chain: ON (15 - d)</strong> and verify forgery is immediately blocked.',
      'Click leaf <code>L5</code> in the Merkle tree diagram and count the 3 amber sibling circles needed to reach the root.',
    ],
    predict: {
      q: 'Alice signs digit d = 6 by releasing hash step 6. Without a checksum chain, why can an attacker forge d = 9 (> 6) yet never d = 4 (< 6)?',
      options: [
        'Step 9 is just 3 more forward hashes from step 6; step 4 requires inverting SHA-256',
        'Both 4 and 9 can be forged forward',
        'Neither can be forged without the Merkle root',
      ],
      answer: 0,
      reveal: 'Hashing forward is public and effortless, so anyone can step from 6 to 9. Stepping backward from 6 to 4 requires reversing SHA-256.',
    },
    code: [
      'function wotsSign(sk, d) {',
      '  const csum = 15 - d;',
      '  return [chain(sk[0], d),',
      '          chain(sk[1], csum)];',
      '} // Raising d lowers csum -> impossible!',
    ],
    codeNote: 'Sign both the digit d and its complement 15 - d using independent hash chains.',
    codeWalkthrough: [
      { line: 'const csum = 15 - d;', note: 'Moves in the opposite direction of d whenever d increases or decreases.' },
      { line: 'return [chain(sk[0], d), chain(sk[1], csum)];', note: 'Releases one forward link on each chain; forging either direction hits a one-way wall.' },
    ],
    transfer: {
      q: 'New case: Alice signs digit d = 10 using WOTS+ with checksum c = 15 - 10 = 5. Can an attacker forge d = 7 or d = 13?',
      options: [
        'Neither: 7 needs reversing the message chain (10 -> 7), and 13 needs reversing the checksum chain (5 -> 2)',
        'Can forge 13 only',
        'Can forge 7 only',
      ],
      answer: 0,
      why: 'Lowering d to 7 moves the message chain backward from 10 to 7; raising d to 13 lowers checksum from 5 to 2, moving the checksum chain backward.',
    },
    takeaway: {
      summary: 'WOTS+ checksum chains block both upward and downward forgery using only SHA-256, and Merkle trees pack thousands of one-time keys under one 32-byte root verified with just a few sibling hashes.',
      next: 'Act II is complete! In Act III, we put these algorithms onto real internet packets and assemble a complete hybrid TLS channel.',
    },
  },
  {
    id: 'tls-wire',
    lab: 'tls-wire',
    act: 'Act III · Lesson 9 of 10',
    navLabel: '9 · Packet Budgets',
    title: '9. Real Internet Packets: Why X25519MLKEM768 Rules the Web',
    subtitle: 'Count exact byte budgets inside TLS 1.3 to see why browsers upgraded key exchange immediately while migrating certificates more carefully.',
    teach: `<p>Math is only half of internet deployment; the other half is fitting keys into real network packets. In <strong>TLS 1.3</strong> (<strong>Transport Layer Security 1.3</strong>, the HTTPS padlock handshake) running over <strong>TCP</strong> (<strong>Transmission Control Protocol</strong>), classic <strong>X25519</strong> (today’s fast elliptic-curve key exchange) takes just <strong>32 bytes</strong>, and classic <strong>ECDSA P-256</strong> (today’s elliptic-curve signature) takes <strong>64 bytes</strong>. By comparison, <code>ML-KEM-768</code> sends a <strong>1,184-byte</strong> public key and <strong>1,088-byte</strong> ciphertext, while <code>ML-DSA-65</code> signatures jump to <strong>3,309 bytes</strong>.</p>
<p>Two hard TCP limits govern how fast a webpage loads:</p>
<p>1) One standard Ethernet TCP packet holds at most <strong>1,460 bytes</strong> of payload (called <strong>MSS</strong>, Maximum Segment Size). A browser’s opening <code>ClientHello</code> carries ~<code>240</code> bytes of headers plus its key share. Pairing <code>X25519</code> (<code>32 B</code>) + <code>ML-KEM-768</code> (<code>1,184 B</code>) = <code>1,216 B</code> gives <code>240 + 1,216 = 1,456 B</code>—fitting in <strong>1 TCP packet</strong> with 4 bytes left.</p>
<p>2) A server’s first burst (<code>ServerHello</code> plus its <strong>certificate chain</strong>: the website’s leaf certificate, the issuer certificate that vouches for it, and the <code>CertificateVerify</code> signature proving the server owns the certificate’s private key) can send up to <strong>10 TCP packets</strong> (<code>10 × 1,460 = 14,600 B</code>, called <strong>initcwnd</strong>, Initial Congestion Window) before pausing one full <strong>round-trip time (RTT)</strong> waiting for a client receipt (<strong>ACK</strong>). That is why the <strong>IETF</strong> (<strong>Internet Engineering Task Force</strong>) standardized <strong>X25519MLKEM768</strong>: combining Elliptic-Curve Diffie-Hellman X25519 secret (<code>ecdh_ss</code>) and ML-KEM secret (<code>mlkem_ss</code>) as input key material (<code>ikm</code>) inside <strong>HKDF-SHA256</strong> (<strong>keyed-hash Key Derivation Function</strong>, a keyed SHA-256 blender that mixes multiple secrets plus <code>transcriptHash</code>, a SHA-256 fingerprint of all handshake messages sent so far, into one 32-byte key).</p>`,
    worked: {
      title: 'Worked Example: Counting Bytes for ClientHello & Server Flight',
      steps: [
        '<strong>Browser ClientHello:</strong> <code>240 B</code> TLS headers + <code>32 B</code> X25519 + <code>1,184 B</code> ML-KEM-768 = <code>1,456 B</code>. Compare to <code>1,460 B</code> MSS: fits in <strong>1 packet</strong>.',
        '<strong>Server Flight (Hybrid + ECDSA):</strong> <code>180 B</code> headers + <code>1,120 B</code> server share + <code>1,222 B</code> cert chain = <code>2,522 B</code> (2 packets, well under <code>14,600 B</code> -> <strong>1 RTT</strong>).',
        '<strong>Server Flight (Hybrid + SLH-DSA-128s):</strong> 3 hash signatures alone add <code>3 × 7,856 = 23,568 B</code>, pushing server flight past <code>24,000 B</code> (17+ packets).',
        'Exceeding the 10-packet <code>14,600 B</code> burst limit forces the server to pause for a client ACK, adding <strong>+1 full RTT</strong> delay.',
      ],
      result: 'X25519MLKEM768 + ECDSA protects against Harvest Now, Decrypt Later in 1 RTT with zero packet bloat.',
    },
    labIntro: 'Mix and match Key Exchange and Certificate Signatures to watch the ClientHello MSS limit (1,460 B) and Server Flight initcwnd cliff (14,600 B).',
    labSteps: [
      'Start with <strong>X25519MLKEM768 (1216 B)</strong> + <strong>ECDSA P-256 (64 B)</strong> and note <code>1,456 B</code> fits in 1 packet and server finishes in <code>1 RTT</code>.',
      'Switch Certificate Signatures to <strong>ML-DSA-65 (3,309 B)</strong> and watch the green server bar turn red past <code>14,600 B</code>.',
      'Switch to <strong>SLH-DSA-128s (7,856 B)</strong> to see the server flight jump well over 24 KB (+1 RTT stall).',
    ],
    predict: {
      q: 'A browser sends ClientHello (240 B headers) plus an X25519MLKEM768 key share (32 + 1,184 = 1,216 B). Does it fit inside one 1,460-byte TCP packet?',
      options: [
        'Yes: 240 + 1,216 = 1,456 B <= 1,460 B MSS',
        'No: it spills into 4 packets',
        'No: ML-KEM keys are 32 KB',
      ],
      answer: 0,
      reveal: '<code>240 + 1,216 = 1,456 bytes</code>, sitting 4 bytes under the <code>1,460 B</code> single-packet Ethernet limit.',
    },
    code: [
      '// IETF X25519MLKEM768 hybrid combiner:',
      'const ikm = concat(ecdh_ss, mlkem_ss);',
      'const key = hkdfSha256(',
      '  transcriptHash, ikm, "X25519MLKEM768", 32',
      '); // Safe if EITHER primitive holds!',
    ],
    codeNote: 'HKDF-SHA256 blends input key material ikm (ecdh_ss + mlkem_ss) with transcriptHash into a 32-byte key.',
    codeWalkthrough: [
      { line: 'const ikm = concat(ecdh_ss, mlkem_ss);', note: 'Joins classic Elliptic-Curve Diffie-Hellman secret (ecdh_ss) and post-quantum ML-KEM secret (mlkem_ss) back to back as input key material (ikm).' },
      { line: 'hkdfSha256(transcriptHash, ikm, ...)', note: 'Blends ikm with transcriptHash (fingerprint of all handshake messages) so the key stays secret as long as either input holds.' },
    ],
    transfer: {
      q: 'New case: A server sends 2 certificates plus a CertificateVerify signature using SLH-DSA-128s (3 signatures × 7,856 B = 23,568 B). Can that server flight finish inside the 10-packet initcwnd limit (14,600 B)?',
      options: [
        'No: it needs 17+ TCP packets and stalls for an extra round-trip (RTT)',
        'Yes: TLS compresses hash signatures by 90%',
        'Yes: it fits inside 8 packets',
      ],
      answer: 0,
      why: 'Cryptographic signatures look like random bytes and cannot be compressed. 23,568+ bytes exceeds 14,600 B (10 × 1,460 B), triggering a TCP ACK pause (+1 RTT).',
    },
    takeaway: {
      summary: 'X25519MLKEM768 fits inside a single 1,460 B ClientHello packet, which is why browsers deployed hybrid key exchange years ahead of large PQ certificates.',
      next: 'In our final capstone chapter, assemble the entire hybrid X25519 + Baby-ML-KEM + ML-DSA channel and inject live attacks.',
    },
  },
  {
    id: 'capstone',
    lab: 'capstone',
    act: 'Act III · Lesson 10 of 10',
    navLabel: '10 · Hybrid TLS',
    title: '10. Capstone: Your Hybrid X25519 + ML-KEM Channel',
    subtitle: 'Connect every layer into one working encrypted channel, inject quantum breaks and forged packets, and download the 65-test project.',
    teach: `<p>Now every piece clicks together into one complete, runnable <strong>hybrid authenticated channel</strong>—the same architecture behind modern post-quantum TLS 1.3.</p>
<p>First, Alice and Bob perform <strong>two independent key exchanges</strong> in parallel: classic <code>X25519</code> (producing <code>k1</code>) and our 8-coefficient lattice <strong>Baby-ML-KEM</strong> with Fujisaki-Okamoto protection (producing <code>k2</code>). Next, <strong>HKDF-SHA256</strong> hashes <code>k1 || k2</code> together with the <strong>handshake transcript</strong> (the byte-for-byte log of every handshake message sent so far, hashed into <code>txHash</code>) into one 32-byte session key.</p>
<p>Why run both? Because HKDF acts as a <strong>randomness extractor</strong>: even if a future quantum computer completely breaks X25519 (<code>k1</code> exposed) OR an unexpected math flaw breaks Baby-ML-KEM (<code>k2</code> exposed), as long as <em>either</em> secret retains 256 unpredictable secret bits unknown to the attacker, the derived session key is indistinguishable from random.</p>
<p>Finally, the server signs the handshake transcript with <strong>ML-DSA</strong> (preventing impersonation) and attaches an <strong>HMAC-SHA256</strong> (<strong>Hash-based Message Authentication Code</strong>, a fast shared-key tamper tag) to every encrypted message frame so any modified ciphertext or forged byte is rejected cleanly.</p>`,
    worked: {
      title: 'Worked Example: Two Fault Injections on the Hybrid Channel',
      steps: [
        '<strong>Fault 1 — Break X25519 (quantum attacker):</strong> Attacker knows <code>k1</code>, yet <code>k2</code> from ML-KEM stays secret. Feeding <code>k1 || k2</code> into HKDF produces identical keys for Alice and Bob—attacker learns 0 bits.',
        '<strong>Fault 2 — Flip 1 ciphertext number (active spy):</strong> Attacker alters <code>ct.v[0]</code> (the first number of the ciphertext). Alice’s FO decaps silently substitutes fallback <code>H(z || ct)</code> for <code>k2</code>.',
        'Alice’s HKDF session key now disagrees with Bob’s key.',
        'When the forged message arrives, HMAC verification fails cleanly with <code>ERR_HMAC_TAMPERED</code> without leaking a single secret bit.',
      ],
      result: 'Breaking one primitive fails to break confidentiality; tampering ciphertext or signatures is caught before any message is accepted.',
    },
    labIntro: 'Inject quantum breaks or active packet tampering in the 3D Hybrid Vault, then download the standalone Node.js codebase.',
    labSteps: [
      'Toggle <strong>Break X25519 (Quantum): Broken</strong>. Verify the readout still says <code>NO (hybrid safe)</code> and <code>DECRYPTED: "TLS-1.3-PQC-OK"</code>.',
      'Reset X25519 and toggle <strong>Tamper Ciphertext Byte: Flip v[0]+1</strong>. Watch FO implicit reject trigger and drop the frame with <code>ERR_HMAC_TAMPERED</code>.',
      'Toggle <strong>Tamper ML-DSA Signature: Flip z[0]+5</strong> to see transcript authentication reject with <code>ERR_BAD_SIG</code>.',
    ],
    predict: {
      q: 'Suppose a quantum computer recovers X25519 shared secret ecdh_ss, while Baby-ML-KEM stays unbroken. Does HKDF(ecdh_ss || mlkem_ss) leak the session key?',
      options: [
        'Yes: exposing half of HKDF input leaks half the session key',
        'No: as long as mlkem_ss stays secret, HKDF output remains indistinguishable from random',
        'Yes: X25519 overrides ML-KEM inside HKDF',
      ],
      answer: 1,
      reveal: 'HKDF mixes its entire input through SHA-256. As long as either <code>ecdh_ss</code> or <code>mlkem_ss</code> contains 256 unpredictable secret bits unknown to the attacker, the output key stays completely secret.',
    },
    code: [
      'const k1 = x25519(aliceSk, bobPk);',
      'const k2 = kemDecaps8(aliceKemSk, ct);',
      'const key = hkdfSha256(',
      '  txHash, concat(k1, k2), "pqc-tls", 32',
      '); // Hybrid + FO + ML-DSA verified!',
    ],
    codeNote: 'The exact combiner at the heart of runHybridHandshake() in pqc-engine.js.',
    codeWalkthrough: [
      { line: 'const k1 = x25519(aliceSk, bobPk);', note: 'Classic elliptic-curve shared secret (safe against unknown lattice flaws).' },
      { line: 'const k2 = kemDecaps8(aliceKemSk, ct);', note: 'Lattice secret with FO implicit rejection (safe against quantum computers).' },
      { line: 'hkdfSha256(txHash, concat(k1, k2), ...)', note: 'Binds both secrets to txHash (hash of the handshake transcript) so breaking either alone fails.' },
    ],
    transfer: {
      q: 'New case: An attacker knows X25519 secret ecdh_ss AND flips 1 bit inside the ML-KEM ciphertext ct. What happens on Alice’s side?',
      options: [
        'Alice’s FO decaps outputs H(z || ct), derives a mismatched HKDF key, and HMAC rejects the frame',
        'X25519 supplies a fallback key so the message still decrypts',
        'Alice returns ERR_INVALID_CT before computing HKDF',
      ],
      answer: 0,
      why: 'Under FO implicit rejection, Alice silently replaces k2 with H(z || ct), feeds it into HKDF, derives a key that does not match Bob’s, and drops the forged frame at HMAC verification.',
    },
    takeaway: {
      summary: 'You built every piece of modern post-quantum security from scratch: why cycles break, how ±1 noise & good lattice bases trap attackers, how NTT shrinks keys 256x, how FO & rejection sampling block active leaks, and how hybrid TLS protects traffic today.',
      next: 'Download the full project ZIP below and run node --test tests/pqc.test.mjs locally to verify all unit tests and official NIST test vectors (known-input/known-output verification answers).',
    },
  },
];
