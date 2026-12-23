(function (global) {
  'use strict';
// Bench 10: Custom Engineering Formula & Parameter Sweep Sandbox (Safe Parser: ZERO eval)

const { compileExpression } = global.VEDA.math;
const { drawPlot2D } = global.VEDA.shell;

function mount(root, ctx) {
  const state = ctx.loadState({
    expr: 'a * exp(-b * x) * sin(c * x)',
    xMin: 0,
    xMax: 10,
    a: 5,
    b: 0.35,
    c: 3.0
  });

  root.innerHTML = `
    <div class="bench">
      <div class="bench-controls">
        <div class="bench-step">
          <h2 class="wb-label"><label for="sbExpr">Expression f(x; a, b, c)</label></h2>
          <p class="hint">Safe parser supporting <code>+ - * / ^</code>, <code>pi</code>, <code>e</code>, and <code>sin, cos, tan, exp, ln, log10, sqrt, abs, tanh</code>. Zero <code>eval()</code>.</p>
          <input id="sbExpr" type="text" class="input" autocomplete="off" spellcheck="false">
        </div>

        <div class="bench-step">
          <h2 class="wb-label">Domain &amp; Sweep Parameters</h2>
          <div class="form-grid-2">
            <div class="param-field"><label for="sbXmin">x min</label><input id="sbXmin" type="number" step="0.5" class="input num-input"></div>
            <div class="param-field"><label for="sbXmax">x max</label><input id="sbXmax" type="number" step="0.5" class="input num-input"></div>
          </div>
          <div class="param-field">
            <label for="sbASlider">Parameter a</label>
            <div class="param-row">
              <input id="sbASlider" type="range" min="-10" max="10" step="0.1">
              <input id="sbANum" type="number" step="0.1" class="input num-input">
              <span class="unit">a</span>
            </div>
          </div>
          <div class="param-field">
            <label for="sbBSlider">Parameter b</label>
            <div class="param-row">
              <input id="sbBSlider" type="range" min="-5" max="5" step="0.05">
              <input id="sbBNum" type="number" step="0.05" class="input num-input">
              <span class="unit">b</span>
            </div>
          </div>
          <div class="param-field">
            <label for="sbCSlider">Parameter c</label>
            <div class="param-row">
              <input id="sbCSlider" type="range" min="-10" max="10" step="0.1">
              <input id="sbCNum" type="number" step="0.1" class="input num-input">
              <span class="unit">c</span>
            </div>
          </div>
        </div>

        <div class="bench-step">
          <h2 class="wb-label">Engineering Presets &amp; Export</h2>
          <div class="filter-row">
            <button type="button" data-sbpreset="damped" class="btn-outline btn-sm">Damped Oscillation</button>
            <button type="button" data-sbpreset="gaussian" class="btn-outline btn-sm">Gaussian Pulse</button>
            <button type="button" data-sbpreset="logistic" class="btn-outline btn-sm">Logistic Sigmoid</button>
            <button type="button" id="sbCsvBtn" class="btn-primary btn-sm">Export CSV</button>
          </div>
        </div>
      </div>

      <div class="bench-scope">
        <div class="scope-head">
          <h2 class="wb-label">Live Function Plot</h2>
          <span class="scope-note" id="sbParseStatus">Ready</span>
        </div>
        <div class="scope-screen">
          <canvas id="sbCanvas" class="scope-canvas" data-height="250"></canvas>
        </div>
        <div class="readouts three" id="sbReadouts"></div>
      </div>
    </div>
  `;

  const exprIn = root.querySelector('#sbExpr');
  const xminIn = root.querySelector('#sbXmin');
  const xmaxIn = root.querySelector('#sbXmax');
  const aS = root.querySelector('#sbASlider'), aN = root.querySelector('#sbANum');
  const bS = root.querySelector('#sbBSlider'), bN = root.querySelector('#sbBNum');
  const cS = root.querySelector('#sbCSlider'), cN = root.querySelector('#sbCNum');
  const statusEl = root.querySelector('#sbParseStatus');
  const canvas = root.querySelector('#sbCanvas');
  const readouts = root.querySelector('#sbReadouts');
  const csvBtn = root.querySelector('#sbCsvBtn');

  let lastSamples = [];

  function render() {
    exprIn.value = state.expr;
    xminIn.value = state.xMin;
    xmaxIn.value = state.xMax;
    aS.value = Math.max(-10, Math.min(10, state.a)); aN.value = state.a;
    bS.value = Math.max(-5, Math.min(5, state.b)); bN.value = state.b;
    cS.value = Math.max(-10, Math.min(10, state.c)); cN.value = state.c;

    let fn;
    try {
      fn = compileExpression(state.expr);
      statusEl.textContent = 'Parsed cleanly (0 eval)';
      statusEl.style.color = '#4fd1a1';
    } catch (err) {
      statusEl.textContent = err.message;
      statusEl.style.color = '#ff8a5c';
      ctx.setExplain(`Syntax error in expression: ${err.message}`);
      return;
    }

    const x0 = Number(state.xMin);
    const x1 = Number(state.xMax) > x0 ? Number(state.xMax) : x0 + 1;
    const N = 220;
    const pts = [];
    let minY = Infinity, maxY = -Infinity, area = 0;

    for (let i = 0; i < N; i++) {
      const x = x0 + ((x1 - x0) * i) / (N - 1);
      const y = fn({ x, a: state.a, b: state.b, c: state.c });
      pts.push({ x, y });
      if (Number.isFinite(y)) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (i > 0 && Number.isFinite(pts[i - 1].y)) {
          area += 0.5 * (pts[i - 1].y + y) * (x - pts[i - 1].x);
        }
      }
    }
    lastSamples = pts;

    drawPlot2D(canvas, {
      series: [{ label: 'f(x)', color: '#38d39f', points: pts }],
      xMin: x0, xMax: x1,
      xLabel: 'x', yLabel: 'f(x)'
    });

    readouts.innerHTML = `
      <div class="readout-card"><div class="r-label">Min f(x)</div><div class="r-val">${Number.isFinite(minY) ? minY.toFixed(4) : '--'}</div></div>
      <div class="readout-card"><div class="r-label">Max f(x)</div><div class="r-val r-main">${Number.isFinite(maxY) ? maxY.toFixed(4) : '--'}</div></div>
      <div class="readout-card"><div class="r-label">Trapezoidal ∫ f(x) dx</div><div class="r-val">${Number.isFinite(area) ? area.toFixed(4) : '--'}</div></div>
    `;

    ctx.setExplain(`Evaluated f(x) = ${state.expr} over [${x0}, ${x1}] with a=${state.a}, b=${state.b}, c=${state.c}. Numerical integral ≈ ${area.toFixed(4)}.`);
    ctx.saveState(state);
  }

  root.addEventListener('click', (e) => {
    const pb = e.target.closest('[data-sbpreset]');
    if (pb) {
      const p = pb.getAttribute('data-sbpreset');
      if (p === 'damped') Object.assign(state, { expr: 'a * exp(-b * x) * sin(c * x)', xMin: 0, xMax: 10, a: 5, b: 0.35, c: 3.0 });
      if (p === 'gaussian') Object.assign(state, { expr: 'a * exp(-((x - b)^2) / (2 * c^2))', xMin: -6, xMax: 6, a: 1, b: 0, c: 1.2 });
      if (p === 'logistic') Object.assign(state, { expr: 'a / (1 + exp(-b * (x - c)))', xMin: -5, xMax: 10, a: 1, b: 1.2, c: 2.5 });
      render();
    }
  });

  csvBtn.addEventListener('click', () => {
    if (!lastSamples.length) return;
    const csv = 'x,f(x)\n' + lastSamples.map(p => `${p.x.toFixed(6)},${Number.isFinite(p.y) ? p.y.toFixed(6) : ''}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'veda-sandbox-sweep.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  exprIn.addEventListener('input', () => { state.expr = exprIn.value; render(); });
  xminIn.addEventListener('change', () => { state.xMin = Number(xminIn.value); render(); });
  xmaxIn.addEventListener('change', () => { state.xMax = Number(xmaxIn.value); render(); });
  const bind = (sl, num, key) => {
    sl.addEventListener('input', () => { state[key] = Number(sl.value); render(); });
    num.addEventListener('change', () => { state[key] = Number(num.value) || 0; render(); });
  };
  bind(aS, aN, 'a');
  bind(bS, bN, 'b');
  bind(cS, cN, 'c');

  window.addEventListener('resize', render);
  render();
}

  global.VEDA = global.VEDA || {};
  global.VEDA.benches = global.VEDA.benches || {};
  global.VEDA.benches['custom-sandbox'] = mount;
})(window);
