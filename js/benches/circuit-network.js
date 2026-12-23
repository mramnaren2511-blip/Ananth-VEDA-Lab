(function (global) {
  'use strict';
// Bench 06: DC 2-Loop Mesh & AC Impedance Network Solver

const { solveTwoLoopDC, solveACImpedance } = global.VEDA.math;

function dcSchematicSvg(s, res) {
  const fmtI = (v) => `${(v * 1e3).toFixed(1)} mA`;
  return `
    <svg viewBox="0 0 420 185" role="img" aria-label="Two-loop DC resistor network schematic">
      <!-- Outer wires -->
      <path d="M55,40 L185,40 M235,40 L365,40 M55,150 L365,150 M55,40 L55,74 M55,116 L55,150 M365,40 L365,74 M365,116 L365,150 M210,40 L210,70 M210,120 L210,150"
            fill="none" stroke="#6d86b0" stroke-width="2.5"/>
      <!-- Vs1 -->
      <circle cx="55" cy="95" r="21" fill="#102347" stroke="#ffd24a" stroke-width="2.2"/>
      <text x="55" y="92" text-anchor="middle" fill="#ffd24a" font-family="Commit Mono, monospace" font-size="11" font-weight="700">Vs1</text>
      <text x="55" y="106" text-anchor="middle" fill="#e9eff8" font-family="Commit Mono, monospace" font-size="10">${s.Vs1}V</text>
      <!-- Vs2 -->
      <circle cx="365" cy="95" r="21" fill="#102347" stroke="#6fb6ff" stroke-width="2.2"/>
      <text x="365" y="92" text-anchor="middle" fill="#6fb6ff" font-family="Commit Mono, monospace" font-size="11" font-weight="700">Vs2</text>
      <text x="365" y="106" text-anchor="middle" fill="#e9eff8" font-family="Commit Mono, monospace" font-size="10">${s.Vs2}V</text>
      <!-- R1, R2, R3 blocks -->
      <rect x="102" y="29" width="58" height="22" rx="4" fill="#0d1d3c" stroke="#9ab2d6" stroke-width="2"/>
      <text x="131" y="44" text-anchor="middle" fill="#e9eff8" font-family="Commit Mono, monospace" font-size="10.5">R1 ${s.R1}Ω</text>

      <rect x="260" y="29" width="58" height="22" rx="4" fill="#0d1d3c" stroke="#9ab2d6" stroke-width="2"/>
      <text x="289" y="44" text-anchor="middle" fill="#e9eff8" font-family="Commit Mono, monospace" font-size="10.5">R2 ${s.R2}Ω</text>

      <rect x="182" y="70" width="56" height="50" rx="4" fill="#0d1d3c" stroke="#38d39f" stroke-width="2"/>
      <text x="210" y="92" text-anchor="middle" fill="#e9eff8" font-family="Commit Mono, monospace" font-size="10.5">R3</text>
      <text x="210" y="108" text-anchor="middle" fill="#38d39f" font-family="Commit Mono, monospace" font-size="10">${s.R3}Ω</text>

      <!-- Node A & Ground -->
      <circle cx="210" cy="40" r="5" fill="#ffd24a"/>
      <text x="210" y="20" text-anchor="middle" fill="#ffd24a" font-family="Commit Mono, monospace" font-size="11.5" font-weight="700">Va = ${res.Vnode.toFixed(2)} V</text>

      <!-- Current annotations -->
      <text x="128" y="138" text-anchor="middle" fill="#38d39f" font-family="Commit Mono, monospace" font-size="10.5">I1 = ${fmtI(res.I1)}</text>
      <text x="292" y="138" text-anchor="middle" fill="#6fb6ff" font-family="Commit Mono, monospace" font-size="10.5">I2 = ${fmtI(res.I2)}</text>
      <text x="210" y="172" text-anchor="middle" fill="#9ab2d6" font-family="Commit Mono, monospace" font-size="10.5">GND (0 V) · I3 = ${fmtI(res.I3)}</text>
    </svg>
  `;
}

function acPhasorSvg(res) {
  const scale = 65 / Math.max(1, res.Z);
  const rx = res.R_val * scale;
  const xy = -res.X * scale; // canvas y down
  const ox = 110;
  const oy = 95;
  return `
    <svg viewBox="0 0 380 185" role="img" aria-label="AC impedance triangle phasor diagram">
      <line x1="30" y1="${oy}" x2="350" y2="${oy}" stroke="#233b69" stroke-width="1.5"/>
      <line x1="${ox}" y1="15" x2="${ox}" y2="170" stroke="#233b69" stroke-width="1.5"/>
      <!-- R vector -->
      <line x1="${ox}" y1="${oy}" x2="${ox + rx}" y2="${oy}" stroke="#6fb6ff" stroke-width="3"/>
      <!-- X vector -->
      <line x1="${ox + rx}" y1="${oy}" x2="${ox + rx}" y2="${oy + xy}" stroke="#ffd24a" stroke-width="3"/>
      <!-- Z resultant -->
      <line x1="${ox}" y1="${oy}" x2="${ox + rx}" y2="${oy + xy}" stroke="#38d39f" stroke-width="3"/>
      <circle cx="${ox + rx}" cy="${oy + xy}" r="4.5" fill="#38d39f"/>
      <text x="${ox + rx / 2}" y="${oy + 16}" text-anchor="middle" fill="#6fb6ff" font-family="Commit Mono, monospace" font-size="11">R = ${res.R_val.toFixed(0)} Ω</text>
      <text x="${ox + rx + 10}" y="${oy + xy / 2}" fill="#ffd24a" font-family="Commit Mono, monospace" font-size="11">X = ${res.X.toFixed(1)} Ω</text>
      <text x="${ox + rx / 2 - 12}" y="${oy + xy / 2 - 8}" fill="#38d39f" font-family="Commit Mono, monospace" font-size="11.5" font-weight="700">|Z| = ${res.Z.toFixed(1)} Ω</text>
      <text x="20" y="24" fill="#9ab2d6" font-family="Commit Mono, monospace" font-size="11">Phase φ = ${res.phaseDeg.toFixed(1)}° (${res.X > 0.01 ? 'Inductive / Lagging' : res.X < -0.01 ? 'Capacitive / Leading' : 'Resonant'})</text>
    </svg>
  `;
}

function mount(root, ctx) {
  const state = ctx.loadState({
    mode: 'dc', // 'dc' | 'ac'
    Vs1: 12, Vs2: 5, R1: 100, R2: 200, R3: 150,
    Vrms: 230, freqHz: 50, Rac: 40, Lac_mH: 100, Cac_uF: 50
  });

  root.innerHTML = `
    <div class="bench">
      <div class="bench-controls">
        <div class="bench-step">
          <h2 class="wb-label">Analysis Mode</h2>
          <div class="filter-row">
            <button type="button" data-cmode="dc" class="btn-outline btn-sm">2-Loop DC Mesh / Nodal</button>
            <button type="button" data-cmode="ac" class="btn-outline btn-sm">AC Series RLC Impedance</button>
          </div>
        </div>

        <div id="dcControls" class="bench-step">
          <h2 class="wb-label">DC Sources &amp; Resistors</h2>
          <div class="form-grid-2">
            <div class="param-field"><label for="inVs1">Source Vs1 (V)</label><input id="inVs1" type="number" step="0.5" class="input num-input"></div>
            <div class="param-field"><label for="inVs2">Source Vs2 (V)</label><input id="inVs2" type="number" step="0.5" class="input num-input"></div>
            <div class="param-field"><label for="inR1">R1 (Ω)</label><input id="inR1" type="number" min="1" step="10" class="input num-input"></div>
            <div class="param-field"><label for="inR2">R2 (Ω)</label><input id="inR2" type="number" min="1" step="10" class="input num-input"></div>
            <div class="param-field"><label for="inR3">Shared R3 (Ω)</label><input id="inR3" type="number" min="1" step="10" class="input num-input"></div>
          </div>
        </div>

        <div id="acControls" class="bench-step hidden">
          <h2 class="wb-label">AC Source &amp; Series RLC</h2>
          <div class="form-grid-2">
            <div class="param-field"><label for="inVrms">V<sub>rms</sub> (V)</label><input id="inVrms" type="number" min="1" step="5" class="input num-input"></div>
            <div class="param-field"><label for="inFreq">Frequency (Hz)</label><input id="inFreq" type="number" min="1" step="5" class="input num-input"></div>
            <div class="param-field"><label for="inRac">Resistance R (Ω)</label><input id="inRac" type="number" min="0.1" step="5" class="input num-input"></div>
            <div class="param-field"><label for="inLac">Inductance L (mH)</label><input id="inLac" type="number" min="0" step="5" class="input num-input"></div>
            <div class="param-field"><label for="inCac">Capacitance C (µF)</label><input id="inCac" type="number" min="0.1" step="5" class="input num-input"></div>
          </div>
        </div>

        <div class="bench-step">
          <h2 class="wb-label">Presets</h2>
          <div class="filter-row">
            <button type="button" data-cpreset="dc-dual" class="btn-outline btn-sm">Dual-Supply DC (12V / 5V)</button>
            <button type="button" data-cpreset="dc-divider" class="btn-outline btn-sm">Balanced Bridge Load</button>
            <button type="button" data-cpreset="ac-mains" class="btn-outline btn-sm">230V 50Hz Motor Load</button>
          </div>
        </div>
      </div>

      <div class="bench-scope">
        <h2 class="wb-label" id="circuitScopeTitle">Circuit Schematic &amp; Nodal Solution</h2>
        <div class="scope-screen" id="circuitSvgWrap"></div>
        <div class="readouts three" id="circuitReadouts"></div>
        <div class="formula-box" id="circuitFormula"></div>
      </div>
    </div>
  `;

  const dcBox = root.querySelector('#dcControls');
  const acBox = root.querySelector('#acControls');
  const titleEl = root.querySelector('#circuitScopeTitle');
  const svgWrap = root.querySelector('#circuitSvgWrap');
  const readouts = root.querySelector('#circuitReadouts');
  const formula = root.querySelector('#circuitFormula');

  const inputs = {
    Vs1: root.querySelector('#inVs1'),
    Vs2: root.querySelector('#inVs2'),
    R1: root.querySelector('#inR1'),
    R2: root.querySelector('#inR2'),
    R3: root.querySelector('#inR3'),
    Vrms: root.querySelector('#inVrms'),
    freqHz: root.querySelector('#inFreq'),
    Rac: root.querySelector('#inRac'),
    Lac_mH: root.querySelector('#inLac'),
    Cac_uF: root.querySelector('#inCac')
  };

  function render() {
    root.querySelectorAll('[data-cmode]').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-cmode') === state.mode);
    });
    for (const [k, el] of Object.entries(inputs)) el.value = state[k];

    const isDC = state.mode === 'dc';
    dcBox.classList.toggle('hidden', !isDC);
    acBox.classList.toggle('hidden', isDC);

    if (isDC) {
      titleEl.textContent = '2-Loop DC Mesh / Nodal Schematic';
      const res = solveTwoLoopDC({
        Vs1: Number(state.Vs1), Vs2: Number(state.Vs2),
        R1: Math.max(0.1, Number(state.R1)),
        R2: Math.max(0.1, Number(state.R2)),
        R3: Math.max(0.1, Number(state.R3))
      });
      svgWrap.innerHTML = dcSchematicSvg(state, res);
      readouts.innerHTML = `
        <div class="readout-card"><div class="r-label">Node Voltage V<sub>a</sub></div><div class="r-val r-main">${res.Vnode.toFixed(3)} V</div></div>
        <div class="readout-card"><div class="r-label">Mesh I<sub>1</sub> / I<sub>2</sub></div><div class="r-val">${(res.I1 * 1e3).toFixed(2)} / ${(res.I2 * 1e3).toFixed(2)} mA</div></div>
        <div class="readout-card"><div class="r-label">Total Power Dissipated</div><div class="r-val">${res.Ptotal.toFixed(3)} W</div></div>
      `;
      formula.textContent = `KCL at Node A: (Va - ${state.Vs1})/${state.R1} + Va/${state.R3} + (Va - ${state.Vs2})/${state.R2} = 0  ⇒  Va = ${res.Vnode.toFixed(3)} V\nBranch Powers: P(R1)=${res.P1.toFixed(3)} W, P(R2)=${res.P2.toFixed(3)} W, P(R3)=${res.P3.toFixed(3)} W`;
      ctx.setExplain(`Gaussian elimination solved the 2-loop mesh: node voltage Va = ${res.Vnode.toFixed(2)} V, shared branch current I3 = ${(res.I3 * 1e3).toFixed(2)} mA, total dissipation ${res.Ptotal.toFixed(3)} W.`);
    } else {
      titleEl.textContent = 'AC Series RLC Impedance Triangle';
      const R = Math.max(0.1, Number(state.Rac));
      const res = solveACImpedance({
        Vrms: Math.max(0, Number(state.Vrms)),
        freqHz: Math.max(0.1, Number(state.freqHz)),
        R,
        L: Math.max(0, Number(state.Lac_mH)) * 1e-3,
        C: Math.max(1e-9, Number(state.Cac_uF)) * 1e-6
      });
      svgWrap.innerHTML = acPhasorSvg({ ...res, R_val: R });
      readouts.innerHTML = `
        <div class="readout-card"><div class="r-label">Impedance |Z|</div><div class="r-val r-main">${res.Z.toFixed(2)} Ω</div></div>
        <div class="readout-card"><div class="r-label">RMS Current I<sub>rms</sub></div><div class="r-val">${res.Irms.toFixed(3)} A</div></div>
        <div class="readout-card"><div class="r-label">Power Factor cos φ</div><div class="r-val">${res.pf.toFixed(3)}</div></div>
      `;
      formula.textContent = `XL = ${res.XL.toFixed(2)} Ω,  XC = ${res.XC.toFixed(2)} Ω,  X = XL − XC = ${res.X.toFixed(2)} Ω\nReal P = ${res.P.toFixed(1)} W,  Reactive Q = ${res.Q.toFixed(1)} VAR,  Apparent S = ${res.S.toFixed(1)} VA`;
      ctx.setExplain(`At ${state.freqHz} Hz, |Z| = ${res.Z.toFixed(2)} Ω (φ = ${res.phaseDeg.toFixed(1)}°), drawing ${res.Irms.toFixed(2)} A RMS with real power ${res.P.toFixed(1)} W and power factor ${res.pf.toFixed(3)}.`);
    }
    ctx.saveState(state);
  }

  root.addEventListener('click', (e) => {
    const mb = e.target.closest('[data-cmode]');
    if (mb) { state.mode = mb.getAttribute('data-cmode'); render(); return; }
    const pb = e.target.closest('[data-cpreset]');
    if (pb) {
      const p = pb.getAttribute('data-cpreset');
      if (p === 'dc-dual') { state.mode = 'dc'; Object.assign(state, { Vs1: 12, Vs2: 5, R1: 100, R2: 200, R3: 150 }); }
      if (p === 'dc-divider') { state.mode = 'dc'; Object.assign(state, { Vs1: 10, Vs2: 10, R1: 100, R2: 100, R3: 100 }); }
      if (p === 'ac-mains') { state.mode = 'ac'; Object.assign(state, { Vrms: 230, freqHz: 50, Rac: 40, Lac_mH: 150, Cac_uF: 80 }); }
      render();
    }
  });

  for (const [k, el] of Object.entries(inputs)) {
    el.addEventListener('input', () => { state[k] = Number(el.value) || 0; render(); });
  }

  render();
}

  global.VEDA = global.VEDA || {};
  global.VEDA.benches = global.VEDA.benches || {};
  global.VEDA.benches['circuit-network'] = mount;
})(window);
