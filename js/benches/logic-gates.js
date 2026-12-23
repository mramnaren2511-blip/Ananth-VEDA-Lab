(function (global) {
  'use strict';
// Bench 01: Logic Gates & Truth Tables (Migrated from Ananth B.Tech Hub Basic Labs)

const { LOGIC_GATES, evalGate, buildTruthTable } = global.VEDA.math;

function gateSvg(gate, a, b, out) {
  const hi = '#38d39f';
  const lo = '#4a628a';
  const cA = a ? hi : lo;
  const cB = b ? hi : lo;
  const cO = out ? hi : lo;
  const isNot = gate === 'NOT';

  let body = '';
  if (gate === 'AND' || gate === 'NAND') {
    body = `<path d="M120,45 L175,45 A45,45 0 0,1 175,135 L120,135 Z" fill="#102347" stroke="#9ab2d6" stroke-width="2.5"/>`;
  } else if (gate === 'OR' || gate === 'NOR') {
    body = `<path d="M115,45 Q140,90 115,135 L165,135 Q205,135 225,90 Q205,45 165,45 Z" fill="#102347" stroke="#9ab2d6" stroke-width="2.5"/>`;
  } else if (gate === 'XOR' || gate === 'XNOR') {
    body = `
      <path d="M105,45 Q130,90 105,135" fill="none" stroke="#9ab2d6" stroke-width="2.5"/>
      <path d="M118,45 Q143,90 118,135 L168,135 Q208,135 228,90 Q208,45 168,45 Z" fill="#102347" stroke="#9ab2d6" stroke-width="2.5"/>
    `;
  } else {
    body = `<polygon points="125,48 125,132 208,90" fill="#102347" stroke="#9ab2d6" stroke-width="2.5"/>`;
  }
  const hasBubble = ['NAND', 'NOR', 'XNOR', 'NOT'].includes(gate);
  const bubbleX = gate === 'NOT' ? 216 : (gate === 'NAND' ? 228 : 234);
  const outStart = hasBubble ? bubbleX + 8 : (gate === 'AND' ? 220 : 228);

  return `
    <svg viewBox="0 0 340 180" role="img" aria-label="${gate} gate circuit schematic">
      <line x1="28" y1="${isNot ? 90 : 68}" x2="124" y2="${isNot ? 90 : 68}" stroke="${cA}" stroke-width="4" stroke-linecap="round"/>
      ${!isNot ? `<line x1="28" y1="112" x2="124" y2="112" stroke="${cB}" stroke-width="4" stroke-linecap="round"/>` : ''}
      <line x1="${outStart}" y1="90" x2="310" y2="90" stroke="${cO}" stroke-width="4" stroke-linecap="round"/>
      ${body}
      ${hasBubble ? `<circle cx="${bubbleX}" cy="90" r="7" fill="#0a1630" stroke="#9ab2d6" stroke-width="2.5"/>` : ''}
      <text x="16" y="${isNot ? 94 : 72}" fill="${cA}" font-family="Commit Mono, monospace" font-size="14" font-weight="700">A=${a}</text>
      ${!isNot ? `<text x="16" y="116" fill="${cB}" font-family="Commit Mono, monospace" font-size="14" font-weight="700">B=${b}</text>` : ''}
      <text x="172" y="95" text-anchor="middle" fill="#e9eff8" font-family="Commit Mono, monospace" font-size="14" font-weight="700">${gate}</text>
      <circle cx="314" cy="90" r="9" fill="${cO}" stroke="#e9eff8" stroke-width="1.5"/>
      <text x="304" y="68" fill="${cO}" font-family="Commit Mono, monospace" font-size="14" font-weight="700">Q=${out}</text>
    </svg>
  `;
}

function explainLogic(gate, a, b, out) {
  if (gate === 'NOT') return `NOT inverts Input A (${a}), producing output ${out}.`;
  const rules = {
    AND: 'outputs 1 only when both A and B are 1',
    OR: 'outputs 1 when at least one input is 1',
    XOR: 'outputs 1 only when A and B are different',
    NAND: 'outputs 0 only when both A and B are 1 (inverted AND)',
    NOR: 'outputs 1 only when both A and B are 0 (inverted OR)',
    XNOR: 'outputs 1 only when A and B are equal (inverted XOR)'
  };
  return `${gate} ${rules[gate]}. With A = ${a} and B = ${b}, output Q = ${out}.`;
}

function mount(root, ctx) {
  const state = ctx.loadState({ gate: 'AND', a: 1, b: 1 });

  root.innerHTML = `
    <div class="bench">
      <div class="bench-controls">
        <div class="bench-step">
          <h2 class="wb-label">Choose a gate</h2>
          <div id="logicGateBtns" class="filter-row" role="group" aria-label="Logic gate"></div>
        </div>
        <div class="bench-step">
          <h2 class="wb-label">Set the inputs</h2>
          <div class="switch-grid">
            <button id="switchA" type="button" class="tactile-switch">
              <span class="switch-name">Input A</span>
              <span id="switchAVal" class="switch-val">1</span>
            </button>
            <button id="switchB" type="button" class="tactile-switch">
              <span class="switch-name">Input B</span>
              <span id="switchBVal" class="switch-val">1</span>
            </button>
          </div>
        </div>
        <div class="bench-step">
          <h2 class="wb-label">Try an example</h2>
          <div class="filter-row">
            <button type="button" data-logic-preset="and" class="btn-outline btn-sm">AND with both inputs on</button>
            <button type="button" data-logic-preset="xor" class="btn-outline btn-sm">XOR with different inputs</button>
            <button type="button" data-logic-preset="nand" class="btn-outline btn-sm">NAND with both inputs on</button>
            <button type="button" data-logic-preset="not" class="btn-outline btn-sm">NOT inverter</button>
            <button type="button" data-logic-preset="reset" class="btn-outline btn-sm">Reset bench</button>
          </div>
        </div>
      </div>

      <div class="bench-scope">
        <div class="scope-head">
          <h2 class="wb-label">Circuit Schematic</h2>
          <div id="logicLedBox" class="led-box" role="status">
            <span class="led-square" aria-hidden="true"></span>
            <span id="logicLedText">Output is high (1)</span>
          </div>
        </div>
        <div id="logicSvgWrap" class="scope-screen"></div>
        <div class="scope-legend" aria-hidden="true">
          <span class="hi">High (1, 5 V)</span>
          <span class="lo">Low (0, 0 V)</span>
        </div>
        <h2 class="wb-label">Truth Table</h2>
        <table class="truth-table">
          <thead>
            <tr><th scope="col">A</th><th scope="col" id="ttHeadB">B</th><th scope="col">Output Q</th></tr>
          </thead>
          <tbody id="logicTruthBody"></tbody>
        </table>
      </div>
    </div>
  `;

  const gateWrap = root.querySelector('#logicGateBtns');
  const swA = root.querySelector('#switchA');
  const swB = root.querySelector('#switchB');
  const swAVal = root.querySelector('#switchAVal');
  const swBVal = root.querySelector('#switchBVal');
  const ledBox = root.querySelector('#logicLedBox');
  const ledText = root.querySelector('#logicLedText');
  const svgWrap = root.querySelector('#logicSvgWrap');
  const ttHeadB = root.querySelector('#ttHeadB');
  const ttBody = root.querySelector('#logicTruthBody');

  function render() {
    const out = evalGate(state.gate, state.a, state.b);
    const isNot = state.gate === 'NOT';

    gateWrap.innerHTML = LOGIC_GATES.map(g => `
      <button type="button" data-logic-gate="${g}" class="btn-outline btn-sm ${state.gate === g ? 'active' : ''}" aria-pressed="${state.gate === g}">${g}</button>
    `).join('');

    swA.classList.toggle('is-high', !!state.a);
    swA.setAttribute('aria-pressed', String(!!state.a));
    swAVal.textContent = String(state.a);

    swB.disabled = isNot;
    swB.classList.toggle('is-high', !isNot && !!state.b);
    swB.setAttribute('aria-pressed', String(!isNot && !!state.b));
    swBVal.textContent = isNot ? 'N/A' : String(state.b);

    ledBox.classList.toggle('is-high', !!out);
    ledText.textContent = out ? 'Output is high (1)' : 'Output is low (0)';
    svgWrap.innerHTML = gateSvg(state.gate, state.a, state.b, out);

    ttHeadB.style.display = isNot ? 'none' : '';
    const rows = buildTruthTable(state.gate);
    ttBody.innerHTML = rows.map(r => {
      const active = isNot ? r.a === state.a : (r.a === state.a && r.b === state.b);
      return `<tr class="${active ? 'is-active' : ''}"><td>${r.a}</td>${isNot ? '' : `<td>${r.b}</td>`}<td>${r.out}</td></tr>`;
    }).join('');

    ctx.setExplain(explainLogic(state.gate, state.a, state.b, out));
    ctx.saveState(state);
  }

  root.addEventListener('click', (e) => {
    const gBtn = e.target.closest('[data-logic-gate]');
    if (gBtn) { state.gate = gBtn.getAttribute('data-logic-gate'); render(); return; }
    const pBtn = e.target.closest('[data-logic-preset]');
    if (pBtn) {
      const p = pBtn.getAttribute('data-logic-preset');
      if (p === 'and') { state.gate = 'AND'; state.a = 1; state.b = 1; }
      if (p === 'xor') { state.gate = 'XOR'; state.a = 1; state.b = 0; }
      if (p === 'nand') { state.gate = 'NAND'; state.a = 1; state.b = 1; }
      if (p === 'not') { state.gate = 'NOT'; state.a = 1; state.b = 0; }
      if (p === 'reset') { state.gate = 'AND'; state.a = 0; state.b = 0; }
      render();
    }
  });

  swA.addEventListener('click', () => { state.a = state.a ? 0 : 1; render(); });
  swB.addEventListener('click', () => { if (state.gate !== 'NOT') { state.b = state.b ? 0 : 1; render(); } });

  render();
}

  global.VEDA = global.VEDA || {};
  global.VEDA.benches = global.VEDA.benches || {};
  global.VEDA.benches['logic-gates'] = mount;
})(window);
