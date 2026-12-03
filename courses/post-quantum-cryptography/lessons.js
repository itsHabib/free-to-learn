// lessons.js — 10 progressive interactive lessons on Post-Quantum Cryptography.
// Every code line is <= 44 chars so a 390px phone screen shows it whole.
export const lessons = [
  {
    id: 'quantum-cycles',
    title: '1. Harvest Now, Decrypt Later & Quantum Cycles',
    hook: `<p>Every encrypted web session uses two tools. First, a <b>key exchange</b> (such as RSA or Diffie-Hellman) lets two strangers agree on a shared secret over public Wi-Fi. Then a fast <b>symmetric cipher</b> (such as <code>AES-256</code>) scrambles your actual data with that secret.</p>
<p>Here is the trap: attackers can record your encrypted traffic today and store it on disk for years (<b>Harvest Now, Decrypt Later</b>). One future quantum computer can crack recorded key exchanges by finding hidden repeating rhythms inside modular powers <code>a^x mod N</code> (remainders around a clock of size <code>N</code>).</p>
<p>Try a tiny toy clock <code>a = 2</code> and <code>N = 15</code>: computing <code>2^x mod 15</code> gives <code>1, 2, 4, 8, 1, 2, 4, 8...</code>—a clean repeating loop of length <b>r = 4</b>.</p>`,
    predict: {
      q: 'Shor’s quantum Fourier transform (QFT) finds hidden periods. Why does it break RSA key exchange yet leave AES-256 intact?',
      options: [
        'QFT requires 256-bit keys and AES uses 128-bit blocks',
        'RSA math has a clean period r; AES output has no period',
        'Quantum computers cannot run XOR gates',
      ],
      answer: 1,
      reveal: 'Modular powers <code>a^x mod N</code> repeat every <code>r</code> steps, so QFT spikes at frequency <code>k/r</code> and reveals factors of <code>N</code>. AES-256 and SHA-256 scramble bits with zero algebraic cycle—leaving only Grover search, which cuts 256-bit strength to 128-bit strength (still unbreakable).',
    },
    lab: 'quantum-cycles',
    labIntro: 'Switch between <b>Modular Power</b> and <b>AES-256 Output</b>, or change <code>a</code> and <code>N</code>. Watch the QFT frequency spectrum.',
    code: [
      '// Shor finds r where a^r = 1 (mod N)',
      'for (let x = 0; x < 32; x++) {',
      '  y[x] = modPow(a, x, N);',
      '}',
      '// QFT spikes at k/r -> factors N!',
    ],
    codeNote: '<code>modPow(a, x, N)</code> computes the remainder of <code>a^x</code> divided by <code>N</code>. Notice the QFT plot only spikes when a period <code>r</code> exists.',
    flip: 'Flip the mode to <b>AES-256 Output</b>. Every frequency bar collapses into flat white noise with no dominant spike—there is no period for QFT to amplify.',
    transfer: {
      q: 'Held-out case: For a = 2 and N = 21, the sequence 2^x mod 21 starts [1, 2, 4, 8, 16, 11, 1, 2...]. What is the period r, and how many spikes appear in a 12-point QFT?',
      options: ['r = 6, spikes at multiples of N/6', 'r = 4, spikes at multiples of N/4', 'No period exists'],
      answer: 0,
      why: '2^6 = 64 = 3*21 + 1, so 2^6 mod 21 = 1 and the loop repeats every 6 steps (r = 6). Any sequence with period 6 places QFT spikes at integer multiples of 1/6.',
    },
  },
  {
    id: 'lwe-trap',
    title: '2. The Row-Reduction Trap: ±1 Noise vs Linear Algebra',
    hook: `<p>If quantum computers break hidden periods, we need a hard problem with <b>no cycles</b>. Enter <b>Learning With Errors (LWE)</b>: multiply a public matrix <code>A</code> by a secret vector <code>s</code>, then add tiny noise <code>e</code>, all modulo prime <code>q = 17</code>.</p>
<p>With zero noise (<code>b = A * s mod 17</code>), high-school row reduction (<b>Gaussian elimination</b>) inverts <code>A</code> and recovers <code>s = [4, 7, 2, 11]</code> in one step.</p>
<p>Now perturb <b>one</b> entry of <code>e</code> from <code>0</code> to <code>+1</code>.</p>`,
    predict: {
      q: 'When you add e[0] = +1 to the first equation and multiply b by A^(-1) mod 17, what happens to the recovered vector?',
      options: [
        'Only entry 0 shifts by +1; the rest stay [7, 2, 11]',
        'Every entry scrambles across 0..16',
        'Gaussian elimination throws a division-by-zero error',
      ],
      answer: 1,
      reveal: 'Because <code>A^(-1) mod 17</code> has large spread-out entries across every column, multiplying by <code>e = [1, 0, 0, 0]</code> adds column 0 of <code>A^(-1)</code> to <code>s</code>! Wrap-around modulo 17 turns a tiny ±1 nudge into uniform chaos.',
    },
    lab: 'lwe-trap',
    labIntro: 'Toggle error vector <code>e</code> between zero and <code>±1</code> noise, or nudge each error slot individually. Inspect <code>A^(-1) * e mod 17</code>.',
    code: [
      '// LWE: b = (A * s + e) mod 17',
      'const b = vecAddMod(matVec(A, s), e);',
      '// Attacker inverts A:',
      'const guess = matVec(invA, b);',
      '// guess = s + invA * e -> chaos!',
    ],
    codeNote: '<code>invA</code> is the exact modular matrix inverse of <code>A</code> modulo 17. When <code>e = 0</code>, <code>invA * b = s</code>. When <code>e != 0</code>, <code>invA * e</code> floods every coordinate.',
    flip: 'Reset all four noise slots to <code>0</code>, then bump just <code>e[2]</code> to <code>-1</code>. Watch all four entries of <code>guess</code> jump away from <code>[4, 7, 2, 11]</code> at once.',
    transfer: {
      q: 'Held-out case: Suppose A^(-1) mod 17 has first column [6, 12, 3, 9]. If s = [4, 7, 2, 11] and e = [1, 0, 0, 0], what is entry 0 of guess = (s + A^(-1)*e) mod 17?',
      options: ['5 (just 4 + 1)', '10 (4 + 6 mod 17)', '4 (noise cancels)'],
      answer: 1,
      why: 'Entry 0 is (s[0] + invA[0][0] * 1) mod 17 = (4 + 6) mod 17 = 10. Every coordinate picks up invA[i][0] mod 17.',
    },
  },
  {
    id: 'lattice-basis',
    title: '3. 2D & High-D Lattices: Good Basis vs Skewed Basis',
    hook: `<p>Why could the legitimate key holder remove noise when row reduction failed? Because the key holder owns a <b>short, nearly perpendicular basis</b> for a grid of points called a <b>lattice</b>.</p>
<p>Two basis vectors span every grid point via integer combinations. Our secret basis <code>B_good = [(4, 1), (1, 4)]</code> forms compact near-squares. An attacker sees a <b>skewed public basis</b> <code>B_bad = [(16, 19), (11, 14)]</code>.</p>
<p>Both bases generate the <b>exact same</b> infinite grid of dots (determinant <code>15</code>).</p>`,
    predict: {
      q: 'We start at lattice point (5, 5), add noise (+0.9, -0.8), and round to the nearest basis coordinates (Babai rounding). Which basis snaps back to (5, 5)?',
      options: [
        'Both snap back because they span the same grid',
        'Good basis snaps to (5, 5); skewed basis leaps away',
        'Neither works with fractional noise',
      ],
      answer: 1,
      reveal: 'To solve <code>B_bad * u = target</code>, the nearly parallel columns cancel each other unless coefficients <code>u</code> are huge. Tiny noise blows up into ±2 integer flips—snapping to a far-away lattice dot.',
    },
    lab: 'lattice-basis',
    labIntro: 'Click anywhere on the 2D lattice grid or toggle <b>Good Basis</b> vs <b>Skewed Public Basis</b>. Watch the nearest-plane cell stretch into a needle.',
    code: [
      'function babaiRound(basis, target) {',
      '  const u = solve2x2(basis, target);',
      '  const snap = u.map(Math.round);',
      '  return matVec(basis, snap);',
      '} // Skewed basis amplifies noise!',
    ],
    codeNote: '<code>solve2x2</code> writes <code>target</code> in basis coordinates <code>u</code>; rounding <code>u</code> picks a cell. At 768 dimensions, finding a short basis from a skewed one has no known polynomial quantum or classical algorithm.',
    flip: 'Set noise radius to <code>1.35</code> and compare the 200-trial success rate: <code>B_good</code> lands near <code>95%+</code> while <code>B_bad</code> collapses below <code>15%</code>.',
    transfer: {
      q: 'Held-out case: Two 2D bases have determinant 15. Basis X has vector lengths 4.1 and 4.1; Basis Y has lengths 24.8 and 17.8. Which basis gives a tighter rounding box?',
      options: ['Basis X (short, near-orthogonal)', 'Basis Y (longer vectors cover more error)', 'Both have identical rounding boxes'],
      answer: 0,
      why: 'Shorter, nearly perpendicular vectors keep the inverse B^(-1) small, so small target noise stays inside [-0.5, +0.5] in basis coordinates.',
    },
  },
  {
    id: 'poly-ntt',
    title: '4. Shrinking Matrices 256x: Polynomial Rings & NTT',
    hook: `<p>Plain LWE needs a giant <code>768 x 768</code> random matrix—nearly <b>600 KB</b> per public key. <b>ML-KEM</b> shrinks that matrix <code>256x</code> by packing vectors into <b>polynomials</b> modulo <code>(X^n + 1, q = 3329)</code>.</p>
<p>When a product hits degree <code>n</code> or higher, <code>X^n</code> wraps around to <code>-1</code> (<b>negacyclic wrap</b>). That single shift turns one vector into an entire structured matrix.</p>
<p>To multiply fast, ML-KEM uses the <b>Number Theoretic Transform (NTT)</b>—a finite-field twin of the FFT.</p>`,
    predict: {
      q: 'Multiply (3 + 2X) by (1 + X) in a degree-2 ring where X^2 = -1 mod 3329. What is the constant term (coefficient of X^0)?',
      options: ['3', '1 (from 3*1 - 2*1)', '5 (from 3 + 2)'],
      answer: 1,
      reveal: 'Expanding gives <code>3 + 5X + 2X^2</code>. Since <code>X^2 = -1</code>, the <code>2X^2</code> term wraps back as <code>-2</code>, making the constant term <code>3 - 2 = 1</code>.',
    },
    lab: 'poly-ntt',
    labIntro: 'Edit polynomial coefficients <code>a</code> and <code>b</code> (<code>n = 8, q = 3329</code>), toggle <b>Negacyclic vs Cyclic</b> wrap, and compare <code>64</code> schoolbook products vs <code>8</code> NTT products.',
    code: [
      'for (let i = 0; i < n; i++)',
      '  for (let j = 0; j < n; j++) {',
      '    const s = i + j >= n ? -1 : 1;',
      '    const k = (i + j) % n;',
      '    c[k] = modQ(c[k] + s * a[i] * b[j]);',
      '  } // NTT cuts O(n^2) to O(n log n)',
    ],
    codeNote: 'Over prime <code>q = 3329</code>, <code>17^128 = -1 (mod 3329)</code> and <code>2642^8 = -1 (mod 3329)</code>. Evaluating polynomials at powers of <code>2642</code> turns convolution into 8 scalar multiplications.',
    flip: 'Switch <b>Wrap Rule</b> from <code>X^n = -1</code> to <code>X^n = +1</code>. Notice the wrapped coefficients flip sign while <b>NTT Multiply</b> matches the negacyclic schoolbook product bit-for-bit.',
    transfer: {
      q: 'Held-out case: For n = 256, schoolbook polynomial multiplication takes n^2 = 65,536 scalar multiplications. Roughly how many does NTT-domain pointwise multiplication take after transform?',
      options: ['256 pointwise muls (256x fewer)', '65,536 muls (same count)', '128 additions only'],
      answer: 0,
      why: 'Once transformed into NTT coordinates, polynomial multiplication is strictly element-wise: 256 (or 128 degree-1 pairs in full ML-KEM) products instead of 65,536.',
    },
  },
  {
    id: 'mlkem-clock',
    title: '5. Agreeing Across Noise: The 0 vs 1665 ML-KEM Clock',
    hook: `<p>During lattice key exchange, Alice sends a bit hidden inside a noisy modular integer modulo <code>q = 3329</code>. Alice encodes bit <code>0</code> at <code>0</code> (12 o’clock) and bit <code>1</code> at <code>1665</code> (6 o’clock).</p>
<p>Noise shifts Bob’s received value around the clock face. To extract the bit, Bob runs <b>compress_1(v)</b>: output <code>1</code> if <code>v</code> is closer to <code>1665</code> than to <code>0</code>, otherwise output <code>0</code>.</p>
<p>Because <code>3329 / 4 = 832.25</code>, the decision boundary sits at <code>833</code> and <code>2496</code>.</p>`,
    predict: {
      q: 'Alice wants to send bit 1 (1665), or bit 0 (0). Suppose Bob receives v = 820 after noise. What does compress_1(820) decode to?',
      options: [
        '1, because 820 is closer to 1665',
        '0, because 820 is closer to 0 (distance 820 < 845)',
        'Error: 820 is not an integer multiple of 1665',
      ],
      answer: 1,
      reveal: 'Distance from <code>820</code> to <code>0</code> is <code>820</code>; distance to <code>1665</code> is <code>|1665 - 820| = 845</code>. Since <code>820 &lt; 845</code>, <code>compress_1(820)</code> returns <code>0</code>. Only values in <code>[833, 2496]</code> decode to <code>1</code>.',
    },
    lab: 'mlkem-clock',
    labIntro: 'Drag the <b>Noise</b> slider around the <code>q = 3329</code> clock face and toggle Alice’s transmitted bit <code>0</code> vs <code>1</code>.',
    code: [
      'const decompress1 = (b) => b ? 1665 : 0;',
      'function compress1(v) {',
      '  const x = ((v % 3329) + 3329) % 3329;',
      '  return Math.floor((2*x + 1664)/3329) & 1;',
      '} // 1 iff 833 <= x <= 2496',
    ],
    codeNote: 'This integer formula matches NIST FIPS 203 <code>Compress_1</code> exactly with zero floating-point rounding drift.',
    flip: 'Select Alice bit <code>1</code> (<code>1665</code>) and push noise from <code>+400</code> to <code>+840</code>. Bob lands at <code>2505</code>, crosses the <code>2496</code> 9-o’clock boundary, and flips from <code>1</code> to <code>0</code>.',
    transfer: {
      q: 'Held-out case: Alice encodes bit 1 as 1665. Bob receives v = 2496. What does compress_1(2496) output, and what happens at v = 2497?',
      options: ['2496 -> 1; 2497 -> 0', 'Both -> 1', '2496 -> 0; 2497 -> 1'],
      answer: 0,
      why: 'Distance from 2496 to 1665 is 831 (< 833 to 0 via wrap-around 3329), so 2496 -> 1. At 2497, distance to 0 is 3329 - 2497 = 832, equal to 2497 - 1665 = 832, and floor((4994+1664)/3329) = 2 -> 0.',
    },
  },
  {
    id: 'fo-cca',
    title: '6. Chosen-Ciphertext Attacks & Fujisaki-Okamoto (FIPS 203)',
    hook: `<p>Watch out: plain noisy lattice encryption only resists passive eavesdroppers (<b>CPA security</b>). If an active attacker tweaks one ciphertext coefficient and checks whether your server accepts or rejects, every reply leaks <b>one bit of your secret key</b>.</p>
<p>Over just <code>~32</code> crafted probes, an attacker binary-searches every coefficient of your secret polynomial <code>s</code>.</p>
<p>FIPS 203 <b>ML-KEM</b> blocks this with the <b>Fujisaki-Okamoto (FO) transform</b>.</p>`,
    predict: {
      q: 'Under the Fujisaki-Okamoto transform, what does decaps do when a tampered ciphertext fails re-encryption?',
      options: [
        'Throws ERR_INVALID_CIPHERTEXT immediately',
        'Returns a pseudorandom fallback key H(z || c) with no error signal',
        'Retries decryption with noise set to zero',
      ],
      answer: 1,
      reveal: 'Returning an explicit error leaks whether the decrypted message matched the expected boundary—allowing key recovery! FO re-encrypts candidate <code>m</code> using deterministic coins <code>r = G(m || H(pk))</code>. On mismatch, it silently returns <code>H(z || c)</code> using secret seed <code>z</code>.',
    },
    lab: 'fo-cca',
    labIntro: 'Toggle <b>Decaps Mode</b> between <code>Naive Explicit Error</code> and <code>FIPS 203 FO (Implicit Reject)</code>, then click <b>Run CCA Probe Attack</b>.',
    code: [
      'const m = pkeDecrypt(sk, c);',
      'const [K, r] = hashG(m, pkHash);',
      'const cCheck = pkeEncrypt(pk, m, r);',
      'const Krej = hashJ(sk.z, c);',
      'return ctEqual(c, cCheck) ? K : Krej;',
    ],
    codeNote: 'Because <code>ctEqual</code> runs in constant time and never branches on secret data, forged ciphertexts produce valid-looking random garbage <code>Krej</code>—starving the oracle.',
    flip: 'Run the probe attack in <code>Naive</code> mode (all 8 coefficients of <code>s[0]</code> leak in 33 queries), then switch to <code>FIPS 203 FO</code> and rerun: <code>0</code> bits leaked.',
    transfer: {
      q: 'Held-out case: Suppose an engineer optimizes ML-KEM decapsulation by returning null and logging "bad re-encrypt" instead of computing H(z || c). What security property breaks?',
      options: [
        'Nothing breaks; rejecting bad packets is safer',
        'IND-CCA2 breaks: the error signal creates a key-recovery oracle',
        'Only forward secrecy breaks',
      ],
      answer: 1,
      why: 'Even a single error/ok bit or timing difference lets an attacker craft boundary-straddling ciphertexts and extract the secret key s coefficient by coefficient.',
    },
  },
  {
    id: 'mldsa-reject',
    title: '7. Lattice Signatures Without Leaking s: ML-DSA Rejection',
    hook: `<p>How do you prove you own a secret lattice key <code>s</code> without revealing it? In <b>ML-DSA (FIPS 204)</b>, the signer picks a random mask <code>y</code> in <code>[-gamma1, +gamma1]</code>, commits to <code>w = A * y</code>, hashes <code>c = H(w || msg)</code>, and outputs <code>z = y + c * s</code>.</p>
<p>Wait: <code>z</code> is shifted by <code>+c * s</code>. Over <code>1,000</code> signatures, the average of <code>z</code> drifts right onto <code>c * s</code>.</p>
<p>Unless the signer throws away boundary signatures with <b>rejection sampling</b>.</p>`,
    predict: {
      q: 'Suppose y is uniform in [-100, +100] and c * s = +12. Without filtering, what is the average value of z = y + 12 across 1,000 signatures?',
      options: ['0, because y is uniform', '+12, exposing c * s directly', '+100'],
      answer: 1,
      reveal: 'Because <code>mean(y) = 0</code>, <code>mean(y + 12) = +12</code>! Any attacker collecting ~1,000 public signatures averages <code>z</code>, divides by <code>c</code>, and reads secret <code>s</code> straight off the histogram.',
    },
    lab: 'mldsa-reject',
    labIntro: 'Generate 1,000 signatures with <b>Rejection Sampling OFF</b> vs <b>ON (||z||_inf &lt; gamma1 - beta)</b> and watch the distribution box.',
    code: [
      'while (true) {',
      '  const y = sampleUniform(-gamma1, gamma1);',
      '  const z = y + c * s;',
      '  if (Math.abs(z) < gamma1 - beta) return z;',
      '} // Retry with fresh y if near edge!',
    ],
    codeNote: 'When <code>|z| &lt; gamma1 - beta</code> (here <code>100 - 12 = 88</code>), every accepted <code>z</code> could have come from a valid <code>y</code> regardless of <code>c * s</code>—making the output strictly uniform on <code>[-87, +87]</code>.',
    flip: 'Toggle <b>Rejection Sampling</b> from <code>OFF</code> to <code>ON</code>. Watch the histogram snap into a centered flat box with <code>mean(z) ~ 0</code> and estimated secret <code>s ~ 0</code>.',
    transfer: {
      q: 'Held-out case: If gamma1 = 100 and beta = 12, a signer computes z = +91. What must ML-DSA do with this z?',
      options: [
        'Publish it because 91 < 100',
        'Discard z and restart with a fresh random mask y',
        'Clamp z down to 87',
      ],
      answer: 1,
      why: '91 >= 88 (gamma1 - beta), so z could only arise from a positive c*s shift (since y <= 100). Publishing it leaks s; clamping breaks A*z - c*t == w. It must be rejected and retried.',
    },
  },
  {
    id: 'slh-dsa',
    title: '8. Stateless Hash Backup: SLH-DSA (WOTS+ & Merkle Trees)',
    hook: `<p>Lattice math has survived decades of cryptanalysis, yet cautious security teams keep a backup that rests purely on one assumption: <b>SHA-256 is one-way</b>.</p>
<p><b>SLH-DSA (FIPS 205)</b> builds signatures from tiny hash chains called <b>WOTS+</b>. To sign a hex digit <code>d</code> (<code>0..15</code>), you hash a secret seed <code>d</code> times forward and release that intermediate link.</p>
<p>A verifier hashes it the remaining <code>15 - d</code> times and checks the public top.</p>`,
    predict: {
      q: 'Alice signs digit d = 6 by releasing hash step 6. Without a checksum, why can an attacker forge digit 9 (> 6) yet never digit 4 (< 6)?',
      options: [
        'Step 9 is just 3 more hashes forward; step 4 needs inverting SHA-256',
        'Both 4 and 9 can be forged forward',
        'Neither can be forged without the root key',
      ],
      answer: 0,
      reveal: 'Anyone can hash step 6 three more times to reach step 9! Going backward to step 4 requires inverting SHA-256. Adding a <b>checksum digit</b> <code>15 - d</code> fixes this: raising <code>d</code> from 6 to 9 lowers the checksum from 9 to 6—forcing an impossible backward hash.',
    },
    lab: 'slh-dsa',
    labIntro: 'Pick a message digit (<code>0..15</code>), try forging a higher digit with <b>Checksum OFF vs ON</b>, and click leaves in the <b>8-Leaf Merkle Tree</b>.',
    code: [
      'function wotsSign(sk, d) {',
      '  const csum = 15 - d;',
      '  return [chain(sk[0], d),',
      '          chain(sk[1], csum)];',
      '} // Raising d lowers csum -> impossible!',
    ],
    codeNote: 'Because one WOTS+ key signs only one message safely, SLH-DSA packs thousands of WOTS+ public keys under a <b>Merkle tree</b> so one 32-byte root verifies them all.',
    flip: 'Sign digit <code>6</code>, try forging <code>9</code> with Checksum <code>OFF</code> (forges!), then flip Checksum <code>ON</code>: the checksum chain rejects the forgery immediately.',
    transfer: {
      q: 'Held-out case: You sign a 1-digit message d = 10 using WOTS+ with checksum c = 15 - d = 5. Can an attacker forge d = 7 or d = 13?',
      options: ['Neither: 7 needs inverting message chain, 13 needs inverting checksum chain', 'Can forge 13 only', 'Can forge 7 only'],
      answer: 0,
      why: 'For d = 7 < 10, the message chain must move backward from 10 to 7. For d = 13 > 10, checksum drops from 5 to 2, moving backward on the checksum chain.',
    },
  },
  {
    id: 'tls-wire',
    title: '9. TLS Wire Reality: Why X25519MLKEM768 Rules the Web',
    hook: `<p>Math is half the battle; the other half is fitting keys inside real Internet packets. A classic <code>X25519</code> key share is <b>32 bytes</b>. <code>ML-KEM-768</code> jumps to <b>1,184 B</b> public keys and <b>1,088 B</b> ciphertexts.</p>
<p>Meanwhile, a standard TCP segment holds <b>1,460 bytes</b> (<b>MSS</b>), and a fresh connection sends up to <b>10 packets</b> (<code>14,600 B</code>, called <b>initcwnd</b>) before pausing for an acknowledgement.</p>`,
    predict: {
      q: 'A browser sends ClientHello (~240 B headers) plus an X25519MLKEM768 key share (32 + 1,184 = 1,216 B). Does it fit in one 1,460 B TCP packet?',
      options: [
        'Yes: 240 + 1,216 = 1,456 B <= 1,460 B MSS',
        'No: it spills into 4 packets',
        'No: ML-KEM keys are 32 KB',
      ],
      answer: 0,
      reveal: '<code>240 + 1,216 = 1,456 bytes</code>—just <b>4 bytes</b> under a single 1,460 B Ethernet TCP packet! That is why browsers use <b>X25519MLKEM768</b> with existing <b>ECDSA</b> certificates first: zero extra ClientHello packets and zero extra round trips.',
    },
    lab: 'tls-wire',
    labIntro: 'Mix and match <b>Key Exchange</b> (<code>X25519</code>, <code>ML-KEM-768</code>, <code>Hybrid</code>) and <b>Certificate Signatures</b> (<code>ECDSA</code>, <code>ML-DSA-65</code>, <code>SLH-DSA</code>). Watch the <code>14,600 B</code> TCP <code>initcwnd</code> cliff.',
    code: [
      '// IETF X25519MLKEM768 hybrid combiner:',
      'const ikm = concat(ecdh_ss, mlkem_ss);',
      'const key = hkdfSha256(',
      '  transcriptHash, ikm, "X25519MLKEM768", 32',
      '); // Safe if EITHER primitive holds!',
    ],
    codeNote: 'Concatenating both shared secrets inside <b>HKDF-SHA256</b> guarantees the session key stays secret even if a future attack breaks <i>either</i> X25519 or ML-KEM.',
    flip: 'Switch <b>Certificate Signatures</b> from <code>ECDSA (64 B)</code> to <code>ML-DSA-65 (3,309 B)</code> to <code>SLH-DSA-128s (7,856 B)</code>. Watch the server certificate flight blow past the 10-packet <code>initcwnd</code> wall.',
    transfer: {
      q: 'Held-out case: A server sends 2 certificates plus CertificateVerify using SLH-DSA-128s (3 signatures * 7,856 B = 23,568 B). Can that ServerHello flight finish within 10 TCP packets (14,600 B)?',
      options: ['No: needs >= 17 packets and triggers an extra RTT stall', 'Yes: TLS compresses signatures by 90%', 'Yes: fits in 8 packets'],
      answer: 0,
      why: 'Signatures are pseudorandom hashes and cannot be compressed. 23,568+ bytes exceeds 14,600 B (10 * 1,460 B), stalling for a TCP ACK and adding +1 full round trip.',
    },
  },
  {
    id: 'capstone',
    title: '10. Capstone: Hybrid X25519 + Baby-ML-KEM Channel & Project',
    hook: `<p>Now connect every layer into one runnable encrypted channel: <b>X25519</b> + <b>Baby-ML-KEM</b> key agreement, <b>FO tamper rejection</b>, <b>HKDF-SHA256</b> key combination, <b>ML-DSA</b> transcript authentication, and <b>HMAC-SHA256</b> encrypted messages.</p>
<p>You can test live fault injections right here, then download the complete zero-dependency Node.js project archive with <b>65 unit tests</b>.</p>`,
    predict: {
      q: 'Suppose an attacker uses a quantum computer to recover X25519 shared secret ecdh_ss, while ML-KEM stays unbroken. Does HKDF(ecdh_ss || mlkem_ss) leak the session key?',
      options: [
        'Yes: leaking half of HKDF input leaks half the key',
        'No: as long as mlkem_ss is secret, HKDF output is indistinguishable from random',
        'Yes: X25519 overrides ML-KEM',
      ],
      answer: 1,
      reveal: 'HKDF acts as a randomness extractor over concatenated inputs: if <b>either</b> <code>ecdh_ss</code> or <code>mlkem_ss</code> has 256 bits of min-entropy unknown to the attacker, the derived session key remains completely secret.',
    },
    lab: 'capstone',
    labIntro: 'Run a live handshake, inject quantum breaks or active tampering, and download the standalone Node.js project (<code>node --test tests/pqc.test.mjs</code>).',
    code: [
      'const k1 = x25519(aliceSk, bobPk);',
      'const k2 = kemDecaps8(aliceKemSk, ct);',
      'const key = hkdfSha256(',
      '  txHash, concat(k1, k2), "pqc-tls", 32',
      '); // Hybrid + FO + ML-DSA verified!',
    ],
    codeNote: 'Notice that tampering with even 1 coefficient of <code>ct</code> triggers FO implicit rejection: Alice derives a different <code>k2</code>, so HMAC verification rejects the message cleanly.',
    flip: 'Enable <b>Break X25519 (Quantum)</b>: channel remains secure. Then toggle <b>Tamper Ciphertext Byte</b>: FO implicit rejection scrambles Alice’s derived key and drops the forged frame with <code>ERR_HMAC_TAMPERED</code>.',
    transfer: {
      q: 'Held-out case: What happens in this hybrid channel if an attacker flips 1 bit in the ML-KEM ciphertext AND knows the X25519 shared secret?',
      options: [
        'Alice decapsulates H(z || ct), derives a mismatched HKDF key, and HMAC rejects the frame',
        'X25519 supplies the fallback key so the message still decrypts',
        'Alice returns ERR_INVALID_CT before computing HKDF',
      ],
      answer: 0,
      why: 'Under FO implicit rejection, Alice never knows the ciphertext was tampered during decaps—she feeds H(z || ct) into HKDF, producing a key different from Bob’s, and AEAD/HMAC drops the forged packet.',
    },
  },
];
