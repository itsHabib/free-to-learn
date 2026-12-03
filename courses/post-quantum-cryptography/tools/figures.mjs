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

  // 01: Quantum cycles vs AES
  {
    const rsa = PQC.analyzeCycleVsAes({ a: 2, N: 15, length: 16, mode: 'rsa' });
    const aes = PQC.analyzeCycleVsAes({ a: 2, N: 15, length: 16, mode: 'aes' });
    out['01-quantum-cycles.svg'] = wrapSvg(496, 210, `Modular power 2^x mod 15 repeats every ${rsa.period} steps with QFT peak ratio ${rsa.peakRatio}, while AES-256 has no period and peak ratio ${aes.peakRatio}.`, [
      `<text x="16" y="26" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#8a1c1c">Modular period r=${rsa.period} vs AES flat spectrum</text>`,
      `<rect x="16" y="42" width="224" height="118" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="28" y="66" font-family="Helvetica,Arial,sans-serif" font-size="12.5" font-weight="bold" fill="#8a1c1c">Diffie-Hellman (2^x mod 15)</text>`,
      `<text x="28" y="90" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">seq: ${rsa.seq.slice(0, 8).join(',')}</text>`,
      `<text x="28" y="114" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">period r = ${rsa.period} (repeats)</text>`,
      `<text x="28" y="138" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">QFT peak/mean: ${rsa.peakRatio}x</text>`,
      `<rect x="256" y="42" width="224" height="118" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="268" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">AES-256 / SHA-256</text>`,
      `<text x="268" y="90" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">seq: ${aes.seq.slice(0, 6).join(',')}..</text>`,
      `<text x="268" y="114" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">period: none</text>`,
      `<text x="268" y="138" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">peak/mean: ${aes.peakRatio}x (flat)</text>`,
      `<text x="16" y="186" font-family="Georgia,serif" font-size="12.5" fill="#6a645a">Shor amplifies algebraic cycles; symmetric ciphers have none to amplify.</text>`,
    ]);
  }

  // 02: LWE row-reduction trap
  {
    const clean = PQC.solveLwe({ e: [0, 0, 0, 0] });
    const noisy = PQC.solveLwe({ e: [1, 0, -1, 1] });
    out['02-lwe-trap.svg'] = wrapSvg(496, 210, `Zero noise recovers [${clean.recovered.join(',')}] exactly, while tiny +-1 noise scatters Gaussian elimination to [${noisy.recovered.join(',')}].`, [
      `<text x="16" y="26" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#8a1c1c">Gaussian elimination on A*s + e (mod 17)</text>`,
      `<rect x="16" y="42" width="224" height="118" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="28" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">e = [0, 0, 0, 0]</text>`,
      `<text x="28" y="92" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">b = [${clean.b.join(', ')}]</text>`,
      `<text x="28" y="116" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">inv(A)*b = [${clean.recovered.join(', ')}]</text>`,
      `<text x="28" y="140" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">exact match: ${clean.exact}</text>`,
      `<rect x="256" y="42" width="224" height="118" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="268" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">Sample: e = [1, 0, -1, 1]</text>`,
      `<text x="268" y="92" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">b = [${noisy.b.join(', ')}]</text>`,
      `<text x="268" y="116" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">inv(A)*b = [${noisy.recovered.join(', ')}]</text>`,
      `<text x="268" y="140" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">max error: ${noisy.maxErr} mod 17</text>`,
      `<text x="16" y="186" font-family="Georgia,serif" font-size="12.5" fill="#6a645a">Inverting A multiplies tiny +-1 errors by large random rows mod 17.</text>`,
    ]);
  }

  // 03: Good basis vs skewed basis
  {
    const good = PQC.testLatticeDecode({ basis: PQC.GOOD_BASIS_2D, originInt: [1, 1], noise: [0.9, -0.8] });
    const bad = PQC.testLatticeDecode({ basis: PQC.BAD_BASIS_2D, originInt: [1, 1], noise: [0.9, -0.8] });
    const goodStats = PQC.latticeSuccessRate(PQC.GOOD_BASIS_2D, 1.35, 200);
    const badStats = PQC.latticeSuccessRate(PQC.BAD_BASIS_2D, 1.35, 200);
    out['03-lattice-basis.svg'] = wrapSvg(496, 210, `Good basis snaps to (${good.point.join(',')}) with ${goodStats.pct}% 200-trial success; skewed basis misses to (${bad.point.join(',')}) with ${badStats.pct}% success.`, [
      `<text x="16" y="26" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#8a1c1c">Babai rounding on target (5.9, 4.2) near (5, 5)</text>`,
      `<rect x="16" y="42" width="224" height="118" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="28" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">Good Basis [(4,1),(1,4)]</text>`,
      `<text x="28" y="92" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">snapped: (${good.point.join(', ')})</text>`,
      `<text x="28" y="116" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">hit true (5,5): ${good.hit}</text>`,
      `<text x="28" y="140" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">200-trial rate: ${goodStats.pct}%</text>`,
      `<rect x="256" y="42" width="224" height="118" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="268" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">Skewed [(16,19),(11,14)]</text>`,
      `<text x="268" y="92" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">snapped: (${bad.point.join(', ')})</text>`,
      `<text x="268" y="116" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">error dist: ${bad.errorDist}</text>`,
      `<text x="268" y="140" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">200-trial rate: ${badStats.pct}%</text>`,
      `<text x="16" y="186" font-family="Georgia,serif" font-size="12.5" fill="#6a645a">Both span the same grid (det=15), yet skewed vectors amplify tiny noise.</text>`,
    ]);
  }

  // 04: Polynomial ring & NTT
  {
    const a = [3, 2, 1, 5, 7, 4, 2, 1];
    const b = [1, 1, 4, 2, 0, 3, 1, 2];
    const sb = PQC.polyMul(a, b, { negacyclic: true });
    const nt = PQC.nttMul8(a, b);
    out['04-poly-ntt.svg'] = wrapSvg(520, 210, `Direct O(n^2) multiply (${sb.mulOps} muls) and NTT (${nt.mulOps} muls) both compute the same mod 3329 polynomial product.`, [
      `<text x="16" y="26" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#8a1c1c">Polynomial Ring Mod (X^8 + 1, 3329): Direct vs NTT</text>`,
      `<rect x="16" y="42" width="236" height="118" fill="#f5e3c6" stroke="#b45309"/>`,
      `<text x="26" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#b45309">Direct O(n^2) (X^8 = -1)</text>`,
      `<text x="26" y="92" font-family="Menlo,monospace" font-size="11" fill="#1d1b16">muls (n=8):   ${sb.mulOps} ops</text>`,
      `<text x="26" y="116" font-family="Menlo,monospace" font-size="11" fill="#1d1b16">muls (n=256): 65,536 ops</text>`,
      `<text x="26" y="140" font-family="Menlo,monospace" font-size="10.5" fill="#1d1b16">out[0..2]: ${sb.coeffs.slice(0, 3).join(', ')}</text>`,
      `<rect x="268" y="42" width="236" height="118" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="278" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">NTT Domain (root 2642)</text>`,
      `<text x="278" y="92" font-family="Menlo,monospace" font-size="11" fill="#1a6b2f">muls (n=8):   ${nt.mulOps} ops (8x)</text>`,
      `<text x="278" y="116" font-family="Menlo,monospace" font-size="11" fill="#1a6b2f">muls (n=256): 256 ops (256x)</text>`,
      `<text x="278" y="140" font-family="Menlo,monospace" font-size="10.5" fill="#1a6b2f">out[0..2]: ${nt.coeffs.slice(0, 3).join(', ')}</text>`,
      `<text x="16" y="186" font-family="Georgia,serif" font-size="12.5" fill="#6a645a">Negacyclic wrap shrinks matrices 256x; NTT turns wrapping products pointwise.</text>`,
    ]);
  }

  // 05: ML-KEM 0 vs 1665 Clock
  {
    const ok = PQC.mlkemClockStep({ bit: 1, noise: 24 });
    const flip = PQC.mlkemClockStep({ bit: 1, noise: 840 });
    out['05-mlkem-clock.svg'] = wrapSvg(536, 210, `On q 3329 clock, bit 1 at 1665 with +24 noise (${ok.noisy}) decodes to ${ok.decoded}; +840 noise (${flip.noisy}) crosses 2496 and flips to ${flip.decoded}.`, [
      `<text x="16" y="26" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#8a1c1c">ML-KEM Clock Reconciliation (q = 3329)</text>`,
      `<circle cx="106" cy="112" r="56" fill="#fff" stroke="#1d1b16" stroke-width="2"/>`,
      `<line x1="42" y1="112" x2="170" y2="112" stroke="#8a1c1c" stroke-width="2" stroke-dasharray="4 3"/>`,
      `<text x="106" y="48" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="12" font-weight="bold" fill="#1a6b2f">0 (Bit 0)</text>`,
      `<text x="106" y="184" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="12" font-weight="bold" fill="#1d4ed8">1665 (Bit 1)</text>`,
      `<text x="174" y="116" font-family="Menlo,monospace" font-size="11" fill="#8a1c1c">832</text>`,
      `<text x="12" y="116" font-family="Menlo,monospace" font-size="11" fill="#8a1c1c">2497</text>`,
      `<rect x="210" y="48" width="310" height="54" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="220" y="70" font-family="Menlo,monospace" font-size="11" fill="#1d1b16">1665 + 24 = ${ok.noisy} -&gt; bit ${ok.decoded} (OK)</text>`,
      `<text x="220" y="90" font-family="Menlo,monospace" font-size="11" fill="#1a6b2f">inside [833, 2496] bit-1 half</text>`,
      `<rect x="210" y="112" width="310" height="54" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="220" y="134" font-family="Menlo,monospace" font-size="11" fill="#1d1b16">1665 + 840 = ${flip.noisy} -&gt; bit ${flip.decoded} (FLIP)</text>`,
      `<text x="220" y="154" font-family="Menlo,monospace" font-size="11" fill="#8a1c1c">crossed 2496 into bit-0 half</text>`,
    ]);
  }

  // 06: FO CCA Oracle vs Implicit Rejection
  {
    const kp = PQC.kemKeygen('lesson-6-fo-oracle');
    const naive = PQC.runCcaOracleAttack(kp, { mode: 'naive' });
    const fo = PQC.runCcaOracleAttack(kp, { mode: 'fo' });
    out['06-fo-cca.svg'] = wrapSvg(496, 210, `Naive explicit-error decaps leaks ${naive.leakedCount}/8 secret coefficients in ${naive.queries} probes; FO implicit rejection leaks ${fo.leakedCount} bits.`, [
      `<text x="16" y="26" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#8a1c1c">Chosen-Ciphertext Oracle: Explicit Error vs FO</text>`,
      `<rect x="16" y="42" width="224" height="118" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="28" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">Naive CPA (Explicit ERR)</text>`,
      `<text x="28" y="92" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">queries: ${naive.queries}</text>`,
      `<text x="28" y="116" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">leaked: ${naive.leakedCount}/8 entries</text>`,
      `<text x="28" y="140" font-family="Menlo,monospace" font-size="11" fill="#8a1c1c">s[0..5]: ${naive.recoveredS0.slice(0, 6).join(',')}..</text>`,
      `<rect x="256" y="42" width="224" height="118" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="268" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">FIPS 203 FO Transform</text>`,
      `<text x="268" y="92" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">re-encrypt + ctEqual()</text>`,
      `<text x="268" y="116" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">on fail: H(z || c)</text>`,
      `<text x="268" y="140" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">leaked: ${fo.leakedBits} bits</text>`,
      `<text x="16" y="186" font-family="Georgia,serif" font-size="12.5" fill="#6a645a">Implicit rejection denies attackers the 1-bit oracle needed to probe s.</text>`,
    ]);
  }

  // 07: ML-DSA Rejection Sampling
  {
    const off = PQC.mldsaSampleBatch({ count: 1000, reject: false, gamma1: 100, beta: 12, c: 4, s: 3, seed: 1 });
    const on = PQC.mldsaSampleBatch({ count: 1000, reject: true, gamma1: 100, beta: 12, c: 4, s: 3, seed: 1 });
    out['07-mldsa-reject.svg'] = wrapSvg(496, 210, `Without rejection, 1000 signatures average ${off.meanZ} (estimating s near ${off.estSecret}); with |z| < 88 rejection, mean is ${on.meanZ} (estimate ${on.estSecret}).`, [
      `<text x="16" y="26" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#8a1c1c">ML-DSA 1,000 Signatures: z = y + c*s (true s = 3)</text>`,
      `<rect x="16" y="42" width="224" height="118" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="28" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">Rejection OFF</text>`,
      `<text x="28" y="92" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">range: [${off.minZ}, ${off.maxZ}]</text>`,
      `<text x="28" y="116" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">mean(z) = ${off.meanZ}</text>`,
      `<text x="28" y="140" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">est s = ${off.estSecret} (LEAKED)</text>`,
      `<rect x="256" y="42" width="224" height="118" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="268" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">Rejection ON (|z| &lt; 88)</text>`,
      `<text x="268" y="92" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">range: [${on.minZ}, ${on.maxZ}]</text>`,
      `<text x="268" y="116" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">mean(z) = ${on.meanZ}</text>`,
      `<text x="268" y="140" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">accept: ${on.acceptRatePct}% (uniform)</text>`,
      `<text x="16" y="186" font-family="Georgia,serif" font-size="12.5" fill="#6a645a">Discarding boundary signatures removes the c*s center shift.</text>`,
    ]);
  }

  // 08: SLH-DSA WOTS+ & Merkle Tree
  {
    const kp = PQC.wotsNibbleKeygen('lesson-8-wots');
    const sig = PQC.wotsNibbleSign(kp.sk, 6);
    const forgeNoCsum = PQC.wotsAttemptForge(kp.pk, 6, 9, sig, { useChecksum: false });
    const forgeWithCsum = PQC.wotsAttemptForge(kp.pk, 6, 9, sig, { useChecksum: true });
    out['08-slh-dsa.svg'] = wrapSvg(496, 210, `Forging digit 9 from signed 6 succeeds with checksum off (${forgeNoCsum.valid}) and fails with checksum on (${forgeWithCsum.valid}).`, [
      `<text x="16" y="26" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#8a1c1c">WOTS+ Hash Chains (Signed d=6, Forge d'=9)</text>`,
      `<rect x="16" y="42" width="224" height="118" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="28" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">No Checksum Chain</text>`,
      `<text x="28" y="92" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">msg: step 6 -&gt; 9 (+3 fwd)</text>`,
      `<text x="28" y="116" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">forge valid: ${forgeNoCsum.valid}</text>`,
      `<text x="28" y="140" font-family="Menlo,monospace" font-size="11" fill="#8a1c1c">forward hash succeeds</text>`,
      `<rect x="256" y="42" width="224" height="118" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="268" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">Checksum c = 15 - d</text>`,
      `<text x="268" y="92" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">csum drops: 9 -&gt; 6 (back)</text>`,
      `<text x="268" y="116" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">forge valid: ${forgeWithCsum.valid}</text>`,
      `<text x="268" y="140" font-family="Menlo,monospace" font-size="11" fill="#1a6b2f">SHA-256 cannot invert</text>`,
      `<text x="16" y="186" font-family="Georgia,serif" font-size="12.5" fill="#6a645a">Checksum ties message increase to an impossible backward hash.</text>`,
    ]);
  }

  // 09: TLS Wire Budget
  {
    const hybEc = PQC.simulateTlsWire({ kex: 'hybrid', sig: 'ecdsa' });
    const hybMl = PQC.simulateTlsWire({ kex: 'hybrid', sig: 'mldsa65' });
    out['09-tls-wire.svg'] = wrapSvg(496, 210, `X25519MLKEM768 ClientHello is ${hybEc.clientHelloBytes} B (1 packet); server flight is ${hybEc.serverFlightBytes} B with ECDSA vs ${hybMl.serverFlightBytes} B with ML-DSA-65.`, [
      `<text x="16" y="26" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#8a1c1c">TLS 1.3 Wire Budget (1,460 B MSS / 14,600 B initcwnd)</text>`,
      `<rect x="16" y="42" width="224" height="118" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="28" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">Hybrid + ECDSA P-256</text>`,
      `<text x="28" y="92" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">ClientHello: ${hybEc.clientHelloBytes} B (1 pkt)</text>`,
      `<text x="28" y="116" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">ServerFlight: ${hybEc.serverFlightBytes} B</text>`,
      `<text x="28" y="140" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">${hybEc.serverPackets} pkts -&gt; ${hybEc.handshakeRtts} RTT</text>`,
      `<rect x="256" y="42" width="224" height="118" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="268" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">Hybrid + ML-DSA-65</text>`,
      `<text x="268" y="92" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">ClientHello: ${hybMl.clientHelloBytes} B (1 pkt)</text>`,
      `<text x="268" y="116" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">ServerFlight: ${hybMl.serverFlightBytes} B</text>`,
      `<text x="268" y="140" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">${hybMl.serverPackets} pkts -&gt; ${hybMl.handshakeRtts} RTTs</text>`,
      `<text x="16" y="186" font-family="Georgia,serif" font-size="12.5" fill="#6a645a">Hybrid key exchange fits inside 1 MSS; full PQ cert chains spill initcwnd.</text>`,
    ]);
  }

  // 10: Hybrid Channel Capstone
  {
    const ok = PQC.runHybridHandshake({ breakX25519: true });
    const tamper = PQC.runHybridHandshake({ tamperCiphertext: true });
    out['10-hybrid-channel.svg'] = wrapSvg(496, 210, `With X25519 broken, hybrid HKDF key stays safe (${!ok.attackerCanDeriveSessionKey}); tampering ct triggers FO rejection (${tamper.kemRejected}) and drops packet (${tamper.channelError}).`, [
      `<text x="16" y="26" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#8a1c1c">Hybrid X25519 + Baby-ML-KEM + ML-DSA Channel</text>`,
      `<rect x="16" y="42" width="224" height="118" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="28" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">X25519 Broken (Quantum)</text>`,
      `<text x="28" y="92" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">ML-KEM intact: true</text>`,
      `<text x="28" y="116" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">HKDF key leaked: ${ok.attackerCanDeriveSessionKey}</text>`,
      `<text x="28" y="140" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">channel ok: ${ok.channelOk}</text>`,
      `<rect x="256" y="42" width="224" height="118" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="268" y="66" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">Ciphertext Tampered</text>`,
      `<text x="268" y="92" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">FO rejected: ${tamper.kemRejected}</text>`,
      `<text x="268" y="116" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">keys match: ${tamper.keysMatch}</text>`,
      `<text x="268" y="140" font-family="Menlo,monospace" font-size="11" fill="#8a1c1c">${tamper.channelError}</text>`,
      `<text x="16" y="186" font-family="Georgia,serif" font-size="12.5" fill="#6a645a">Defense in depth: holds if either key exchange holds; FO drops forgeries.</text>`,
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
