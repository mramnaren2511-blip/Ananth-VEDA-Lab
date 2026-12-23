(function (global) {
  'use strict';
// Bench 09: Tsiolkovsky Rocket Equation & ISA Aerodynamics

const { analyzeRocket, analyzeAero } = global.VEDA.math;
const { drawPlot2D } = global.VEDA.shell;

function mount(root, ctx) {
  const state = ctx.loadState({
    mode: 'rocket', // 'rocket' | 'aero'
    isp: 311, m0: 549000, mf: 145000, thrustKN: 7607,
    altitudeM: 10000, velocity: 230, areaM2: 122, cl: 0.45, cd0: 0.022, aspectRatio: 9.4
  });

  root.innerHTML = `
    <div class="bench">
      <div class="bench-controls">
        <div class="bench-step">
          <h2 class="wb-label">Flight Regime</h2>
          <div class="filter-row">
            <button type="button" data-amode="rocket" class="btn-outline btn-sm">Rocket Propulsion (Δv)</button>
            <button type="button" data-amode="aero" class="btn-outline btn-sm">ISA Atmosphere &amp; Wing Aero</button>
          </div>
        </div>

        <div id="rocketControls" class="bench-step">
          <h2 class="wb-label">Stage Parameters</h2>
          <div class="form-grid-2">
            <div class="param-field"><label for="rIsp">Specific Impulse I<sub>sp</sub> (s)</label><input id="rIsp" type="number" min="50" max="5000" step="5" class="input num-input"></div>
            <div class="param-field"><label for="rThrust">Thrust (kN)</label><input id="rThrust" type="number" min="1" step="50" class="input num-input"></div>
            <div class="param-field"><label for="rM0">Wet Mass m<sub>0</sub> (kg)</label><input id="rM0" type="number" min="10" step="1000" class="input num-input"></div>
            <div class="param-field"><label for="rMf">Dry Mass m<sub>f</sub> (kg)</label><input id="rMf" type="number" min="1" step="1000" class="input num-input"></div>
          </div>
          <div class="filter-row">
            <button type="button" data-rpreset="falcon" class="btn-outline btn-xs">Orbital Booster (I<sub>sp</sub> 311 s)</button>
            <button type="button" data-rpreset="cryo" class="btn-outline btn-xs">Cryogenic Upper Stage (450 s)</button>
          </div>
        </div>

        <div id="aeroControls" class="bench-step hidden">
          <h2 class="wb-label">Flight Condition &amp; Wing</h2>
          <div class="param-field">
            <label for="aAltSlider">Altitude h <span class="range-note">0 to 30,000 m (ISA)</span></label>
            <div class="param-row">
              <input id="aAltSlider" type="range" min="0" max="30000" step="500">
              <input id="aAltNum" type="number" min="0" max="32000" step="500" class="input num-input">
              <span class="unit">m</span>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="param-field"><label for="aVel">True Airspeed V (m/s)</label><input id="aVel" type="number" min="5" max="1500" step="5" class="input num-input"></div>
            <div class="param-field"><label for="aArea">Wing Area S (m²)</label><input id="aArea" type="number" min="0.5" step="1" class="input num-input"></div>
            <div class="param-field"><label for="aCl">Lift Coeff C<sub>L</sub></label><input id="aCl" type="number" min="0" max="2.5" step="0.05" class="input num-input"></div>
            <div class="param-field"><label for="aCd0">Zero-Lift Drag C<sub>D0</sub></label><input id="aCd0" type="number" min="0.005" max="0.2" step="0.002" class="input num-input"></div>
          </div>
        </div>
      </div>

      <div class="bench-scope">
        <div class="scope-head">
          <h2 class="wb-label" id="aeroPlotTitle">Δv vs Mass Ratio (Tsiolkovsky Curve)</h2>
          <div class="scope-legend" id="aeroLegend"></div>
        </div>
        <div class="scope-screen">
          <canvas id="aeroCanvas" class="scope-canvas" data-height="220"></canvas>
        </div>
        <div class="readouts four" id="aeroReadouts"></div>
      </div>
    </div>
  `;

  const rBox = root.querySelector('#rocketControls');
  const aBox = root.querySelector('#aeroControls');
  const plotTitle = root.querySelector('#aeroPlotTitle');
  const legend = root.querySelector('#aeroLegend');
  const canvas = root.querySelector('#aeroCanvas');
  const readouts = root.querySelector('#aeroReadouts');

  const els = {
    isp: root.querySelector('#rIsp'), thrustKN: root.querySelector('#rThrust'),
    m0: root.querySelector('#rM0'), mf: root.querySelector('#rMf'),
    altS: root.querySelector('#aAltSlider'), altN: root.querySelector('#aAltNum'),
    velocity: root.querySelector('#aVel'), areaM2: root.querySelector('#aArea'),
    cl: root.querySelector('#aCl'), cd0: root.querySelector('#aCd0')
  };

  function render() {
    root.querySelectorAll('[data-amode]').forEach(b => b.classList.toggle('active', b.getAttribute('data-amode') === state.mode));
    const isRocket = state.mode === 'rocket';
    rBox.classList.toggle('hidden', !isRocket);
    aBox.classList.toggle('hidden', isRocket);

    els.isp.value = state.isp; els.thrustKN.value = state.thrustKN;
    els.m0.value = state.m0; els.mf.value = state.mf;
    els.altS.value = state.altitudeM; els.altN.value = state.altitudeM;
    els.velocity.value = state.velocity; els.areaM2.value = state.areaM2;
    els.cl.value = state.cl; els.cd0.value = state.cd0;

    if (isRocket) {
      const m0 = Math.max(2, Number(state.m0));
      const mf = Math.max(1, Math.min(m0 - 0.1, Number(state.mf)));
      const res = analyzeRocket({ isp: Math.max(1, state.isp), m0, mf, thrustN: state.thrustKN * 1e3 });

      const pts = [];
      for (let i = 0; i <= 60; i++) {
        const mr = 1 + (Math.max(10, res.massRatio * 1.3) - 1) * (i / 60);
        pts.push({ x: mr, y: (res.ve * Math.log(mr)) / 1e3 });
      }
      plotTitle.textContent = 'Δv (km/s) vs Mass Ratio (m₀ / m_f)';
      legend.innerHTML = '<span><i class="dot" style="background:#38d39f"></i>Δv (km/s)</span><span><i class="dot" style="background:#ffd24a"></i>Current stage</span>';
      drawPlot2D(canvas, {
        series: [{ label: 'Δv', color: '#38d39f', points: pts }],
        xLabel: 'Mass Ratio m₀ / m_f', yLabel: 'Δv (km/s)',
        markers: [{ x: res.massRatio, label: `MR=${res.massRatio.toFixed(2)}`, color: '#ffd24a' }]
      });

      readouts.innerHTML = `
        <div class="readout-card"><div class="r-label">Delta-v (Δv)</div><div class="r-val r-main">${(res.deltaV / 1e3).toFixed(2)} km/s</div></div>
        <div class="readout-card"><div class="r-label">Exhaust Vel v<sub>e</sub></div><div class="r-val">${res.ve.toFixed(0)} m/s</div></div>
        <div class="readout-card"><div class="r-label">Liftoff TWR</div><div class="r-val ${res.twr >= 1.1 ? 'r-ok' : 'r-warn'}">${res.twr.toFixed(2)}</div></div>
        <div class="readout-card"><div class="r-label">Burn Time</div><div class="r-val">${res.burnTime.toFixed(1)} s</div></div>
      `;
      ctx.setExplain(`With I_sp = ${state.isp} s and mass ratio ${res.massRatio.toFixed(2)}, this stage delivers Δv = ${res.deltaV.toFixed(0)} m/s (${(res.deltaV / 1e3).toFixed(2)} km/s) over ${res.burnTime.toFixed(1)} s of burn. (Reference: Earth LEO typically requires ~9.3-9.4 km/s total Δv including gravity and drag losses.)`);
    } else {
      const res = analyzeAero({
        altitudeM: state.altitudeM, velocity: Math.max(1, state.velocity),
        areaM2: Math.max(0.1, state.areaM2), cl: Math.max(0, state.cl),
        cd0: Math.max(0.001, state.cd0), aspectRatio: state.aspectRatio
      });
      const polar = [];
      for (let i = 0; i <= 60; i++) {
        const cl = 0.05 + (1.8 * i) / 60;
        const a = analyzeAero({
          altitudeM: state.altitudeM, velocity: Math.max(1, state.velocity),
          areaM2: Math.max(0.1, state.areaM2), cl, cd0: Math.max(0.001, state.cd0), aspectRatio: state.aspectRatio
        });
        polar.push({ x: cl, y: a.ldRatio });
      }
      plotTitle.textContent = 'Aerodynamic Efficiency (L / D) vs Lift Coefficient C_L';
      legend.innerHTML = '<span><i class="dot" style="background:#6fb6ff"></i>L / D</span><span><i class="dot" style="background:#ffd24a"></i>Current C_L</span>';
      drawPlot2D(canvas, {
        series: [{ label: 'L/D', color: '#6fb6ff', points: polar }],
        xLabel: 'Lift Coefficient C_L', yLabel: 'L / D Ratio',
        markers: [{ x: state.cl, label: `CL=${state.cl}`, color: '#ffd24a' }]
      });

      readouts.innerHTML = `
        <div class="readout-card"><div class="r-label">Mach / Air ρ</div><div class="r-val r-main">M ${res.mach.toFixed(2)} · ${res.rho.toFixed(3)}</div></div>
        <div class="readout-card"><div class="r-label">Dynamic Press q</div><div class="r-val">${(res.q / 1e3).toFixed(2)} kPa</div></div>
        <div class="readout-card"><div class="r-label">Lift / Drag</div><div class="r-val">${(res.liftN / 1e3).toFixed(1)} / ${(res.dragN / 1e3).toFixed(1)} kN</div></div>
        <div class="readout-card"><div class="r-label">L / D Ratio</div><div class="r-val r-ok">${res.ldRatio.toFixed(2)}</div></div>
      `;
      ctx.setExplain(`ISA at ${state.altitudeM} m: T = ${res.T.toFixed(1)} K, ρ = ${res.rho.toFixed(3)} kg/m³, Mach ${res.mach.toFixed(2)}. Wing generates ${(res.liftN / 1e3).toFixed(1)} kN lift and ${(res.dragN / 1e3).toFixed(2)} kN drag (L/D = ${res.ldRatio.toFixed(2)}).`);
    }
    ctx.saveState(state);
  }

  root.addEventListener('click', (e) => {
    const mb = e.target.closest('[data-amode]');
    if (mb) { state.mode = mb.getAttribute('data-amode'); render(); return; }
    const rp = e.target.closest('[data-rpreset]');
    if (rp) {
      const p = rp.getAttribute('data-rpreset');
      if (p === 'falcon') Object.assign(state, { isp: 311, m0: 549000, mf: 145000, thrustKN: 7607 });
      if (p === 'cryo') Object.assign(state, { isp: 450, m0: 32000, mf: 5000, thrustKN: 180 });
      render();
    }
  });

  for (const k of ['isp', 'thrustKN', 'm0', 'mf', 'velocity', 'areaM2', 'cl', 'cd0']) {
    els[k].addEventListener('input', () => { state[k] = Number(els[k].value) || 0; render(); });
  }
  els.altS.addEventListener('input', () => { state.altitudeM = Number(els.altS.value); render(); });
  els.altN.addEventListener('change', () => { state.altitudeM = Number(els.altN.value) || 0; render(); });

  window.addEventListener('resize', render);
  render();
}

  global.VEDA = global.VEDA || {};
  global.VEDA.benches = global.VEDA.benches || {};
  global.VEDA.benches['rocket-aero'] = mount;
})(window);
