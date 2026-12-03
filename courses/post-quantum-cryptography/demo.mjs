import { runHybridHandshake, simulateTlsWire, runCcaOracleAttack, kemKeygen } from './pqc-engine.js';

console.log('=== 1. Hybrid X25519 + Baby-ML-KEM + ML-DSA Handshake ===');
console.log(runHybridHandshake({ message: 'POST /vault/rotate-keys HTTP/1.1' }));

console.log('\n=== 2. Quantum Break of X25519 Alone vs Hybrid ===');
console.log(runHybridHandshake({ breakX25519: true }));

console.log('\n=== 3. Active Ciphertext Tamper (Fujisaki-Okamoto Implicit Rejection) ===');
console.log(runHybridHandshake({ tamperCiphertext: true }));

console.log('\n=== 4. CCA Oracle Attack: Naive vs FO ===');
const kp = kemKeygen('demo-oracle');
console.log('Naive:', runCcaOracleAttack(kp, { mode: 'naive' }));
console.log('FO   :', runCcaOracleAttack(kp, { mode: 'fo' }));

console.log('\n=== 5. TLS 1.3 Wire Byte Budgets ===');
console.log(simulateTlsWire({ kex: 'hybrid', sig: 'ecdsa' }));
console.log(simulateTlsWire({ kex: 'hybrid', sig: 'mldsa65' }));
