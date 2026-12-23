(function (global) {
  'use strict';
// V.E.D.A. Lab: Analytical math, physics, circuit, and expression engine
// Zero DOM dependencies; 100% unit-testable in Node.js and offline browsers.

const G0 = 9.80665; // Standard gravity (m/s^2)

/* ============================================================
   1. LOGIC GATES & 8-BIT REGISTER
   ============================================================ */
const LOGIC_GATES = ['AND', 'OR', 'XOR', 'NAND', 'NOR', 'XNOR', 'NOT'];

function evalGate(gate, a, b) {
  const A = a ? 1 : 0;
  const B = b ? 1 : 0;
  switch (gate) {
    case 'AND': return A & B;
    case 'OR': return A | B;
    case 'XOR': return A ^ B;
    case 'NAND': return (A & B) ? 0 : 1;
    case 'NOR': return (A | B) ? 0 : 1;
    case 'XNOR': return (A ^ B) ? 0 : 1;
    case 'NOT': return A ? 0 : 1;
    default: return 0;
  }
}

function buildTruthTable(gate) {
  if (gate === 'NOT') {
    return [
      { a: 0, b: null, out: evalGate('NOT', 0, 0) },
      { a: 1, b: null, out: evalGate('NOT', 1, 0) }
    ];
  }
  return [
    { a: 0, b: 0, out: evalGate(gate, 0, 0) },
    { a: 0, b: 1, out: evalGate(gate, 0, 1) },
    { a: 1, b: 0, out: evalGate(gate, 1, 0) },
    { a: 1, b: 1, out: evalGate(gate, 1, 1) }
  ];
}

function toBin8(n) {
  const s = ((n >>> 0) & 0xFF).toString(2).padStart(8, '0');
  return `${s.slice(0, 4)} ${s.slice(4)}`;
}

function toHex8(n) {
  return '0x' + ((n >>> 0) & 0xFF).toString(16).toUpperCase().padStart(2, '0');
}

function toSigned8(n) {
  const u = (n >>> 0) & 0xFF;
  return u >= 128 ? u - 256 : u;
}

/* ============================================================
   2. RESISTOR COLOR CODE & OHM'S LAW
   ============================================================ */
const BAND_COLORS = [
  { name: 'Black', hex: '#1c1f24', val: 0 },
  { name: 'Brown', hex: '#7c4722', val: 1 },
  { name: 'Red', hex: '#c8232c', val: 2 },
  { name: 'Orange', hex: '#e66c19', val: 3 },
  { name: 'Yellow', hex: '#e8c422', val: 4 },
  { name: 'Green', hex: '#1f8a4c', val: 5 },
  { name: 'Blue', hex: '#1d64c8', val: 6 },
  { name: 'Violet', hex: '#7642a8', val: 7 },
  { name: 'Grey', hex: '#76808a', val: 8 },
  { name: 'White', hex: '#f2f4f7', val: 9 }
];

const MULT_COLORS = [
  { name: 'Black', hex: '#1c1f24', mult: 1 },
  { name: 'Brown', hex: '#7c4722', mult: 10 },
  { name: 'Red', hex: '#c8232c', mult: 100 },
  { name: 'Orange', hex: '#e66c19', mult: 1000 },
  { name: 'Yellow', hex: '#e8c422', mult: 10000 },
  { name: 'Green', hex: '#1f8a4c', mult: 100000 },
  { name: 'Blue', hex: '#1d64c8', mult: 1000000 },
  { name: 'Gold', hex: '#cfa236', mult: 0.1 },
  { name: 'Silver', hex: '#a4aeb8', mult: 0.01 }
];

const TOL_COLORS = [
  { name: 'Gold', hex: '#cfa236', tol: '±5%' },
  { name: 'Silver', hex: '#a4aeb8', tol: '±10%' },
  { name: 'Brown', hex: '#7c4722', tol: '±1%' },
  { name: 'Red', hex: '#c8232c', tol: '±2%' }
];

function parseResistanceText(raw) {
  const s = String(raw || '').trim().toLowerCase().replace(/ω|ohm|ohms|\s+/g, '');
  const m = s.match(/^(\d+(?:\.\d+)?)([km]?)$/);
  if (!m) return null;
  let val = parseFloat(m[1]);
  if (!Number.isFinite(val) || val <= 0) return null;
  if (m[2] === 'k') val *= 1e3;
  if (m[2] === 'm') val *= 1e6;
  return val;
}

function ohmsToBands(ohms) {
  const v = Math.max(0.1, Math.min(99e6, Number(ohms) || 10));
  let exp = Math.floor(Math.log10(v)) - 1;
  exp = Math.max(-2, Math.min(6, exp));
  let sig = Math.round(v / Math.pow(10, exp));
  if (sig >= 100) {
    sig = Math.round(sig / 10);
    exp = Math.min(6, exp + 1);
  }
  if (sig < 10) sig = 10;
  const b3 = exp === -1 ? 7 : (exp === -2 ? 8 : exp);
  return { b1: Math.floor(sig / 10), b2: sig % 10, b3 };
}

function formatOhms(ohms) {
  if (ohms >= 1e6) return `${+(ohms / 1e6).toFixed(2)} MΩ`;
  if (ohms >= 1e3) return `${+(ohms / 1e3).toFixed(2)} kΩ`;
  return ohms < 10 ? `${+ohms.toFixed(2)} Ω` : `${+ohms.toFixed(1)} Ω`;
}

function formatCurrent(amps) {
  if (amps >= 1) return `${amps.toFixed(3)} A`;
  if (amps >= 1e-3) return `${(amps * 1e3).toFixed(2)} mA`;
  return `${(amps * 1e6).toFixed(1)} µA`;
}

function formatPower(watts) {
  if (watts >= 1) return `${watts.toFixed(3)} W`;
  return `${(watts * 1e3).toFixed(1)} mW (${watts.toFixed(3)} W)`;
}

/* ============================================================
   3. K-MAP SOLVER (QUINE-McCLUSKEY + EXACT COVER, 2/3/4 VARS)
   ============================================================ */
function popcount(n) {
  let c = 0;
  let x = n;
  while (x) { c += x & 1; x >>= 1; }
  return c;
}

function implicantToTerm(bits, mask, varNames) {
  const n = varNames.length;
  let out = '';
  for (let i = 0; i < n; i++) {
    const bitPos = n - 1 - i;
    if ((mask >> bitPos) & 1) continue;
    out += varNames[i] + (((bits >> bitPos) & 1) ? '' : "'");
  }
  return out || '1';
}

function solveKMap(numVars, minterms, dontCares = []) {
  const varNames = ['A', 'B', 'C', 'D'].slice(0, numVars);
  const maxM = 1 << numVars;
  const ones = [...new Set(minterms.filter(m => m >= 0 && m < maxM))].sort((a, b) => a - b);
  const dcs = [...new Set(dontCares.filter(m => m >= 0 && m < maxM && !ones.includes(m)))].sort((a, b) => a - b);

  if (ones.length === 0) {
    return { expression: '0', terms: [], groups: [], minterms: ones, dontCares: dcs };
  }
  if (ones.length + dcs.length === maxM) {
    return {
      expression: '1',
      terms: ['1'],
      groups: [{ term: '1', cells: [...ones, ...dcs].sort((a, b) => a - b), bits: 0, mask: maxM - 1 }],
      minterms: ones,
      dontCares: dcs
    };
  }

  // Step 1: Generate all prime implicants via Quine-McCluskey
  let current = [...ones, ...dcs].map(m => ({ bits: m, mask: 0, cells: [m], combined: false }));
  const primes = [];

  while (current.length > 0) {
    const nextMap = new Map();
    for (let i = 0; i < current.length; i++) {
      for (let j = i + 1; j < current.length; j++) {
        const a = current[i];
        const b = current[j];
        if (a.mask !== b.mask) continue;
        const diff = a.bits ^ b.bits;
        if (diff !== 0 && (diff & (diff - 1)) === 0) {
          a.combined = true;
          b.combined = true;
          const newMask = a.mask | diff;
          const newBits = a.bits & ~diff;
          const key = `${newBits}:${newMask}`;
          if (!nextMap.has(key)) {
            const cells = [...new Set([...a.cells, ...b.cells])].sort((x, y) => x - y);
            nextMap.set(key, { bits: newBits, mask: newMask, cells, combined: false });
          }
        }
      }
    }
    for (const item of current) {
      if (!item.combined) {
        const key = `${item.bits}:${item.mask}`;
        if (!primes.some(p => `${p.bits}:${p.mask}` === key)) {
          primes.push(item);
        }
      }
    }
    current = [...nextMap.values()];
  }

  // Keep only primes covering at least one required minterm
  const usefulPrimes = primes
    .map(p => ({
      ...p,
      term: implicantToTerm(p.bits, p.mask, varNames),
      literalCount: numVars - popcount(p.mask),
      coveredOnes: p.cells.filter(c => ones.includes(c))
    }))
    .filter(p => p.coveredOnes.length > 0);

  // Step 2: Essential prime implicants
  const selected = [];
  const uncovered = new Set(ones);

  let foundEssential = true;
  while (foundEssential && uncovered.size > 0) {
    foundEssential = false;
    for (const m of [...uncovered]) {
      const covering = usefulPrimes.filter(p => !selected.includes(p) && p.coveredOnes.includes(m));
      if (covering.length === 1) {
        selected.push(covering[0]);
        for (const c of covering[0].coveredOnes) uncovered.delete(c);
        foundEssential = true;
      }
    }
  }

  // Step 3: Exact minimal cover for remaining uncovered minterms (branch & bound)
  if (uncovered.size > 0) {
    const remOnes = [...uncovered];
    const candidates = usefulPrimes.filter(p => !selected.includes(p) && p.coveredOnes.some(c => uncovered.has(c)));
    let bestCombo = null;
    let bestCost = Infinity;

    const search = (idx, coveredSet, chosen, litSum) => {
      if (chosen.length * 100 + litSum >= bestCost) return;
      if (coveredSet.size === remOnes.length) {
        bestCost = chosen.length * 100 + litSum;
        bestCombo = [...chosen];
        return;
      }
      if (idx >= candidates.length) return;

      // Pick first uncovered minterm to prune aggressively
      const target = remOnes.find(m => !coveredSet.has(m));
      for (let i = idx; i < candidates.length; i++) {
        const cand = candidates[i];
        if (!cand.coveredOnes.includes(target)) continue;
        const nextSet = new Set(coveredSet);
        for (const c of cand.coveredOnes) {
          if (uncovered.has(c)) nextSet.add(c);
        }
        chosen.push(cand);
        search(i + 1, nextSet, chosen, litSum + cand.literalCount);
        chosen.pop();
      }
    };
    search(0, new Set(), [], 0);
    if (bestCombo) selected.push(...bestCombo);
  }

  selected.sort((a, b) => a.term.localeCompare(b.term));
  const terms = selected.map(s => s.term);
  return {
    expression: terms.join(' + '),
    terms,
    groups: selected.map(s => ({ term: s.term, cells: s.cells, bits: s.bits, mask: s.mask })),
    minterms: ones,
    dontCares: dcs
  };
}

/* ============================================================
   4. RC & RLC BODE + STEP RESPONSE
   ============================================================ */
function analyzeRC({ R, C, type = 'lowpass', points = 120 }) {
  const fc = 1 / (2 * Math.PI * R * C);
  const tau = R * C;
  const fMin = Math.max(1e-2, fc / 100);
  const fMax = fc * 100;
  const logMin = Math.log10(fMin);
  const logMax = Math.log10(fMax);

  const bode = [];
  for (let i = 0; i < points; i++) {
    const f = Math.pow(10, logMin + (logMax - logMin) * (i / (points - 1)));
    const w = 2 * Math.PI * f;
    const x = w * R * C;
    let mag, phaseDeg;
    if (type === 'highpass') {
      mag = x / Math.sqrt(1 + x * x);
      phaseDeg = (Math.PI / 2 - Math.atan(x)) * (180 / Math.PI);
    } else {
      mag = 1 / Math.sqrt(1 + x * x);
      phaseDeg = -Math.atan(x) * (180 / Math.PI);
    }
    const magDb = 20 * Math.log10(Math.max(1e-12, mag));
    bode.push({ f, mag, magDb, phaseDeg });
  }

  const tMax = 5 * tau;
  const step = [];
  for (let i = 0; i < points; i++) {
    const t = tMax * (i / (points - 1));
    const y = type === 'highpass' ? Math.exp(-t / tau) : 1 - Math.exp(-t / tau);
    step.push({ t, y });
  }

  return { fc, tau, fMin, fMax, tMax, bode, step };
}

function analyzeRLC({ R, L, C, points = 140 }) {
  const w0 = 1 / Math.sqrt(L * C);
  const f0 = w0 / (2 * Math.PI);
  const zeta = (R / 2) * Math.sqrt(C / L);
  const Q = (1 / R) * Math.sqrt(L / C);
  const bwHz = f0 / Q;
  const damping = zeta < 0.999 ? 'Underdamped' : (zeta > 1.001 ? 'Overdamped' : 'Critically damped');

  const fMin = Math.max(1e-1, f0 / 30);
  const fMax = f0 * 30;
  const logMin = Math.log10(fMin);
  const logMax = Math.log10(fMax);

  // Series RLC across capacitor (low-pass 2nd order): H(jw) = w0^2 / (w0^2 - w^2 + j*2*zeta*w0*w)
  const bode = [];
  for (let i = 0; i < points; i++) {
    const f = Math.pow(10, logMin + (logMax - logMin) * (i / (points - 1)));
    const w = 2 * Math.PI * f;
    const real = w0 * w0 - w * w;
    const imag = 2 * zeta * w0 * w;
    const denom = Math.hypot(real, imag);
    const mag = (w0 * w0) / Math.max(1e-15, denom);
    const magDb = 20 * Math.log10(Math.max(1e-12, mag));
    const phaseDeg = -Math.atan2(imag, real) * (180 / Math.PI);
    bode.push({ f, mag, magDb, phaseDeg });
  }

  const tMax = Math.max(6 / (Math.max(0.08, zeta) * w0), 10 / w0);
  const step = [];
  for (let i = 0; i < points; i++) {
    const t = tMax * (i / (points - 1));
    let y;
    if (zeta < 0.999) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      const phi = Math.atan2(Math.sqrt(1 - zeta * zeta), zeta);
      y = 1 - (Math.exp(-zeta * w0 * t) / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * t + phi);
    } else if (zeta > 1.001) {
      const s = Math.sqrt(zeta * zeta - 1);
      const s1 = -w0 * (zeta - s);
      const s2 = -w0 * (zeta + s);
      y = 1 + (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s1 - s2);
    } else {
      y = 1 - (1 + w0 * t) * Math.exp(-w0 * t);
    }
    step.push({ t, y });
  }

  return { f0, w0, zeta, Q, bwHz, damping, fMin, fMax, tMax, bode, step };
}

/* ============================================================
   5. CIRCUIT NETWORK SOLVER (GAUSSIAN ELIMINATION + MESH/AC)
   ============================================================ */
function solveLinearSystem(A, b) {
  const n = A.length;
  const M = A.map((row, i) => [...row.map(Number), Number(b[i])]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[pivot][col])) pivot = row;
    }
    if (Math.abs(M[pivot][col]) < 1e-12) return null;
    [M[col], M[pivot]] = [M[pivot], M[col]];

    const div = M[col][col];
    for (let j = col; j <= n; j++) M[col][j] /= div;
    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = M[row][col];
      for (let j = col; j <= n; j++) M[row][j] -= factor * M[col][j];
    }
  }
  return M.map(row => row[n]);
}

// Two-loop DC network:
// Loop 1: Vs1 -> R1 -> shared R3 -> GND
// Loop 2: Vs2 (opposing polarity at right) -> R2 -> shared R3 -> GND
// Node A sits above R3: (Va - Vs1)/R1 + Va/R3 + (Va - Vs2)/R2 = 0
function solveTwoLoopDC({ Vs1, Vs2, R1, R2, R3 }) {
  // Mesh equations:
  // (R1 + R3) * I1 - R3 * I2 = Vs1
  // -R3 * I1 + (R2 + R3) * I2 = -Vs2
  const sol = solveLinearSystem(
    [
      [R1 + R3, -R3],
      [-R3, R2 + R3]
    ],
    [Vs1, -Vs2]
  );
  if (!sol) return null;
  const [I1, I2] = sol;
  const I3 = I1 - I2; // Downward through R3
  const Vnode = I3 * R3;
  const P1 = I1 * I1 * R1;
  const P2 = I2 * I2 * R2;
  const P3 = I3 * I3 * R3;
  const Ptotal = P1 + P2 + P3;
  return { I1, I2, I3, Vnode, P1, P2, P3, Ptotal };
}

function solveACImpedance({ Vrms, freqHz, R, L, C }) {
  const w = 2 * Math.PI * freqHz;
  const XL = w * L;
  const XC = C > 0 && w > 0 ? 1 / (w * C) : 0;
  const X = XL - XC;
  const Z = Math.hypot(R, X);
  const phaseRad = Math.atan2(X, R);
  const phaseDeg = phaseRad * (180 / Math.PI);
  const Irms = Vrms / Math.max(1e-12, Z);
  const pf = Math.cos(phaseRad);
  const S = Vrms * Irms;
  const P = S * pf;
  const Q = S * Math.sin(phaseRad);
  return { XL, XC, X, Z, phaseDeg, Irms, pf, S, P, Q };
}

/* ============================================================
   6. C/C++ STRUCT MEMORY LAYOUT & ALIGNMENT
   ============================================================ */
const C_TYPES = {
  char: { size32: 1, align32: 1, size64: 1, align64: 1 },
  bool: { size32: 1, align32: 1, size64: 1, align64: 1 },
  short: { size32: 2, align32: 2, size64: 2, align64: 2 },
  int: { size32: 4, align32: 4, size64: 4, align64: 4 },
  float: { size32: 4, align32: 4, size64: 4, align64: 4 },
  double: { size32: 8, align32: 8, size64: 8, align64: 8 },
  long: { size32: 4, align32: 4, size64: 8, align64: 8 },
  'void*': { size32: 4, align32: 4, size64: 8, align64: 8 }
};

function computeStructLayout(fields, arch = '64', packed = false) {
  let offset = 0;
  let maxAlign = 1;
  let dataBytes = 0;
  let paddingBytes = 0;
  const placed = [];
  const bytes = [];

  for (const f of fields) {
    const spec = C_TYPES[f.type] || C_TYPES.int;
    const size = arch === '32' ? spec.size32 : spec.size64;
    const align = packed ? 1 : (arch === '32' ? spec.align32 : spec.align64);
    maxAlign = Math.max(maxAlign, align);

    const pad = (align - (offset % align)) % align;
    for (let p = 0; p < pad; p++) {
      bytes.push({ offset: offset + p, label: 'PAD', field: null, isPad: true });
    }
    offset += pad;
    paddingBytes += pad;

    placed.push({ name: f.name, type: f.type, offset, size, align, padBefore: pad });
    for (let k = 0; k < size; k++) {
      bytes.push({ offset: offset + k, label: f.name, field: f.name, type: f.type, isPad: false });
    }
    offset += size;
    dataBytes += size;
  }

  const tailPad = packed ? 0 : (maxAlign - (offset % maxAlign)) % maxAlign;
  for (let p = 0; p < tailPad; p++) {
    bytes.push({ offset: offset + p, label: 'TAIL', field: null, isPad: true });
  }
  const totalSize = offset + tailPad;
  paddingBytes += tailPad;
  const efficiency = totalSize > 0 ? (dataBytes / totalSize) * 100 : 100;

  return { totalSize, dataBytes, paddingBytes, maxAlign, tailPad, efficiency, placed, bytes };
}

function optimizeStructFieldOrder(fields, arch = '64') {
  return [...fields].sort((a, b) => {
    const sa = C_TYPES[a.type] || C_TYPES.int;
    const sb = C_TYPES[b.type] || C_TYPES.int;
    const alignA = arch === '32' ? sa.align32 : sa.align64;
    const alignB = arch === '32' ? sb.align32 : sb.align64;
    if (alignB !== alignA) return alignB - alignA;
    const sizeA = arch === '32' ? sa.size32 : sa.size64;
    const sizeB = arch === '32' ? sb.size32 : sb.size64;
    return sizeB - sizeA;
  });
}

/* ============================================================
   7. EULER-BERNOULLI BEAM BENDING (SFD, BMD, DEFLECTION)
   ============================================================ */
// Units: L (m), loadP (N) or w (N/m), E (Pa), I (m^4), c (m, half-height)
function analyzeBeam({
  support = 'simply-supported', // 'simply-supported' | 'cantilever'
  loadType = 'point',           // 'point' | 'udl'
  L = 4,                        // m
  loadValue = 10000,            // N (point) or N/m (udl)
  aRatio = 0.5,                 // load position fraction for point load (0.1..1.0)
  E = 200e9,                    // Pa (200 GPa steel)
  I = 8.333e-6,                 // m^4
  c = 0.05,                     // m (distance to outer fiber)
  yieldStrength = 250e6,        // Pa
  samples = 81
}) {
  const EI = E * I;
  const a = support === 'cantilever' ? Math.max(0.05 * L, Math.min(L, aRatio * L)) : Math.max(0.05 * L, Math.min(0.95 * L, aRatio * L));
  const b = L - a;

  const points = [];
  let maxShear = 0;
  let maxMoment = 0;
  let maxDeflection = 0;
  let R1 = 0;
  let R2 = 0;

  if (support === 'simply-supported' && loadType === 'point') {
    const P = loadValue;
    R1 = (P * b) / L;
    R2 = (P * a) / L;
    for (let i = 0; i < samples; i++) {
      const x = (L * i) / (samples - 1);
      const V = x < a ? R1 : R1 - P;
      const M = x <= a ? R1 * x : R1 * x - P * (x - a);
      let y;
      if (x <= a) {
        y = -(P * b * x * (L * L - b * b - x * x)) / (6 * EI * L);
      } else {
        const xr = L - x;
        y = -(P * a * xr * (L * L - a * a - xr * xr)) / (6 * EI * L);
      }
      points.push({ x, V, M, y });
      maxShear = Math.max(maxShear, Math.abs(V));
      maxMoment = Math.max(maxMoment, Math.abs(M));
      maxDeflection = Math.max(maxDeflection, Math.abs(y));
    }
  } else if (support === 'simply-supported' && loadType === 'udl') {
    const w = loadValue;
    R1 = (w * L) / 2;
    R2 = R1;
    for (let i = 0; i < samples; i++) {
      const x = (L * i) / (samples - 1);
      const V = R1 - w * x;
      const M = R1 * x - 0.5 * w * x * x;
      const y = -(w * x * (L * L * L - 2 * L * x * x + x * x * x)) / (24 * EI);
      points.push({ x, V, M, y });
      maxShear = Math.max(maxShear, Math.abs(V));
      maxMoment = Math.max(maxMoment, Math.abs(M));
      maxDeflection = Math.max(maxDeflection, Math.abs(y));
    }
  } else if (support === 'cantilever' && loadType === 'point') {
    const P = loadValue;
    R1 = P;
    R2 = 0;
    for (let i = 0; i < samples; i++) {
      const x = (L * i) / (samples - 1);
      const V = x <= a ? P : 0;
      const M = x <= a ? -P * (a - x) : 0;
      let y;
      if (x <= a) {
        y = -(P * x * x * (3 * a - x)) / (6 * EI);
      } else {
        y = -(P * a * a * (3 * x - a)) / (6 * EI);
      }
      points.push({ x, V, M, y });
      maxShear = Math.max(maxShear, Math.abs(V));
      maxMoment = Math.max(maxMoment, Math.abs(M));
      maxDeflection = Math.max(maxDeflection, Math.abs(y));
    }
  } else {
    // Cantilever UDL
    const w = loadValue;
    R1 = w * L;
    R2 = 0;
    for (let i = 0; i < samples; i++) {
      const x = (L * i) / (samples - 1);
      const V = w * (L - x);
      const M = -0.5 * w * (L - x) * (L - x);
      const y = -(w * x * x * (6 * L * L - 4 * L * x + x * x)) / (24 * EI);
      points.push({ x, V, M, y });
      maxShear = Math.max(maxShear, Math.abs(V));
      maxMoment = Math.max(maxMoment, Math.abs(M));
      maxDeflection = Math.max(maxDeflection, Math.abs(y));
    }
  }

  const maxStressPa = (maxMoment * c) / Math.max(1e-18, I);
  const safetyFactor = maxStressPa > 0 ? yieldStrength / maxStressPa : Infinity;

  return {
    R1,
    R2,
    maxShear,
    maxMoment,
    maxDeflection,
    maxStressPa,
    safetyFactor,
    points
  };
}

/* ============================================================
   8. ROCKET PROPULSION & ISA AERODYNAMICS
   ============================================================ */
function analyzeRocket({ isp, m0, mf, thrustN = 0 }) {
  const massRatio = m0 / Math.max(1e-9, mf);
  const ve = isp * G0;
  const deltaV = ve * Math.log(massRatio);
  const propMass = Math.max(0, m0 - mf);
  const propFraction = propMass / Math.max(1e-9, m0);
  const twr = thrustN > 0 ? thrustN / (m0 * G0) : 0;
  const mdot = thrustN > 0 ? thrustN / Math.max(1e-9, ve) : 0;
  const burnTime = mdot > 0 ? propMass / mdot : 0;
  return { massRatio, ve, deltaV, propMass, propFraction, twr, mdot, burnTime };
}

// International Standard Atmosphere (Troposphere 0–11 km, Lower Stratosphere 11–20 km, 20–32 km)
function isaAtmosphere(altitudeM) {
  const h = Math.max(0, Math.min(32000, altitudeM));
  const Rair = 287.05287;
  const gamma = 1.4;
  let T, P;

  if (h <= 11000) {
    const T0 = 288.15;
    const P0 = 101325;
    const L = -0.0065;
    T = T0 + L * h;
    P = P0 * Math.pow(T / T0, -G0 / (L * Rair));
  } else if (h <= 20000) {
    const T11 = 216.65;
    const P11 = 22632.06;
    T = T11;
    P = P11 * Math.exp((-G0 * (h - 11000)) / (Rair * T11));
  } else {
    const T20 = 216.65;
    const P20 = 5474.889;
    const L = 0.001;
    T = T20 + L * (h - 20000);
    P = P20 * Math.pow(T / T20, -G0 / (L * Rair));
  }
  const rho = P / (Rair * T);
  const soundSpeed = Math.sqrt(gamma * Rair * T);
  return { altitudeM: h, T, P, rho, soundSpeed };
}

function analyzeAero({ altitudeM, velocity, areaM2, cl, cd0, aspectRatio = 8, oswaldE = 0.8 }) {
  const atm = isaAtmosphere(altitudeM);
  const q = 0.5 * atm.rho * velocity * velocity;
  const mach = velocity / atm.soundSpeed;
  const k = 1 / (Math.PI * aspectRatio * oswaldE);
  const cdi = k * cl * cl;
  const cd = cd0 + cdi;
  const liftN = q * areaM2 * cl;
  const dragN = q * areaM2 * cd;
  const ldRatio = dragN > 0 ? liftN / dragN : 0;
  return { ...atm, q, mach, cdi, cd, liftN, dragN, ldRatio };
}

/* ============================================================
   9. SAFE RECURSIVE-DESCENT MATH EXPRESSION PARSER (NO eval)
   ============================================================ */
const MATH_FUNCS = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  sqrt: Math.sqrt,
  abs: Math.abs,
  ln: Math.log,
  log: Math.log10,
  log10: Math.log10,
  exp: Math.exp,
  floor: Math.floor,
  ceil: Math.ceil,
  min: Math.min,
  max: Math.max
};

const MATH_CONSTS = {
  pi: Math.PI,
  e: Math.E
};

function tokenize(expr) {
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9.]/.test(ch)) {
      let num = '';
      while (i < expr.length && /[0-9.]/.test(expr[i])) num += expr[i++];
      if (i < expr.length && (expr[i] === 'e' || expr[i] === 'E')) {
        num += expr[i++];
        if (i < expr.length && (expr[i] === '+' || expr[i] === '-')) num += expr[i++];
        while (i < expr.length && /[0-9]/.test(expr[i])) num += expr[i++];
      }
      const val = Number(num);
      if (!Number.isFinite(val)) throw new Error(`Invalid number "${num}"`);
      tokens.push({ type: 'num', value: val });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let id = '';
      while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i])) id += expr[i++];
      tokens.push({ type: 'id', value: id });
      continue;
    }
    if ('+-*/^(),'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    throw new Error(`Unexpected character "${ch}"`);
  }
  return tokens;
}

function compileExpression(expr) {
  const src = String(expr || '').trim();
  if (!src) throw new Error('Expression is empty');
  const tokens = tokenize(src);
  let pos = 0;

  const peek = () => tokens[pos] || null;
  const consume = () => tokens[pos++];

  function parseAddSub() {
    let left = parseMulDiv();
    while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value;
      const right = parseMulDiv();
      const l = left;
      const r = right;
      left = op === '+' ? (v) => l(v) + r(v) : (v) => l(v) - r(v);
    }
    return left;
  }

  function parseMulDiv() {
    let left = parseUnary();
    while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/')) {
      const op = consume().value;
      const right = parseUnary();
      const l = left;
      const r = right;
      left = op === '*' ? (v) => l(v) * r(v) : (v) => l(v) / r(v);
    }
    return left;
  }

  function parseUnary() {
    if (peek() && peek().type === 'op' && peek().value === '+') {
      consume();
      return parseUnary();
    }
    if (peek() && peek().type === 'op' && peek().value === '-') {
      consume();
      const inner = parseUnary();
      return (v) => -inner(v);
    }
    return parsePow();
  }

  function parsePow() {
    const base = parsePrimary();
    if (peek() && peek().type === 'op' && peek().value === '^') {
      consume();
      const exp = parseUnary();
      return (v) => Math.pow(base(v), exp(v));
    }
    return base;
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) throw new Error('Unexpected end of expression');
    if (tok.type === 'num') {
      consume();
      return () => tok.value;
    }
    if (tok.type === 'op' && tok.value === '(') {
      consume();
      const inner = parseAddSub();
      if (!peek() || peek().value !== ')') throw new Error('Missing closing parenthesis ")"');
      consume();
      return inner;
    }
    if (tok.type === 'id') {
      consume();
      const name = tok.value;
      const lower = name.toLowerCase();
      if (peek() && peek().type === 'op' && peek().value === '(') {
        consume();
        const fn = MATH_FUNCS[lower];
        if (!fn) throw new Error(`Unknown function "${name}"`);
        const args = [];
        if (!peek() || peek().value !== ')') {
          args.push(parseAddSub());
          while (peek() && peek().value === ',') {
            consume();
            args.push(parseAddSub());
          }
        }
        if (!peek() || peek().value !== ')') throw new Error(`Missing ")" after ${name}(...)`);
        consume();
        return (v) => fn(...args.map(a => a(v)));
      }
      if (Object.prototype.hasOwnProperty.call(MATH_CONSTS, lower)) {
        const c = MATH_CONSTS[lower];
        return () => c;
      }
      return (v) => {
        if (v && Object.prototype.hasOwnProperty.call(v, name)) return Number(v[name]);
        if (v && Object.prototype.hasOwnProperty.call(v, lower)) return Number(v[lower]);
        return NaN;
      };
    }
    throw new Error(`Unexpected token "${tok.value}"`);
  }

  const fn = parseAddSub();
  if (pos < tokens.length) throw new Error(`Unexpected token "${tokens[pos].value}"`);
  return fn;
}

  const api = { G0, LOGIC_GATES, evalGate, buildTruthTable, toBin8, toHex8, toSigned8, BAND_COLORS, MULT_COLORS, TOL_COLORS, parseResistanceText, ohmsToBands, formatOhms, formatCurrent, formatPower, solveKMap, analyzeRC, analyzeRLC, solveLinearSystem, solveTwoLoopDC, solveACImpedance, C_TYPES, computeStructLayout, optimizeStructFieldOrder, analyzeBeam, analyzeRocket, isaAtmosphere, analyzeAero, compileExpression };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.VEDA = global.VEDA || {};
    global.VEDA.math = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
