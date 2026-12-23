(function (global) {
  'use strict';
// Bench 04: Karnaugh Map (K-Map) Minimizer (2, 3, or 4 variables via Quine-McCluskey)

const { solveKMap } = global.VEDA.math;

const GRAY2 = ['0', '1'];
const GRAY4 = ['00', '01', '11', '10'];

function buildGridSpec(n) {
  if (n === 2) {
    return {
      rowLabel: 'A', colLabel: 'B',
      rows: GRAY2, cols: GRAY2,
      mintermAt: (r, c) => (parseInt(GRAY2[r], 2) << 1) | parseInt(GRAY2[c], 2)
    };
  }
  if (n === 3) {
    return {
      rowLabel: 'A', colLabel: 'BC',
      rows: GRAY2, cols: GRAY4,
      mintermAt: (r, c) => (parseInt(GRAY2[r], 2) << 2) | parseInt(GRAY4[c], 2)
    };
  }
  return {
    rowLabel: 'AB', colLabel: 'CD',
    rows: GRAY4, cols: GRAY4,
    mintermAt: (r, c) => (parseInt(GRAY4[r], 2) << 2) | parseInt(GRAY4[c], 2)
  };
}

function mount(root, ctx) {
  // Default: 3-variable Majority Voter (m3, m5, m6, m7) -> AB + AC + BC
  const state = ctx.loadState({
    numVars: 3,
    cells: { 3: 1, 5: 1, 6: 1, 7: 1 } // value: 1 or 'X' (absent = 0)
  });

  root.innerHTML = `
    <div class="bench">
      <div class="bench-controls">
        <div class="bench-step">
          <h2 class="wb-label">Number of variables</h2>
          <div class="filter-row" id="kmapVarBtns">
            <button type="button" data-kvars="2" class="btn-outline btn-sm">2 vars (A, B)</button>
            <button type="button" data-kvars="3" class="btn-outline btn-sm">3 vars (A, B, C)</button>
            <button type="button" data-kvars="4" class="btn-outline btn-sm">4 vars (A, B, C, D)</button>
          </div>
        </div>
        <div class="bench-step">
          <h2 class="wb-label">How to edit cells</h2>
          <p class="hint">Click any cell in the K-map on the right to cycle <strong>0 → 1 → X (don't care) → 0</strong>. Gray-code ordering is handled automatically.</p>
          <div class="filter-row">
            <button type="button" data-kaction="clear" class="btn-outline btn-sm">Clear all to 0</button>
            <button type="button" data-kaction="fill" class="btn-outline btn-sm">Fill all 1s</button>
          </div>
        </div>
        <div class="bench-step">
          <h2 class="wb-label">Engineering presets</h2>
          <div class="filter-row">
            <button type="button" data-kpreset="majority" class="btn-outline btn-sm">3-var Majority / Carry-out</button>
            <button type="button" data-kpreset="bcd-odd" class="btn-outline btn-sm">4-var BCD ≥ 5 (with don't-cares)</button>
            <button type="button" data-kpreset="mux" class="btn-outline btn-sm">2:1 MUX (A'B + AC)</button>
            <button type="button" data-kpreset="xor2" class="btn-outline btn-sm">2-var XOR</button>
          </div>
        </div>
      </div>

      <div class="bench-scope">
        <div class="scope-head">
          <h2 class="wb-label">Interactive Karnaugh Map (Gray Code)</h2>
          <span class="scope-note" id="kmapMeta"></span>
        </div>
        <div class="scope-screen kmap-wrap" id="kmapGridWrap"></div>
        <div class="readouts">
          <div class="readout-card" style="grid-column: 1 / -1;">
            <div class="r-label">Minimal Sum-of-Products (SOP)</div>
            <div id="kmapExpr" class="r-val r-main"></div>
          </div>
          <div class="readout-card">
            <div class="r-label">Minterms Σm</div>
            <div id="kmapMinterms" class="r-val"></div>
          </div>
          <div class="readout-card">
            <div class="r-label">Don't-Cares Σd</div>
            <div id="kmapDC" class="r-val"></div>
          </div>
        </div>
        <div class="formula-box" id="kmapGroups"></div>
      </div>
    </div>
  `;

  const gridWrap = root.querySelector('#kmapGridWrap');
  const exprEl = root.querySelector('#kmapExpr');
  const minEl = root.querySelector('#kmapMinterms');
  const dcEl = root.querySelector('#kmapDC');
  const groupsEl = root.querySelector('#kmapGroups');
  const metaEl = root.querySelector('#kmapMeta');

  function render() {
    root.querySelectorAll('[data-kvars]').forEach(btn => {
      btn.classList.toggle('active', Number(btn.getAttribute('data-kvars')) === state.numVars);
    });

    const spec = buildGridSpec(state.numVars);
    const maxM = 1 << state.numVars;
    const minterms = [];
    const dontCares = [];
    for (let m = 0; m < maxM; m++) {
      if (state.cells[m] === 1) minterms.push(m);
      else if (state.cells[m] === 'X') dontCares.push(m);
    }

    let table = `<table class="kmap-table"><thead><tr><th>${spec.rowLabel} \\ ${spec.colLabel}</th>`;
    for (const c of spec.cols) table += `<th>${c}</th>`;
    table += `</tr></thead><tbody>`;
    for (let r = 0; r < spec.rows.length; r++) {
      table += `<tr><th>${spec.rows[r]}</th>`;
      for (let c = 0; c < spec.cols.length; c++) {
        const m = spec.mintermAt(r, c);
        const val = state.cells[m] === 1 ? '1' : (state.cells[m] === 'X' ? 'X' : '0');
        const cls = val === '1' ? 'v-1' : (val === 'X' ? 'v-x' : '');
        table += `<td class="kmap-cell"><button type="button" data-mcell="${m}" class="kmap-btn ${cls}" aria-label="Minterm m${m} value ${val}">${val}<small>m${m}</small></button></td>`;
      }
      table += `</tr>`;
    }
    table += `</tbody></table>`;
    gridWrap.innerHTML = table;

    const solved = solveKMap(state.numVars, minterms, dontCares);
    metaEl.textContent = `${state.numVars} variables · ${maxM} cells`;
    exprEl.textContent = `F = ${solved.expression}`;
    minEl.textContent = minterms.length ? `Σm(${minterms.join(', ')})` : 'None';
    dcEl.textContent = dontCares.length ? `Σd(${dontCares.join(', ')})` : 'None';

    if (solved.groups.length === 0) {
      groupsEl.textContent = 'No prime implicant groups (output is constant 0).';
    } else {
      groupsEl.textContent = solved.groups
        .map((g, i) => `Group ${i + 1}: ${g.term}  ← covers {${g.cells.map(c => 'm' + c).join(', ')}}`)
        .join('\n');
    }

    ctx.setExplain(`Quine-McCluskey minimization found ${solved.groups.length} prime implicant group(s) yielding F = ${solved.expression}.`);
    ctx.saveState(state);
  }

  root.addEventListener('click', (e) => {
    const cell = e.target.closest('[data-mcell]');
    if (cell) {
      const m = Number(cell.getAttribute('data-mcell'));
      const cur = state.cells[m];
      if (!cur) state.cells[m] = 1;
      else if (cur === 1) state.cells[m] = 'X';
      else delete state.cells[m];
      render();
      return;
    }
    const vBtn = e.target.closest('[data-kvars]');
    if (vBtn) {
      state.numVars = Number(vBtn.getAttribute('data-kvars'));
      const maxM = 1 << state.numVars;
      const pruned = {};
      for (const [k, v] of Object.entries(state.cells)) {
        if (Number(k) < maxM) pruned[k] = v;
      }
      state.cells = pruned;
      render();
      return;
    }
    const act = e.target.closest('[data-kaction]');
    if (act) {
      const a = act.getAttribute('data-kaction');
      state.cells = {};
      if (a === 'fill') {
        for (let m = 0; m < (1 << state.numVars); m++) state.cells[m] = 1;
      }
      render();
      return;
    }
    const pre = e.target.closest('[data-kpreset]');
    if (pre) {
      const p = pre.getAttribute('data-kpreset');
      state.cells = {};
      if (p === 'majority') {
        state.numVars = 3;
        [3, 5, 6, 7].forEach(m => { state.cells[m] = 1; });
      } else if (p === 'bcd-odd') {
        state.numVars = 4;
        [5, 6, 7, 8, 9].forEach(m => { state.cells[m] = 1; });
        [10, 11, 12, 13, 14, 15].forEach(m => { state.cells[m] = 'X'; });
      } else if (p === 'mux') {
        state.numVars = 3;
        [2, 3, 5, 7].forEach(m => { state.cells[m] = 1; });
      } else if (p === 'xor2') {
        state.numVars = 2;
        [1, 2].forEach(m => { state.cells[m] = 1; });
      }
      render();
    }
  });

  render();
}

  global.VEDA = global.VEDA || {};
  global.VEDA.benches = global.VEDA.benches || {};
  global.VEDA.benches['kmap-solver'] = mount;
})(window);
