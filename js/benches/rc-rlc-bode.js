(function (global) {
  'use strict';
// Bench 05: RC & RLC Bode Plot + Step Response

const { analyzeRC, analyzeRLC } = global.VEDA.math;
const { drawPlot2D } = global.VEDA.shell;

function fmtFreq(hz) {
  if (hz >= 1e6) return `${(hz / 1e6).toFixed(2)} MHz`;
  if (hz >= 1e3) return `${(hz / 1e3).toFixed(2)} kHz`;
  return `${hz.toFixed(2)} Hz`;
}

function fmtTime(sec) {
  if (sec < 1e-3) return `${(sec * 1e6).toFixed(1)} µs`;
  if (sec < 1) return `${(sec * 1e3).toFixed(2)} ms`;
  return `${sec.toFixed(3)} s`;
}

function mount(root, ctx) {
  const state = ctx.loadState({
    mode: 'rc-lp', // 'rc-lp' | 'rc-hp' | 'rlc'
    R: 1000,       // Ohms
    C_uF: 0.1,     // microfarads
    L_mH: 10       // millihenries (used in RLC)
  });

  root.innerHTML = `
    <div class="bench">
      <div class="bench-controls">
        <div class="bench-step">
          <h2 class="wb-label">Filter / Network Topology</h2>
          <div class="filter-row">
            <button type="button" data-fmode="rc-lp" class="btn-outline btn-sm">RC Low-Pass</button>
            <button type="button" data-fmode="rc-hp" class="btn-outline btn-sm">RC High-Pass</button>
            <button type="button" data-fmode="rlc" class="btn-outline btn-sm">Series RLC (2nd-Order)</button>
          </div>
        </div>
        <div class="bench-step">
          <h2 class="wb-label">Component Values</h2>
          <div class="param-field">
            <label for="rcRSlider">Resistance R <span class="range-note">10 Ω to 20 kΩ</span></label>
            <div class="param-row">
              <input id="rcRSlider" type="range" min="10" max="20000" step="10">
              <input id="rcRNum" type="number" min="1" max="1000000" step="10" class="input num-input">
              <span class="unit">Ω</span>
            </div>
          </div>
          <div class="param-field">
            <label for="rcCSlider">Capacitance C <span class="range-note">0.01 to 100 µF</span></label>
            <div class="param-row">
              <input id="rcCSlider" type="range" min="0.01" max="100" step="0.01">
              <input id="rcCNum" type="number" min="0.001" max="10000" step="0.01" class="input num-input">
              <span class="unit">µF</span>
            </div>
          </div>
          <div class="param-field" id="rlcLWrap">
            <label for="rcLSlider">Inductance L <span class="range-note">0.5 to 500 mH</span></label>
            <div class="param-row">
              <input id="rcLSlider" type="range" min="0.5" max="500" step="0.5">
              <input id="rcLNum" type="number" min="0.01" max="10000" step="0.5" class="input num-input">
              <span class="unit">mH</span>
            </div>
          </div>
        </div>
        <div class="bench-step">
          <h2 class="wb-label">Presets</h2>
          <div class="filter-row">
            <button type="button" data-fpreset="audio-lp" class="btn-outline btn-sm">1.59 kHz RC Low-Pass</button>
            <button type="button" data-fpreset="underdamped" class="btn-outline btn-sm">Underdamped RLC (ζ ≈ 0.25)</button>
            <button type="button" data-fpreset="critical" class="btn-outline btn-sm">Critically Damped RLC</button>
          </div>
        </div>
      </div>

      <div class="bench-scope">
        <div class="scope-head">
          <h2 class="wb-label">Bode Magnitude (dB) vs Frequency (log Hz)</h2>
          <div class="scope-legend">
            <span><i class="dot" style="background:#38d39f"></i>|H(jω)| dB</span>
            <span><i class="dot" style="background:#ffd24a"></i>f<sub>c</sub> / f<sub>0</sub></span>
          </div>
        </div>
        <div class="scope-screen">
          <canvas id="bodeMagCanvas" class="scope-canvas" data-height="190"></canvas>
        </div>

        <div class="scope-head">
          <h2 class="wb-label">Unit Step Response y(t)</h2>
          <div class="scope-legend">
            <span><i class="dot" style="background:#6fb6ff"></i>V<sub>out</sub> / V<sub>in</sub></span>
          </div>
        </div>
        <div class="scope-screen">
          <canvas id="stepCanvas" class="scope-canvas" data-height="165"></canvas>
        </div>

        <div class="readouts three" id="bodeReadouts"></div>
      </div>
    </div>
  `;

  const rSlider = root.querySelector('#rcRSlider');
  const rNum = root.querySelector('#rcRNum');
  const cSlider = root.querySelector('#rcCSlider');
  const cNum = root.querySelector('#rcCNum');
  const lWrap = root.querySelector('#rlcLWrap');
  const lSlider = root.querySelector('#rcLSlider');
  const lNum = root.querySelector('#rcLNum');
  const bodeCanvas = root.querySelector('#bodeMagCanvas');
  const stepCanvas = root.querySelector('#stepCanvas');
  const readouts = root.querySelector('#bodeReadouts');

  function render() {
    root.querySelectorAll('[data-fmode]').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-fmode') === state.mode);
    });
    const isRLC = state.mode === 'rlc';
    lWrap.classList.toggle('hidden', !isRLC);

    rSlider.value = Math.min(20000, state.R);
    rNum.value = state.R;
    cSlider.value = Math.min(100, state.C_uF);
    cNum.value = state.C_uF;
    lSlider.value = Math.min(500, state.L_mH);
    lNum.value = state.L_mH;

    const R = Math.max(1, Number(state.R));
    const C = Math.max(1e-9, Number(state.C_uF) * 1e-6);
    const L = Math.max(1e-6, Number(state.L_mH) * 1e-3);

    if (!isRLC) {
      const res = analyzeRC({ R, C, type: state.mode === 'rc-hp' ? 'highpass' : 'lowpass' });
      drawPlot2D(bodeCanvas, {
        series: [{ label: '|H| dB', color: '#38d39f', points: res.bode.map(p => ({ x: p.f, y: p.magDb })) }],
        xLog: true, xMin: res.fMin, xMax: res.fMax, yMin: -45, yMax: 5,
        xLabel: 'Frequency (Hz)', yLabel: 'Gain (dB)',
        markers: [{ x: res.fc, label: `fc=${fmtFreq(res.fc)}`, color: '#ffd24a' }]
      });
      drawPlot2D(stepCanvas, {
        series: [{ label: 'Step', color: '#6fb6ff', points: res.step.map(p => ({ x: p.t * 1e3, y: p.y })) }],
        xMin: 0, xMax: res.tMax * 1e3, yMin: -0.05, yMax: 1.15,
        xLabel: 'Time (ms)', yLabel: 'Vout / Vin',
        markers: [{ x: res.tau * 1e3, label: `τ=${fmtTime(res.tau)}`, color: '#ffd24a' }]
      });
      readouts.innerHTML = `
        <div class="readout-card"><div class="r-label">Cutoff f<sub>c</sub> (−3 dB)</div><div class="r-val r-main">${fmtFreq(res.fc)}</div></div>
        <div class="readout-card"><div class="r-label">Time Constant τ = RC</div><div class="r-val">${fmtTime(res.tau)}</div></div>
        <div class="readout-card"><div class="r-label">Rolloff Slope</div><div class="r-val">${state.mode === 'rc-hp' ? '+20 dB/dec' : '−20 dB/dec'}</div></div>
      `;
      ctx.setExplain(`RC ${state.mode === 'rc-hp' ? 'High-Pass' : 'Low-Pass'} filter with R = ${R} Ω and C = ${state.C_uF} µF has cutoff f_c = ${fmtFreq(res.fc)} and time constant τ = ${fmtTime(res.tau)}.`);
    } else {
      const res = analyzeRLC({ R, L, C });
      drawPlot2D(bodeCanvas, {
        series: [{ label: '|H| dB', color: '#38d39f', points: res.bode.map(p => ({ x: p.f, y: p.magDb })) }],
        xLog: true, xMin: res.fMin, xMax: res.fMax, yMin: -50, yMax: Math.max(12, Math.ceil(Math.max(...res.bode.map(p => p.magDb)) + 4)),
        xLabel: 'Frequency (Hz)', yLabel: 'Gain (dB)',
        markers: [{ x: res.f0, label: `f0=${fmtFreq(res.f0)}`, color: '#ffd24a' }]
      });
      drawPlot2D(stepCanvas, {
        series: [{ label: 'Step', color: '#6fb6ff', points: res.step.map(p => ({ x: p.t * 1e3, y: p.y })) }],
        xMin: 0, xMax: res.tMax * 1e3, yMin: -0.1, yMax: Math.max(1.2, Math.max(...res.step.map(p => p.y)) + 0.15),
        xLabel: 'Time (ms)', yLabel: 'Vout / Vin'
      });
      readouts.innerHTML = `
        <div class="readout-card"><div class="r-label">Resonant f<sub>0</sub></div><div class="r-val r-main">${fmtFreq(res.f0)}</div></div>
        <div class="readout-card"><div class="r-label">Damping Ratio ζ</div><div class="r-val">${res.zeta.toFixed(3)} (${res.damping})</div></div>
        <div class="readout-card"><div class="r-label">Quality Factor Q</div><div class="r-val">${res.Q.toFixed(2)}</div></div>
      `;
      ctx.setExplain(`Series RLC network (R = ${R} Ω, L = ${state.L_mH} mH, C = ${state.C_uF} µF) resonates at f₀ = ${fmtFreq(res.f0)} with ζ = ${res.zeta.toFixed(3)} (${res.damping}) and Q = ${res.Q.toFixed(2)}.`);
    }

    ctx.saveState(state);
  }

  root.addEventListener('click', (e) => {
    const mb = e.target.closest('[data-fmode]');
    if (mb) { state.mode = mb.getAttribute('data-fmode'); render(); return; }
    const pb = e.target.closest('[data-fpreset]');
    if (pb) {
      const p = pb.getAttribute('data-fpreset');
      if (p === 'audio-lp') { state.mode = 'rc-lp'; state.R = 1000; state.C_uF = 0.1; }
      if (p === 'underdamped') { state.mode = 'rlc'; state.R = 50; state.L_mH = 10; state.C_uF = 1; }
      if (p === 'critical') { state.mode = 'rlc'; state.R = 200; state.L_mH = 10; state.C_uF = 1; }
      render();
    }
  });

  const bind = (slider, num, key) => {
    slider.addEventListener('input', () => { state[key] = Number(slider.value); render(); });
    num.addEventListener('change', () => { state[key] = Math.max(0.001, Number(num.value) || 1); render(); });
  };
  bind(rSlider, rNum, 'R');
  bind(cSlider, cNum, 'C_uF');
  bind(lSlider, lNum, 'L_mH');

  window.addEventListener('resize', render);
  render();
}

  global.VEDA = global.VEDA || {};
  global.VEDA.benches = global.VEDA.benches || {};
  global.VEDA.benches['rc-rlc-bode'] = mount;
})(window);
