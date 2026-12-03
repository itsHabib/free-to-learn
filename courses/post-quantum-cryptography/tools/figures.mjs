#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as PQC from '../pqc-engine.js';

const here = dirname(fileURLToPath(import.meta.url));
const figuresDir = join(here, '..', 'lessons', 'figures');
const checkOnly = process.argv.includes('--check');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function wrapSvg(w, h, desc, body) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(desc)}">`,
    `  <desc>${esc(desc)}</desc>`,
    `  <rect width="${w}" height="${h}" fill="#FAF8F4"/>`,
    ...body.map((l) => '  ' + l),
    `</svg>`,
    '',
  ].join('\n');
}

function buildAll() {
  const out = {};

  // 01: Quantum cycles wave + QFT spikes vs AES flat spectrum
  {
    const rsa = PQC.analyzeCycleVsAes({ a: 2, N: 15, length: 16, mode: 'rsa' });
    const aes = PQC.analyzeCycleVsAes({ a: 2, N: 15, length: 16, mode: 'aes' });
    const rsaBars = rsa.spectrum.slice(1, 15).map((m, i) => {
      const h = Math.max(4, Math.round(m * 62));
      const fill = m > 0.6 ? '#dc2626' : '#94a3b8';
      return `<rect x="${24 + i * 14}" y="${152 - h}" width="10" height="${h}" rx="2" fill="${fill}"/>`;
    });
    const aesBars = aes.spectrum.slice(1, 15).map((m, i) => {
      const h = Math.max(4, Math.round(m * 62));
      return `<rect x="${278 + i * 14}" y="${152 - h}" width="10" height="${h}" rx="2" fill="#0d9488"/>`;
    });
    const wavePts = rsa.seq.slice(0, 12).map((v, i) => `${24 + i * 18},${78 - Math.round((v / 15) * 24)}`).join(' ');
    out['01-quantum-cycles.svg'] = wrapSvg(520, 210, `Modular power 2^x mod 15 repeats every ${rsa.period} steps with QFT peak ratio ${rsa.peakRatio}, while AES-256 has no period and peak ratio ${aes.peakRatio}.`, [
      `<text x="16" y="24" font-family="Georgia,serif" font-size="14.5" font-weight="bold" fill="#8a1c1c">Shor QFT Spikes (r=${rsa.period}) vs AES Flat Spectrum</text>`,
      `<rect x="16" y="36" width="234" height="132" rx="8" fill="#ffffff" stroke="#d9d3c6"/>`,
      `<text x="24" y="53" font-family="Helvetica,Arial,sans-serif" font-size="11.5" font-weight="bold" fill="#dc2626">2^x mod 15: period r=${rsa.period} (${rsa.peakRatio}x spike)</text>`,
      `<polyline points="${wavePts}" fill="none" stroke="#1d4ed8" stroke-width="2"/>`,
      ...rsaBars,
      `<rect x="270" y="36" width="234" height="132" rx="8" fill="#ffffff" stroke="#d9d3c6"/>`,
      `<text x="278" y="53" font-family="Helvetica,Arial,sans-serif" font-size="11.5" font-weight="bold" fill="#0d9488">AES-256: no period (${aes.peakRatio}x flat)</text>`,
      `<line x1="278" y1="68" x2="486" y2="68" stroke="#0d9488" stroke-width="2" stroke-dasharray="4 3"/>`,
      ...aesBars,
      `<text x="16" y="192" font-family="Georgia,serif" font-size="12" fill="#6a645a">Shor amplifies algebraic cycles; symmetric ciphers have none to amplify.</text>`,
    ]);
  }

  // 02: LWE row-reduction trap
  {
    const clean = PQC.solveLwe({ e: [0, 0, 0, 0] });
    const noisy = PQC.solveLwe({ e: [1, 0, -1, 1] });
    const cellsClean = clean.recovered.map((v, i) =>
      `<rect x="${26 + i * 48}" y="96" width="42" height="32" rx="4" fill="#dff0e2" stroke="#1a6b2f"/>` +
      `<text x="${47 + i * 48}" y="116" text-anchor="middle" font-family="Menlo,monospace" font-size="12" font-weight="bold" fill="#1a6b2f">${v}</text>`
    );
    const cellsNoisy = noisy.recovered.map((v, i) =>
      `<rect x="${278 + i * 48}" y="96" width="42" height="32" rx="4" fill="#f9d2d2" stroke="#8a1c1c"/>` +
      `<text x="${299 + i * 48}" y="116" text-anchor="middle" font-family="Menlo,monospace" font-size="12" font-weight="bold" fill="#8a1c1c">${v}</text>`
    );
    out['02-lwe-trap.svg'] = wrapSvg(520, 210, `Zero noise recovers [${clean.recovered.join(',')}] exactly, while tiny +-1 noise scatters Gaussian elimination to [${noisy.recovered.join(',')}].`, [
      `<text x="16" y="24" font-family="Georgia,serif" font-size="14.5" font-weight="bold" fill="#8a1c1c">Gaussian Elimination on A*s + e (mod 17)</text>`,
      `<rect x="16" y="38" width="234" height="128" rx="8" fill="#ffffff" stroke="#1a6b2f"/>`,
      `<text x="26" y="58" font-family="Helvetica,Arial,sans-serif" font-size="12" font-weight="bold" fill="#1a6b2f">e = [0, 0, 0, 0] -> Exact s</text>`,
      `<text x="26" y="78" font-family="Menlo,monospace" font-size="11" fill="#6a645a">b = [${clean.b.join(', ')}]</text>`,
      ...cellsClean,
      `<text x="26" y="152" font-family="Menlo,monospace" font-size="11" fill="#1a6b2f">0 coordinate error</text>`,
      `<rect x="270" y="38" width="234" height="128" rx="8" fill="#ffffff" stroke="#8a1c1c"/>`,
      `<text x="278" y="58" font-family="Helvetica,Arial,sans-serif" font-size="12" font-weight="bold" fill="#8a1c1c">e = [1, 0, -1, 1] -> Chaos</text>`,
      `<text x="278" y="78" font-family="Menlo,monospace" font-size="11" fill="#6a645a">inv(A)*e scrambles all 4</text>`,
      ...cellsNoisy,
      `<text x="278" y="152" font-family="Menlo,monospace" font-size="11" fill="#8a1c1c">max error = ${noisy.maxErr} mod 17</text>`,
      `<text x="16" y="192" font-family="Georgia,serif" font-size="12" fill="#6a645a">Inverting A multiplies tiny +-1 errors by large rows modulo 17.</text>`,
    ]);
  }

  // 03: Geometric Lattice Crystal & Basis Comparison
  {
    const good = PQC.testLatticeDecode({ basis: PQC.GOOD_BASIS_2D, originInt: [1, 1], noise: [0.9, -0.8] });
    const bad = PQC.testLatticeDecode({ basis: PQC.BAD_BASIS_2D, originInt: [1, 1], noise: [0.9, -0.8] });
    const goodStats = PQC.latticeSuccessRate(PQC.GOOD_BASIS_2D, 1.35, 200);
    const badStats = PQC.latticeSuccessRate(PQC.BAD_BASIS_2D, 1.35, 200);
    const dots = [];
    for (let gx = 0; gx < 6; gx++) {
      for (let gy = 0; gy < 4; gy++) {
        dots.push(`<circle cx="${36 + gx * 36}" cy="${52 + gy * 28}" r="3.2" fill="#475569"/>`);
      }
    }
    out['03-lattice-basis.svg'] = wrapSvg(520, 210, `Good basis snaps to (${good.point.join(',')}) with ${goodStats.pct}% 200-trial success; skewed basis misses to (${bad.point.join(',')}) with ${badStats.pct}% success.`, [
      `<text x="16" y="24" font-family="Georgia,serif" font-size="14.5" font-weight="bold" fill="#8a1c1c">Lattice Geometry: Good Basis (${goodStats.pct}%) vs Skewed (${badStats.pct}%)</text>`,
      `<rect x="16" y="36" width="234" height="132" rx="8" fill="#ffffff" stroke="#0d9488"/>`,
      ...dots,
      `<polygon points="72,108 108,100 116,72 80,80" fill="#0d9488" fill-opacity="0.22" stroke="#0d9488" stroke-width="2"/>`,
      `<circle cx="108" cy="80" r="14" fill="#d97706" fill-opacity="0.24" stroke="#d97706" stroke-dasharray="3 2"/>`,
      `<circle cx="116" cy="86" r="4" fill="#d97706"/>`,
      `<text x="24" y="158" font-family="Menlo,monospace" font-size="11" fill="#0d9488">Good [(4,1),(1,4)] -> (5,5) ✓</text>`,
      `<rect x="270" y="36" width="234" height="132" rx="8" fill="#ffffff" stroke="#dc2626"/>`,
      `<polygon points="292,146 476,56 444,64 260,154" fill="#dc2626" fill-opacity="0.16" stroke="#dc2626" stroke-width="2"/>`,
      `<circle cx="380" cy="100" r="14" fill="#d97706" fill-opacity="0.24" stroke="#d97706" stroke-dasharray="3 2"/>`,
      `<line x1="380" y1="100" x2="462" y2="62" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 2"/>`,
      `<circle cx="462" cy="62" r="5" fill="#dc2626"/>`,
      `<text x="278" y="158" font-family="Menlo,monospace" font-size="11" fill="#dc2626">Skewed needle -> misses by ${bad.errorDist}</text>`,
      `<text x="16" y="192" font-family="Georgia,serif" font-size="12" fill="#6a645a">Both span the same lattice (det=15); skewed needles amplify small +e noise.</text>`,
    ]);
  }

  // 04: Polynomial ring & NTT butterfly
  {
    const a = [3, 2, 1, 5, 7, 4, 2, 1];
    const b = [1, 1, 4, 2, 0, 3, 1, 2];
    const sb = PQC.polyMul(a, b, { negacyclic: true });
    const nt = PQC.nttMul8(a, b);
    out['04-poly-ntt.svg'] = wrapSvg(520, 210, `Direct O(n^2) multiply (${sb.mulOps} muls) and NTT (${nt.mulOps} muls) both compute the same mod 3329 polynomial product.`, [
      `<text x="16" y="24" font-family="Georgia,serif" font-size="14.5" font-weight="bold" fill="#8a1c1c">Negacyclic Ring (X^n = -1 mod 3329): O(n^2) vs NTT</text>`,
      `<rect x="16" y="38" width="234" height="128" rx="8" fill="#ffffff" stroke="#b45309"/>`,
      `<text x="26" y="58" font-family="Helvetica,Arial,sans-serif" font-size="12" font-weight="bold" fill="#b45309">Schoolbook Convolution</text>`,
      `<circle cx="76" cy="106" r="28" fill="none" stroke="#b45309" stroke-width="2" stroke-dasharray="5 3"/>`,
      `<text x="76" y="110" text-anchor="middle" font-family="Menlo,monospace" font-size="11" fill="#b45309">X^8=-1</text>`,
      `<text x="116" y="96" font-family="Menlo,monospace" font-size="11" fill="#1d1b16">n=8: ${sb.mulOps} muls</text>`,
      `<text x="116" y="118" font-family="Menlo,monospace" font-size="11" fill="#8a1c1c">n=256: 65,536</text>`,
      `<rect x="270" y="38" width="234" height="128" rx="8" fill="#ffffff" stroke="#0d9488"/>`,
      `<text x="280" y="58" font-family="Helvetica,Arial,sans-serif" font-size="12" font-weight="bold" fill="#0d9488">NTT Butterfly (w=2642)</text>`,
      `<line x1="292" y1="86" x2="352" y2="122" stroke="#0d9488" stroke-width="2"/>`,
      `<line x1="292" y1="122" x2="352" y2="86" stroke="#1d4ed8" stroke-width="2"/>`,
      `<circle cx="292" cy="86" r="4" fill="#0d9488"/><circle cx="292" cy="122" r="4" fill="#1d4ed8"/>`,
      `<circle cx="352" cy="86" r="4" fill="#0d9488"/><circle cx="352" cy="122" r="4" fill="#1d4ed8"/>`,
      `<text x="366" y="96" font-family="Menlo,monospace" font-size="11" fill="#0d9488">n=8: ${nt.mulOps} muls</text>`,
      `<text x="366" y="118" font-family="Menlo,monospace" font-size="11" fill="#0d9488">n=256: 256 (256x!)</text>`,
      `<text x="16" y="192" font-family="Georgia,serif" font-size="12" fill="#6a645a">Evaluating at primitive roots turns dense matrix-poly products pointwise.</text>`,
    ]);
  }

  // 05: ML-KEM 0 vs 1665 Clock
  {
    const ok = PQC.mlkemClockStep({ bit: 1, noise: 24 });
    const flip = PQC.mlkemClockStep({ bit: 1, noise: 840 });
    out['05-mlkem-clock.svg'] = wrapSvg(536, 210, `On q 3329 clock, bit 1 at 1665 with +24 noise (${ok.noisy}) decodes to ${ok.decoded}; +840 noise (${flip.noisy}) crosses 2496 and flips to ${flip.decoded}.`, [
      `<text x="16" y="24" font-family="Georgia,serif" font-size="14.5" font-weight="bold" fill="#8a1c1c">ML-KEM Clock Reconciliation (q = 3329)</text>`,
      `<path d="M 52 112 A 58 58 0 0 1 168 112" fill="none" stroke="#a7f3d0" stroke-width="12"/>`,
      `<path d="M 168 112 A 58 58 0 0 1 52 112" fill="none" stroke="#bfdbfe" stroke-width="12"/>`,
      `<circle cx="110" cy="112" r="58" fill="none" stroke="#1d1b16" stroke-width="1.5"/>`,
      `<line x1="42" y1="112" x2="178" y2="112" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/>`,
      `<line x1="110" y1="112" x2="110" y2="168" stroke="#1d4ed8" stroke-width="2.5"/>`,
      `<line x1="110" y1="112" x2="54" y2="108" stroke="#dc2626" stroke-width="2.5"/>`,
      `<circle cx="110" cy="168" r="5" fill="#1d4ed8"/><circle cx="54" cy="108" r="5" fill="#dc2626"/>`,
      `<text x="110" y="45" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="11.5" font-weight="bold" fill="#059669">0 (Bit 0)</text>`,
      `<text x="110" y="188" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="11.5" font-weight="bold" fill="#1d4ed8">1665 (Bit 1)</text>`,
      `<text x="182" y="116" font-family="Menlo,monospace" font-size="11" fill="#dc2626">832</text>`,
      `<text x="10" y="116" font-family="Menlo,monospace" font-size="11" fill="#dc2626">2497</text>`,
      `<rect x="220" y="44" width="298" height="56" rx="6" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="232" y="68" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">1665 + 24 = ${ok.noisy} -&gt; bit ${ok.decoded} (OK)</text>`,
      `<text x="232" y="88" font-family="Menlo,monospace" font-size="11" fill="#1a6b2f">inside [833, 2496] bit-1 half</text>`,
      `<rect x="220" y="112" width="298" height="56" rx="6" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="232" y="136" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">1665 + 840 = ${flip.noisy} -&gt; bit ${flip.decoded} (FLIP)</text>`,
      `<text x="232" y="156" font-family="Menlo,monospace" font-size="11" fill="#8a1c1c">crossed 2496 into bit-0 half</text>`,
    ]);
  }

  // 06: FO CCA Oracle vs Implicit Rejection
  {
    const kp = PQC.kemKeygen('lesson-6-fo-oracle');
    const naive = PQC.runCcaOracleAttack(kp, { mode: 'naive' });
    const fo = PQC.runCcaOracleAttack(kp, { mode: 'fo' });
    out['06-fo-cca.svg'] = wrapSvg(520, 210, `Naive explicit-error decaps leaks ${naive.leakedCount}/8 secret coefficients in ${naive.queries} probes; FO implicit rejection leaks ${fo.leakedCount} bits.`, [
      `<text x="16" y="24" font-family="Georgia,serif" font-size="14.5" font-weight="bold" fill="#8a1c1c">Chosen-Ciphertext Oracle: Explicit Error vs FIPS 203 FO</text>`,
      `<rect x="16" y="38" width="234" height="128" rx="8" fill="#ffffff" stroke="#8a1c1c"/>`,
      `<text x="28" y="60" font-family="Helvetica,Arial,sans-serif" font-size="12" font-weight="bold" fill="#8a1c1c">Naive CPA (Explicit ERR)</text>`,
      `<rect x="28" y="76" width="84" height="28" rx="4" fill="#f9d2d2" stroke="#8a1c1c"/><text x="70" y="94" text-anchor="middle" font-family="Menlo,monospace" font-size="10.5" fill="#8a1c1c">probe ct'</text>`,
      `<line x1="112" y1="90" x2="144" y2="90" stroke="#8a1c1c" stroke-width="2"/>`,
      `<rect x="146" y="76" width="90" height="28" rx="4" fill="#f9d2d2" stroke="#8a1c1c"/><text x="191" y="94" text-anchor="middle" font-family="Menlo,monospace" font-size="10.5" fill="#8a1c1c">ERR leaks s</text>`,
      `<text x="28" y="132" font-family="Menlo,monospace" font-size="11" fill="#8a1c1c">${naive.queries} probes -> ${naive.leakedCount}/8 leaked</text>`,
      `<rect x="270" y="38" width="234" height="128" rx="8" fill="#ffffff" stroke="#0d9488"/>`,
      `<text x="282" y="60" font-family="Helvetica,Arial,sans-serif" font-size="12" font-weight="bold" fill="#0d9488">FIPS 203 FO Implicit Reject</text>`,
      `<rect x="282" y="76" width="94" height="28" rx="4" fill="#dff0e2" stroke="#0d9488"/><text x="329" y="94" text-anchor="middle" font-family="Menlo,monospace" font-size="10.5" fill="#0d9488">re-enc + ctEq</text>`,
      `<line x1="376" y1="90" x2="404" y2="90" stroke="#0d9488" stroke-width="2"/>`,
      `<rect x="406" y="76" width="84" height="28" rx="4" fill="#dff0e2" stroke="#0d9488"/><text x="448" y="94" text-anchor="middle" font-family="Menlo,monospace" font-size="10.5" fill="#0d9488">H(z || c)</text>`,
      `<text x="282" y="132" font-family="Menlo,monospace" font-size="11" fill="#0d9488">${fo.leakedBits} bits leaked (oracle blind)</text>`,
      `<text x="16" y="192" font-family="Georgia,serif" font-size="12" fill="#6a645a">Implicit rejection denies attackers the 1-bit oracle needed to probe s.</text>`,
    ]);
  }

  // 07: ML-DSA Rejection Sampling histogram bars
  {
    const off = PQC.mldsaSampleBatch({ count: 1000, reject: false, gamma1: 100, beta: 12, c: 4, s: 3, seed: 1 });
    const on = PQC.mldsaSampleBatch({ count: 1000, reject: true, gamma1: 100, beta: 12, c: 4, s: 3, seed: 1 });
    const maxOff = Math.max(...off.bins.map((b) => b.count), 1);
    const maxOn = Math.max(...on.bins.map((b) => b.count), 1);
    const barsOff = off.bins.map((b, i) => {
      const h = Math.max(2, Math.round((b.count / maxOff) * 56));
      return `<rect x="${28 + i * 22}" y="${138 - h}" width="18" height="${h}" fill="#dc2626" opacity="0.82"/>`;
    });
    const barsOn = on.bins.map((b, i) => {
      const h = Math.max(2, Math.round((b.count / maxOn) * 56));
      return `<rect x="${282 + i * 22}" y="${138 - h}" width="18" height="${h}" fill="#0d9488" opacity="0.85"/>`;
    });
    out['07-mldsa-reject.svg'] = wrapSvg(520, 210, `Without rejection, 1000 signatures average ${off.meanZ} (estimating s near ${off.estSecret}); with |z| < 88 rejection, mean is ${on.meanZ} (estimate ${on.estSecret}).`, [
      `<text x="16" y="24" font-family="Georgia,serif" font-size="14.5" font-weight="bold" fill="#8a1c1c">ML-DSA 1,000 Signatures: z = y + c*s (true s = 3)</text>`,
      `<rect x="16" y="36" width="234" height="132" rx="8" fill="#ffffff" stroke="#dc2626"/>`,
      `<text x="26" y="55" font-family="Helvetica,Arial,sans-serif" font-size="11.5" font-weight="bold" fill="#dc2626">Rejection OFF: mean=${off.meanZ} (s~${off.estSecret})</text>`,
      ...barsOff,
      `<text x="26" y="158" font-family="Menlo,monospace" font-size="10.5" fill="#dc2626">shifted box leaks c*s</text>`,
      `<rect x="270" y="36" width="234" height="132" rx="8" fill="#ffffff" stroke="#0d9488"/>`,
      `<text x="280" y="55" font-family="Helvetica,Arial,sans-serif" font-size="11.5" font-weight="bold" fill="#0d9488">Rejection ON: mean=${on.meanZ} (${on.acceptRatePct}%)</text>`,
      ...barsOn,
      `<text x="280" y="158" font-family="Menlo,monospace" font-size="10.5" fill="#0d9488">centered box hides s completely</text>`,
      `<text x="16" y="192" font-family="Georgia,serif" font-size="12" fill="#6a645a">Discarding boundary signatures removes the c*s center shift.</text>`,
    ]);
  }

  // 08: SLH-DSA WOTS+ & Merkle Tree
  {
    const kp = PQC.wotsNibbleKeygen('lesson-8-wots');
    const sig = PQC.wotsNibbleSign(kp.sk, 6);
    const forgeNoCsum = PQC.wotsAttemptForge(kp.pk, 6, 9, sig, { useChecksum: false });
    const forgeWithCsum = PQC.wotsAttemptForge(kp.pk, 6, 9, sig, { useChecksum: true });
    out['08-slh-dsa.svg'] = wrapSvg(520, 210, `Forging digit 9 from signed 6 succeeds with checksum off (${forgeNoCsum.valid}) and fails with checksum on (${forgeWithCsum.valid}).`, [
      `<text x="16" y="24" font-family="Georgia,serif" font-size="14.5" font-weight="bold" fill="#8a1c1c">SLH-DSA WOTS+ Checksum &amp; Merkle Root</text>`,
      `<rect x="16" y="38" width="234" height="128" rx="8" fill="#ffffff" stroke="#8a1c1c"/>`,
      `<text x="26" y="58" font-family="Helvetica,Arial,sans-serif" font-size="12" font-weight="bold" fill="#8a1c1c">WOTS+ Chain (d=6 -> Forge 9)</text>`,
      `<rect x="28" y="76" width="54" height="26" rx="4" fill="#e2e8f0"/><text x="55" y="93" text-anchor="middle" font-family="Menlo,monospace" font-size="11">d = 6</text>`,
      `<line x1="82" y1="89" x2="122" y2="89" stroke="#8a1c1c" stroke-width="2"/><text x="102" y="82" text-anchor="middle" font-family="Menlo,monospace" font-size="9.5" fill="#8a1c1c">+3 fwd</text>`,
      `<rect x="124" y="76" width="54" height="26" rx="4" fill="#f9d2d2" stroke="#8a1c1c"/><text x="151" y="93" text-anchor="middle" font-family="Menlo,monospace" font-size="11" fill="#8a1c1c">d' = 9</text>`,
      `<text x="26" y="130" font-family="Menlo,monospace" font-size="11" fill="#1a6b2f">Checksum 15-d: 9 -> 6 blocked ✓</text>`,
      `<text x="26" y="150" font-family="Menlo,monospace" font-size="10.5" fill="#6a645a">no-csum:${forgeNoCsum.valid} | csum:${forgeWithCsum.valid}</text>`,
      `<rect x="270" y="38" width="234" height="128" rx="8" fill="#ffffff" stroke="#0d9488"/>`,
      `<text x="282" y="58" font-family="Helvetica,Arial,sans-serif" font-size="12" font-weight="bold" fill="#0d9488">8-Leaf Merkle Tree</text>`,
      `<line x1="387" y1="76" x2="342" y2="106" stroke="#94a3b8"/><line x1="387" y1="76" x2="432" y2="106" stroke="#94a3b8"/>`,
      `<line x1="342" y1="106" x2="316" y2="142" stroke="#0d9488" stroke-width="2"/><line x1="342" y1="106" x2="366" y2="142" stroke="#d97706" stroke-width="2"/>`,
      `<circle cx="387" cy="76" r="10" fill="#0d9488"/><text x="387" y="80" text-anchor="middle" font-family="Menlo,monospace" font-size="9.5" fill="#fff">R</text>`,
      `<circle cx="342" cy="106" r="9" fill="#f5e3c6" stroke="#b45309"/><circle cx="432" cy="106" r="9" fill="#f5e3c6" stroke="#b45309"/>`,
      `<circle cx="316" cy="142" r="9" fill="#1d4ed8"/><text x="316" y="146" text-anchor="middle" font-family="Menlo,monospace" font-size="9" fill="#fff">L2</text>`,
      `<circle cx="366" cy="142" r="9" fill="#f5e3c6" stroke="#b45309"/>`,
      `<text x="16" y="192" font-family="Georgia,serif" font-size="12" fill="#6a645a">Checksum ties message increase to an impossible backward hash.</text>`,
    ]);
  }

  // 09: TLS Wire Budget bar diagram
  {
    const hybEc = PQC.simulateTlsWire({ kex: 'hybrid', sig: 'ecdsa' });
    const hybMl = PQC.simulateTlsWire({ kex: 'hybrid', sig: 'mldsa65' });
    out['09-tls-wire.svg'] = wrapSvg(520, 210, `X25519MLKEM768 ClientHello is ${hybEc.clientHelloBytes} B (1 packet); server flight is ${hybEc.serverFlightBytes} B with ECDSA vs ${hybMl.serverFlightBytes} B with ML-DSA-65.`, [
      `<text x="16" y="24" font-family="Georgia,serif" font-size="14.5" font-weight="bold" fill="#8a1c1c">TLS 1.3 Wire Budget (1,460 B MSS / 14,600 B initcwnd)</text>`,
      `<rect x="16" y="38" width="488" height="128" rx="8" fill="#ffffff" stroke="#d9d3c6"/>`,
      `<text x="28" y="60" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">ClientHello (${hybEc.clientHelloBytes} B &lt;= 1,460 B MSS)</text>`,
      `<rect x="28" y="68" width="42" height="18" fill="#64748b"/><rect x="70" y="68" width="246" height="18" fill="#1d4ed8"/>`,
      `<line x1="318" y1="64" x2="318" y2="90" stroke="#dc2626" stroke-width="2" stroke-dasharray="3 2"/>`,
      `<text x="324" y="81" font-family="Menlo,monospace" font-size="10.5" fill="#dc2626">1,460 B (4 B left!)</text>`,
      `<text x="28" y="108" font-family="Menlo,monospace" font-size="11.5" fill="#0d9488">Hybrid + ECDSA (${hybEc.serverFlightBytes} B -> ${hybEc.handshakeRtts} RTT)</text>`,
      `<rect x="28" y="114" width="160" height="18" fill="#0d9488"/>`,
      `<text x="28" y="152" font-family="Menlo,monospace" font-size="11.5" fill="#dc2626">Hybrid + ML-DSA-65 (${hybMl.serverFlightBytes} B -> ${hybMl.handshakeRtts} RTTs)</text>`,
      `<rect x="28" y="156" width="388" height="8" fill="#dc2626"/>`,
      `<line x1="318" y1="110" x2="318" y2="165" stroke="#dc2626" stroke-width="2" stroke-dasharray="3 2"/>`,
      `<text x="16" y="192" font-family="Georgia,serif" font-size="12" fill="#6a645a">Hybrid KEX fits in 1 MSS; full PQ cert chains spill the 10-packet initcwnd.</text>`,
    ]);
  }

  // 10: Hybrid Channel Capstone concentric vault
  {
    const ok = PQC.runHybridHandshake({ breakX25519: true });
    const tamper = PQC.runHybridHandshake({ tamperCiphertext: true });
    out['10-hybrid-channel.svg'] = wrapSvg(520, 210, `With X25519 broken, hybrid HKDF key stays safe (${!ok.attackerCanDeriveSessionKey}); tampering ct triggers FO rejection (${tamper.kemRejected}) and drops packet (${tamper.channelError}).`, [
      `<text x="16" y="24" font-family="Georgia,serif" font-size="14.5" font-weight="bold" fill="#8a1c1c">Concentric Hybrid Vault: X25519 + Baby-ML-KEM + ML-DSA</text>`,
      `<rect x="16" y="38" width="234" height="128" rx="8" fill="#ffffff" stroke="#0d9488"/>`,
      `<circle cx="84" cy="102" r="46" fill="#0d9488" fill-opacity="0.14" stroke="#0d9488" stroke-width="3"/>`,
      `<circle cx="84" cy="102" r="28" fill="none" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="5 3"/>`,
      `<text x="84" y="106" text-anchor="middle" font-family="Menlo,monospace" font-size="10" fill="#dc2626">X25519</text>`,
      `<text x="142" y="88" font-family="Menlo,monospace" font-size="11" fill="#0d9488">ML-KEM intact</text>`,
      `<text x="142" y="108" font-family="Menlo,monospace" font-size="11" fill="#0d9488">leaked: ${ok.attackerCanDeriveSessionKey}</text>`,
      `<text x="142" y="128" font-family="Menlo,monospace" font-size="11" fill="#0d9488">channel: ${ok.channelOk}</text>`,
      `<rect x="270" y="38" width="234" height="128" rx="8" fill="#ffffff" stroke="#8a1c1c"/>`,
      `<text x="282" y="60" font-family="Helvetica,Arial,sans-serif" font-size="12" font-weight="bold" fill="#8a1c1c">Ciphertext Tampered</text>`,
      `<text x="282" y="90" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">FO rejected: ${tamper.kemRejected}</text>`,
      `<text x="282" y="114" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">keys match: ${tamper.keysMatch}</text>`,
      `<text x="282" y="138" font-family="Menlo,monospace" font-size="11" fill="#8a1c1c">${tamper.channelError}</text>`,
      `<text x="16" y="192" font-family="Georgia,serif" font-size="12" fill="#6a645a">Defense in depth: session holds if either KEX holds; FO rejects forgeries.</text>`,
    ]);
  }

  return out;
}

const files = buildAll();
if (checkOnly) {
  let bad = 0;
  for (const [name, content] of Object.entries(files)) {
    const p = join(figuresDir, name);
    if (!existsSync(p) || readFileSync(p, 'utf8') !== content) {
      console.error(`Mismatch or missing: ${name}`);
      bad++;
    }
  }
  process.exitCode = bad ? 1 : 0;
  if (!bad) console.log(`All ${Object.keys(files).length} PQC SVG figures match.`);
} else {
  mkdirSync(figuresDir, { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(figuresDir, name), content);
  }
  console.log(`Wrote ${Object.keys(files).length} PQC SVG figures to ${figuresDir}`);
}
