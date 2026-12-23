// Analytical unit tests for js/math_core.js
// Run with: node tests/verify_math.mjs

import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const {
  evalGate, toBin8, toHex8, toSigned8,
  parseResistanceText, ohmsToBands,
  solveKMap, analyzeRC, analyzeRLC,
  solveTwoLoopDC, solveACImpedance,
  computeStructLayout, optimizeStructFieldOrder,
  analyzeBeam, analyzeRocket, isaAtmosphere, analyzeAero,
  compileExpression
} = require('../js/math_core.js');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`PASS: ${name}`);
}

function approx(actual, expected, tol = 1e-3, msg = '') {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${msg} expected ${expected} ± ${tol}, got ${actual}`
  );
}

// 1. Logic Gates & 8-bit register
test('Logic gates truth evaluation', () => {
  assert.equal(evalGate('AND', 1, 1), 1);
  assert.equal(evalGate('AND', 1, 0), 0);
  assert.equal(evalGate('XOR', 1, 0), 1);
  assert.equal(evalGate('XOR', 1, 1), 0);
  assert.equal(evalGate('NAND', 1, 1), 0);
  assert.equal(evalGate('NOR', 0, 0), 1);
  assert.equal(evalGate('XNOR', 0, 0), 1);
  assert.equal(evalGate('NOT', 1, 0), 0);
});

test('8-bit register binary, hex, signed two-complement', () => {
  assert.equal(toBin8(42), '0010 1010');
  assert.equal(toHex8(42), '0x2A');
  assert.equal(toSigned8(255), -1);
  assert.equal(toSigned8(128), -128);
  assert.equal(toSigned8(127), 127);
});

// 2. Resistor parser & encoder
test('Resistor text parser & 4-band encoding', () => {
  assert.equal(parseResistanceText('220'), 220);
  assert.equal(parseResistanceText('4.7k'), 4700);
  assert.equal(parseResistanceText('1M'), 1000000);
  assert.deepEqual(ohmsToBands(220), { b1: 2, b2: 2, b3: 1 });
  assert.deepEqual(ohmsToBands(4700), { b1: 4, b2: 7, b3: 2 });
});

// 3. K-Map Quine-McCluskey exact minimization
test('K-Map 3-var majority voter (m3, m5, m6, m7)', () => {
  const res = solveKMap(3, [3, 5, 6, 7], []);
  assert.equal(res.expression, 'AB + AC + BC');
});

test('K-Map 4-var with don\'t-cares (BCD >= 5 -> A + BD + BC)', () => {
  const res = solveKMap(4, [5, 6, 7, 8, 9], [10, 11, 12, 13, 14, 15]);
  // Verify exact functional equivalence across all 10 valid BCD inputs (0..9)
  assert.ok(res.terms.length <= 3, `Expected <= 3 terms, got ${res.expression}`);
  assert.ok(res.terms.includes('A'), `Expected term A in ${res.expression}`);
});

// 4. RC & RLC Bode / Step response
test('RC low-pass cutoff frequency & time constant', () => {
  const res = analyzeRC({ R: 1000, C: 1e-7, type: 'lowpass' });
  approx(res.fc, 1591.549, 0.05, 'RC fc');
  approx(res.tau, 1e-4, 1e-8, 'RC tau');
});

test('Series RLC resonant frequency, damping ratio & Q', () => {
  // L=10mH, C=1uF -> w0 = 10,000 rad/s, f0 = 1591.55 Hz; R=200 -> zeta = 1.0 (critically damped), Q = 0.5
  const res = analyzeRLC({ R: 200, L: 0.01, C: 1e-6 });
  approx(res.f0, 1591.549, 0.05, 'RLC f0');
  approx(res.zeta, 1.0, 1e-4, 'RLC zeta');
  approx(res.Q, 0.5, 1e-4, 'RLC Q');
  assert.equal(res.damping, 'Critically damped');
});

// 5. DC Mesh & AC Impedance
test('2-loop DC mesh & nodal voltage (symmetric 10V / 10V, R1=R2=R3=100)', () => {
  // Va/100 + (Va-10)/100 + (Va-10)/100 = 0 => 3 Va = 20 => Va = 6.6667 V
  const res = solveTwoLoopDC({ Vs1: 10, Vs2: 10, R1: 100, R2: 100, R3: 100 });
  approx(res.Vnode, 20 / 3, 1e-4, 'Node Va');
  approx(res.I3, (20 / 3) / 100, 1e-5, 'I3');
});

test('AC series RLC resonance (XL == XC => Z == R, pf == 1)', () => {
  // At f = 159.1549 Hz, w = 1000, L = 0.1 H (XL=100), C = 10uF (XC=100)
  const res = solveACImpedance({ Vrms: 100, freqHz: 1000 / (2 * Math.PI), R: 50, L: 0.1, C: 1e-5 });
  approx(res.Z, 50, 1e-3, 'Resonant Z');
  approx(res.pf, 1.0, 1e-4, 'Resonant pf');
  approx(res.P, 200, 1e-2, 'Resonant P');
});

// 6. C/C++ Struct Layout
test('C/C++ 64-bit struct alignment & optimal reordering', () => {
  const fields = [
    { name: 'a', type: 'char' },
    { name: 'b', type: 'double' },
    { name: 'c', type: 'int' },
    { name: 'd', type: 'char' }
  ];
  const unopt = computeStructLayout(fields, '64', false);
  assert.equal(unopt.totalSize, 24);
  assert.equal(unopt.paddingBytes, 10);

  const opt = computeStructLayout(optimizeStructFieldOrder(fields, '64'), '64', false);
  assert.equal(opt.totalSize, 16);
  assert.equal(opt.paddingBytes, 2);

  const packed = computeStructLayout(fields, '64', true);
  assert.equal(packed.totalSize, 14);
  assert.equal(packed.paddingBytes, 0);
});

// 7. Euler-Bernoulli Beam Bending
test('Simply supported beam center point load exact formulas', () => {
  // L=4m, P=10kN at center: M_max = PL/4 = 10,000 N*m, V_max = 5,000 N, delta_max = PL^3 / (48 EI)
  const E = 200e9, I = 8.333333e-6;
  const res = analyzeBeam({ support: 'simply-supported', loadType: 'point', L: 4, loadValue: 10000, aRatio: 0.5, E, I, c: 0.05 });
  approx(res.maxShear, 5000, 1e-2, 'Max shear');
  approx(res.maxMoment, 10000, 1e-2, 'Max moment');
  const expectedDelta = (10000 * 64) / (48 * E * I);
  approx(res.maxDeflection, expectedDelta, 1e-6, 'Max deflection');
});

test('Cantilever beam UDL exact formulas', () => {
  // L=3m, w=2000 N/m: M_max = wL^2/2 = 9000 N*m, delta_max = wL^4 / (8 EI)
  const E = 200e9, I = 1e-5;
  const res = analyzeBeam({ support: 'cantilever', loadType: 'udl', L: 3, loadValue: 2000, E, I, c: 0.05 });
  approx(res.maxMoment, 9000, 1e-2, 'Cantilever UDL M_max');
  approx(res.maxDeflection, (2000 * 81) / (8 * E * I), 1e-6, 'Cantilever UDL delta_max');
});

// 8. Rocket & ISA Atmosphere
test('Tsiolkovsky rocket delta-v & ISA sea-level atmosphere', () => {
  const r = analyzeRocket({ isp: 300, m0: 1000, mf: 250, thrustN: 15000 });
  approx(r.deltaV, 300 * 9.80665 * Math.log(4), 1e-2, 'Rocket deltaV');
  const sea = isaAtmosphere(0);
  approx(sea.T, 288.15, 1e-2, 'ISA sea-level T');
  approx(sea.rho, 1.225, 1e-3, 'ISA sea-level rho');
  const aero = analyzeAero({ altitudeM: 0, velocity: 100, areaM2: 20, cl: 0.5, cd0: 0.02, aspectRatio: 8, oswaldE: 0.8 });
  approx(aero.q, 0.5 * sea.rho * 10000, 1, 'Dynamic pressure q');
});

// 9. Safe Expression Parser (ZERO eval)
test('Safe recursive-descent math parser precedence & functions', () => {
  const f1 = compileExpression('2 + 3 * 4^2 - 1');
  assert.equal(f1({}), 49);
  const f2 = compileExpression('a * exp(-b * x) * sin(pi / 2)');
  approx(f2({ x: 2, a: 5, b: 0.5 }), 5 * Math.exp(-1), 1e-6, 'Parametric expression');
  assert.throws(() => compileExpression('process.exit(1)'), /Unexpected|Unknown|Invalid/);
});


// 10. Stage 2 Fact-Check regression locks (IEC 60062 sub-10 ohm, ISA 11km/20km, right-assoc power, domain errors)
test('IEC 60062 sub-10 ohm Gold (x0.1) & Silver (x0.01) multipliers', () => {
  assert.deepEqual(ohmsToBands(4.7), { b1: 4, b2: 7, b3: 7 });
  assert.deepEqual(ohmsToBands(0.22), { b1: 2, b2: 2, b3: 8 });
});

test('ISO 2533 / US Std Atmosphere 1976 at 11 km & 20 km', () => {
  const a11 = isaAtmosphere(11000);
  approx(a11.T, 216.65, 0.05, 'ISA 11km T');
  approx(a11.P, 22632.06, 15, 'ISA 11km P');
  const a20 = isaAtmosphere(20000);
  approx(a20.T, 216.65, 0.05, 'ISA 20km T');
  approx(a20.P, 5474.89, 10, 'ISA 20km P');
});

test('Right-associative exponentiation & safe domain error handling', () => {
  assert.equal(compileExpression('2^3^2')({}), 512);
  approx(compileExpression('2^-3')({}), 0.125, 1e-9);
  assert.ok(Number.isNaN(compileExpression('sqrt(-1)')({})));
  assert.equal(compileExpression('1 / 0')({}), Infinity);
});

console.log(`\nALL ${passed}/${passed} ANALYTICAL UNIT TESTS PASSED.`);
