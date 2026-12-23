(function (global) {
  'use strict';
// Bench 08: Euler-Bernoulli Beam Bending (SFD, BMD, Deflection & Stress Safety)

const { analyzeBeam } = global.VEDA.math;
const { drawPlot2D } = global.VEDA.shell;

function mount(root, ctx) {
  const state = ctx.loadState({
    support: 'simply-supported',
    loadType: 'point',
    L: 4,             // m
    loadKN: 10,       // kN (point) or kN/m (UDL)
    aRatio: 0.5,      // load location ratio
    E_GPa: 200,       // Steel 200 GPa
    widthMm: 100,     // Rectangular section width (mm)
    heightMm: 100,    // Rectangular section height (mm)
    yieldMPa: 250     // Structural steel yield
  });

  root.innerHTML = `
    <div class="bench">
      <div class="bench-controls">
        <div class="bench-step">
          <h2 class="wb-label">Support &amp; Load Configuration</h2>
          <div class="filter-row">
            <button type="button" data-bsup="simply-supported" class="btn-outline btn-sm">Simply Supported</button>
            <button type="button" data-bsup="cantilever" class="btn-outline btn-sm">Cantilever</button>
            <button type="button" data-bload="point" class="btn-outline btn-sm">Point Load P</button>
            <button type="button" data-bload="udl" class="btn-outline btn-sm">Uniform Load w</button>
          </div>
        </div>

        <div class="bench-step">
          <h2 class="wb-label">Beam Geometry &amp; Load</h2>
          <div class="param-field">
            <label for="bLSlider">Span Length L <span class="range-note">1 to 12 m</span></label>
            <div class="param-row">
              <input id="bLSlider" type="range" min="1" max="12" step="0.2">
              <input id="bLNum" type="number" min="0.5" max="30" step="0.2" class="input num-input">
              <span class="unit">m</span>
            </div>
          </div>
          <div class="param-field">
            <label for="bLoadSlider" id="bLoadLbl">Point Load P</label>
            <div class="param-row">
              <input id="bLoadSlider" type="range" min="1" max="50" step="0.5">
              <input id="bLoadNum" type="number" min="0.1" max="500" step="0.5" class="input num-input">
              <span class="unit" id="bLoadUnit">kN</span>
            </div>
          </div>
          <div class="param-field" id="bPosWrap">
            <label for="bPosSlider">Load Position a / L <span class="range-note">0.1 to 1.0</span></label>
            <div class="param-row">
              <input id="bPosSlider" type="range" min="0.1" max="1.0" step="0.05">
              <input id="bPosNum" type="number" min="0.1" max="1.0" step="0.05" class="input num-input">
              <span class="unit">×L</span>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="param-field"><label for="bW">Section Width b (mm)</label><input id="bW" type="number" min="10" max="500" step="5" class="input num-input"></div>
            <div class="param-field"><label for="bH">Section Depth h (mm)</label><input id="bH" type="number" min="10" max="600" step="5" class="input num-input"></div>
            <div class="param-field"><label for="bE">Young's Modulus E (GPa)</label><input id="bE" type="number" min="10" max="400" step="5" class="input num-input"></div>
            <div class="param-field"><label for="bSy">Yield Strength σ<sub>y</sub> (MPa)</label><input id="bSy" type="number" min="50" max="1000" step="10" class="input num-input"></div>
          </div>
          <div class="filter-row">
            <button type="button" data-bmat="steel" class="btn-outline btn-xs">Mild Steel (200 GPa)</button>
            <button type="button" data-bmat="al6061" class="btn-outline btn-xs">Al 6061-T6 (68.9 GPa)</button>
            <button type="button" data-bmat="ti64" class="btn-outline btn-xs">Ti-6Al-4V (114 GPa)</button>
            <button type="button" data-bmat="timber" class="btn-outline btn-xs">Timber (11 GPa)</button>
          </div>
        </div>
      </div>

      <div class="bench-scope">
        <div class="scope-head">
          <h2 class="wb-label">Shear Force Diagram (SFD) &amp; Bending Moment (BMD)</h2>
          <div class="scope-legend">
            <span><i class="dot" style="background:#6fb6ff"></i>Shear V (kN)</span>
            <span><i class="dot" style="background:#ffd24a"></i>Moment M (kN·m)</span>
          </div>
        </div>
        <div class="scope-screen">
          <canvas id="sfdBmdCanvas" class="scope-canvas" data-height="195"></canvas>
        </div>

        <div class="scope-head">
          <h2 class="wb-label">Elastic Deflection Curve δ(x)</h2>
          <div class="scope-legend">
            <span><i class="dot" style="background:#38d39f"></i>Deflection (mm)</span>
          </div>
        </div>
        <div class="scope-screen">
          <canvas id="deflectCanvas" class="scope-canvas" data-height="145"></canvas>
        </div>

        <div class="readouts four" id="beamReadouts"></div>
      </div>
    </div>
  `;

  const sfdCanvas = root.querySelector('#sfdBmdCanvas');
  const defCanvas = root.querySelector('#deflectCanvas');
  const readouts = root.querySelector('#beamReadouts');
  const loadLbl = root.querySelector('#bLoadLbl');
  const loadUnit = root.querySelector('#bLoadUnit');
  const posWrap = root.querySelector('#bPosWrap');

  const els = {
    LSlider: root.querySelector('#bLSlider'), LNum: root.querySelector('#bLNum'),
    LoadSlider: root.querySelector('#bLoadSlider'), LoadNum: root.querySelector('#bLoadNum'),
    PosSlider: root.querySelector('#bPosSlider'), PosNum: root.querySelector('#bPosNum'),
    W: root.querySelector('#bW'), H: root.querySelector('#bH'),
    E: root.querySelector('#bE'), Sy: root.querySelector('#bSy')
  };

  function render() {
    root.querySelectorAll('[data-bsup]').forEach(b => b.classList.toggle('active', b.getAttribute('data-bsup') === state.support));
    root.querySelectorAll('[data-bload]').forEach(b => b.classList.toggle('active', b.getAttribute('data-bload') === state.loadType));

    const isUDL = state.loadType === 'udl';
    loadLbl.textContent = isUDL ? 'Uniform Load w' : 'Point Load P';
    loadUnit.textContent = isUDL ? 'kN/m' : 'kN';
    posWrap.classList.toggle('hidden', isUDL);

    els.LSlider.value = Math.min(12, state.L); els.LNum.value = state.L;
    els.LoadSlider.value = Math.min(50, state.loadKN); els.LoadNum.value = state.loadKN;
    els.PosSlider.value = state.aRatio; els.PosNum.value = state.aRatio;
    els.W.value = state.widthMm; els.H.value = state.heightMm;
    els.E.value = state.E_GPa; els.Sy.value = state.yieldMPa;

    const b = Math.max(1e-3, state.widthMm * 1e-3);
    const h = Math.max(1e-3, state.heightMm * 1e-3);
    const I = (b * h * h * h) / 12;
    const c = h / 2;

    const res = analyzeBeam({
      support: state.support,
      loadType: state.loadType,
      L: Math.max(0.5, state.L),
      loadValue: Math.max(0.1, state.loadKN) * 1e3,
      aRatio: state.aRatio,
      E: Math.max(1, state.E_GPa) * 1e9,
      I, c,
      yieldStrength: Math.max(1, state.yieldMPa) * 1e6
    });

    drawPlot2D(sfdCanvas, {
      series: [
        { label: 'V (kN)', color: '#6fb6ff', points: res.points.map(p => ({ x: p.x, y: p.V / 1e3 })) },
        { label: 'M (kN·m)', color: '#ffd24a', points: res.points.map(p => ({ x: p.x, y: p.M / 1e3 })) }
      ],
      xMin: 0, xMax: state.L,
      xLabel: 'Position x (m)', yLabel: 'V (kN) / M (kN·m)'
    });

    drawPlot2D(defCanvas, {
      series: [
        { label: 'δ (mm)', color: '#38d39f', points: res.points.map(p => ({ x: p.x, y: p.y * 1e3 })) }
      ],
      xMin: 0, xMax: state.L,
      xLabel: 'Position x (m)', yLabel: 'Deflection δ (mm)'
    });

    const stressMPa = res.maxStressPa / 1e6;
    const fosCls = res.safetyFactor >= 2 ? 'r-ok' : (res.safetyFactor >= 1 ? 'r-warn' : 'r-bad');
    readouts.innerHTML = `
      <div class="readout-card"><div class="r-label">Max Shear |V|</div><div class="r-val">${(res.maxShear / 1e3).toFixed(2)} kN</div></div>
      <div class="readout-card"><div class="r-label">Max Moment |M|</div><div class="r-val r-main">${(res.maxMoment / 1e3).toFixed(2)} kN·m</div></div>
      <div class="readout-card"><div class="r-label">Max Deflection</div><div class="r-val">${(res.maxDeflection * 1e3).toFixed(2)} mm</div></div>
      <div class="readout-card"><div class="r-label">σ<sub>max</sub> / FoS</div><div class="r-val ${fosCls}">${stressMPa.toFixed(1)} MPa (${res.safetyFactor.toFixed(2)}×)</div></div>
    `;

    ctx.setExplain(
      `${state.support === 'cantilever' ? 'Cantilever' : 'Simply supported'} beam (L = ${state.L} m, I = ${(I * 1e6).toFixed(2)} cm⁴): max bending moment ${(res.maxMoment / 1e3).toFixed(2)} kN·m, max deflection ${(res.maxDeflection * 1e3).toFixed(2)} mm, outer-fiber stress ${stressMPa.toFixed(1)} MPa (FoS = ${res.safetyFactor.toFixed(2)}).`
    );
    ctx.saveState(state);
  }

  root.addEventListener('click', (e) => {
    const sb = e.target.closest('[data-bsup]');
    if (sb) { state.support = sb.getAttribute('data-bsup'); render(); return; }
    const lb = e.target.closest('[data-bload]');
    if (lb) { state.loadType = lb.getAttribute('data-bload'); render(); return; }
    const mb = e.target.closest('[data-bmat]');
    if (mb) {
      const m = mb.getAttribute('data-bmat');
      if (m === 'steel') { state.E_GPa = 200; state.yieldMPa = 250; }
      if (m === 'al6061') { state.E_GPa = 68.9; state.yieldMPa = 276; }
      if (m === 'ti64') { state.E_GPa = 114; state.yieldMPa = 885; }
      if (m === 'timber') { state.E_GPa = 11; state.yieldMPa = 30; }
      render();
    }
  });

  const bindPair = (sl, num, key) => {
    sl.addEventListener('input', () => { state[key] = Number(sl.value); render(); });
    num.addEventListener('change', () => { state[key] = Number(num.value) || state[key]; render(); });
  };
  bindPair(els.LSlider, els.LNum, 'L');
  bindPair(els.LoadSlider, els.LoadNum, 'loadKN');
  bindPair(els.PosSlider, els.PosNum, 'aRatio');
  els.W.addEventListener('input', () => { state.widthMm = Number(els.W.value) || 100; render(); });
  els.H.addEventListener('input', () => { state.heightMm = Number(els.H.value) || 100; render(); });
  els.E.addEventListener('input', () => { state.E_GPa = Number(els.E.value) || 200; render(); });
  els.Sy.addEventListener('input', () => { state.yieldMPa = Number(els.Sy.value) || 250; render(); });

  window.addEventListener('resize', render);
  render();
}

  global.VEDA = global.VEDA || {};
  global.VEDA.benches = global.VEDA.benches || {};
  global.VEDA.benches['beam-bending'] = mount;
})(window);
