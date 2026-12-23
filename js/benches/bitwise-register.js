(function (global) {
  'use strict';
// Bench 02: 8-Bit Register & Bitwise Ops (Migrated from Ananth B.Tech Hub Basic Labs)

const { toBin8, toHex8, toSigned8 } = global.VEDA.math;

function mount(root, ctx) {
  const state = ctx.loadState({ regA: 42, regB: 0x0F, showMask: false });
  let changedMask = 0;
  let lastMsg = 'Register A starts at 42 (0x2A). Click any bit to flip it or run a bitwise operation.';

  root.innerHTML = `
    <div class="bench">
      <div class="bench-controls">
        <div class="bench-step">
          <h2 class="wb-label">Register A</h2>
          <p class="hint">Click a bit to flip it. The small number under each bit is its power-of-2 weight.</p>
          <div id="regABits" class="bit-row" role="group" aria-label="Register A bits"></div>
        </div>
        <div class="bench-step">
          <h2 class="wb-label">Run an operation</h2>
          <div class="filter-row">
            <button type="button" data-bit-op="shl" class="btn-outline btn-sm">Shift left <code>&lt;&lt; 1</code></button>
            <button type="button" data-bit-op="shr" class="btn-outline btn-sm">Shift right <code>&gt;&gt; 1</code></button>
            <button type="button" data-bit-op="not" class="btn-outline btn-sm">Invert bits <code>~</code></button>
            <button type="button" data-bit-op="clear" class="btn-outline btn-sm">Clear to 0</button>
            <button type="button" data-bit-op="ones" class="btn-outline btn-sm">Set all to 1</button>
            <button id="toggleMaskBtn" type="button" class="btn-outline btn-sm" aria-pressed="false">Show mask B</button>
          </div>
        </div>
        <div id="regBMaskPanel" class="bench-step mask-panel hidden">
          <div class="scope-head">
            <h2 class="wb-label">Mask register B</h2>
            <span id="regBReadout" class="mask-readout"></span>
          </div>
          <div id="regBBits" class="bit-row" role="group" aria-label="Mask register B bits"></div>
          <div class="filter-row">
            <button type="button" data-bit-op="and" class="btn-primary btn-sm">Apply <code>A &amp; B</code></button>
            <button type="button" data-bit-op="or" class="btn-primary btn-sm">Apply <code>A | B</code></button>
            <button type="button" data-bit-op="xor" class="btn-primary btn-sm">Apply <code>A ^ B</code></button>
          </div>
        </div>
        <div class="bench-step">
          <h2 class="wb-label">Try an example</h2>
          <div class="filter-row">
            <button type="button" data-bit-preset="mask" class="btn-outline btn-sm">Bitmask (0xAC &amp; 0x0F)</button>
            <button type="button" data-bit-preset="overflow" class="btn-outline btn-sm">Load 255 (overflow)</button>
            <button type="button" data-bit-preset="pow2" class="btn-outline btn-sm">Power of 2 (64)</button>
            <button type="button" data-bit-preset="reset" class="btn-outline btn-sm">Reset register</button>
          </div>
        </div>
      </div>

      <div class="bench-scope">
        <h2 class="wb-label">The same 8-bit value, four ways</h2>
        <div class="readouts">
          <div class="readout-card"><div class="r-label">Binary (8 bits)</div><div id="outBin" class="r-val r-main"></div></div>
          <div class="readout-card"><div class="r-label">Hexadecimal</div><div id="outHex" class="r-val"></div></div>
          <div class="readout-card"><div class="r-label">Unsigned (0 to 255)</div><div id="outUnsigned" class="r-val"></div></div>
          <div class="readout-card"><div class="r-label">Signed (two's complement)</div><div id="outSigned" class="r-val"></div></div>
        </div>
        <div class="formula-box" id="bitSumFormula"></div>
        <p class="scope-note">Bits outlined in yellow changed in your last step. Bit <code>b7</code> is the sign bit (−128 weight) when read as signed two's complement.</p>
      </div>
    </div>
  `;

  const regABits = root.querySelector('#regABits');
  const regBBits = root.querySelector('#regBBits');
  const maskPanel = root.querySelector('#regBMaskPanel');
  const toggleMaskBtn = root.querySelector('#toggleMaskBtn');
  const regBReadout = root.querySelector('#regBReadout');
  const outBin = root.querySelector('#outBin');
  const outHex = root.querySelector('#outHex');
  const outUnsigned = root.querySelector('#outUnsigned');
  const outSigned = root.querySelector('#outSigned');
  const bitSumFormula = root.querySelector('#bitSumFormula');

  function renderBits(container, value, attr, highlightMask) {
    let html = '';
    for (let i = 7; i >= 0; i--) {
      const bit = (value >> i) & 1;
      const changed = (highlightMask >> i) & 1;
      html += `
        <button type="button" ${attr}="${i}" class="bit-cell ${bit ? 'is-on' : ''} ${changed ? 'is-changed' : ''}" aria-pressed="${!!bit}">
          <span class="bit-idx">b${i}</span>
          <span class="bit-val">${bit}</span>
          <span class="bit-wt">${1 << i}</span>
        </button>
      `;
    }
    container.innerHTML = html;
  }

  function render() {
    renderBits(regABits, state.regA, 'data-rega-bit', changedMask);
    renderBits(regBBits, state.regB, 'data-regb-bit', 0);

    maskPanel.classList.toggle('hidden', !state.showMask);
    toggleMaskBtn.setAttribute('aria-pressed', String(state.showMask));
    toggleMaskBtn.textContent = state.showMask ? 'Hide mask B' : 'Show mask B';
    regBReadout.textContent = `${toBin8(state.regB)} (${toHex8(state.regB)})`;

    outBin.textContent = toBin8(state.regA);
    outHex.textContent = toHex8(state.regA);
    outUnsigned.textContent = String(state.regA);
    outSigned.textContent = String(toSigned8(state.regA));

    const terms = [];
    for (let i = 7; i >= 0; i--) {
      if ((state.regA >> i) & 1) terms.push(String(1 << i));
    }
    bitSumFormula.textContent = `Unsigned sum = ${terms.length ? terms.join(' + ') : '0'} = ${state.regA}`;

    ctx.setExplain(lastMsg);
    ctx.saveState(state);
  }

  root.addEventListener('click', (e) => {
    const bitA = e.target.closest('[data-rega-bit]');
    if (bitA) {
      const idx = Number(bitA.getAttribute('data-rega-bit'));
      state.regA = (state.regA ^ (1 << idx)) & 0xFF;
      changedMask = 1 << idx;
      const nb = (state.regA >> idx) & 1;
      lastMsg = `Toggled bit b${idx} (weight ${1 << idx}) to ${nb}. Register A is now ${state.regA} (signed ${toSigned8(state.regA)}, ${toHex8(state.regA)}).`;
      render();
      return;
    }

    const bitB = e.target.closest('[data-regb-bit]');
    if (bitB) {
      const idx = Number(bitB.getAttribute('data-regb-bit'));
      state.regB = (state.regB ^ (1 << idx)) & 0xFF;
      changedMask = 0;
      lastMsg = `Flipped mask B bit b${idx}. Mask B is now ${toBin8(state.regB)} (${toHex8(state.regB)}).`;
      render();
      return;
    }

    const bop = e.target.closest('[data-bit-op]');
    if (bop) {
      const op = bop.getAttribute('data-bit-op');
      const prev = state.regA;
      let next = prev;
      if (op === 'shl') {
        const msb = (prev >> 7) & 1;
        next = (prev << 1) & 0xFF;
        lastMsg = `Left shift (<< 1) moved bits left (${prev} -> ${next}); MSB (${msb}) shifted out${msb ? ' (8-bit overflow)' : ''}.`;
      } else if (op === 'shr') {
        const lsb = prev & 1;
        next = (prev >>> 1) & 0xFF;
        lastMsg = `Logical right shift (>> 1) divided by 2 (${prev} -> ${next}); LSB (${lsb}) shifted out.`;
      } else if (op === 'not') {
        next = (~prev) & 0xFF;
        lastMsg = `Bitwise NOT (~) inverted all 8 bits (${toBin8(prev)} -> ${toBin8(next)}, signed ${toSigned8(next)}).`;
      } else if (op === 'clear') {
        next = 0;
        lastMsg = 'Cleared all 8 bits to 0 (0x00).';
      } else if (op === 'ones') {
        next = 0xFF;
        lastMsg = 'Set all 8 bits to 1: unsigned 255, signed two’s complement −1 (0xFF).';
      } else if (op === 'and') {
        next = (prev & state.regB) & 0xFF;
        lastMsg = `Applied A & B (${toHex8(prev)} & ${toHex8(state.regB)} = ${toHex8(next)}) (kept only bits set in Mask B).`;
      } else if (op === 'or') {
        next = (prev | state.regB) & 0xFF;
        lastMsg = `Applied A | B (${toHex8(prev)} | ${toHex8(state.regB)} = ${toHex8(next)}) (set all flag bits from Mask B).`;
      } else if (op === 'xor') {
        next = (prev ^ state.regB) & 0xFF;
        lastMsg = `Applied A ^ B (${toHex8(prev)} ^ ${toHex8(state.regB)} = ${toHex8(next)}) (toggled bits where Mask B is 1).`;
      }
      state.regA = next;
      changedMask = (prev ^ next) & 0xFF;
      render();
      return;
    }

    const bp = e.target.closest('[data-bit-preset]');
    if (bp) {
      const p = bp.getAttribute('data-bit-preset');
      const prev = state.regA;
      if (p === 'mask') {
        state.regA = 0b10101100; state.regB = 0b00001111; state.showMask = true;
        lastMsg = 'Register A is 0xAC and mask B is 0x0F. Apply A & B to isolate the lower 4 bits.';
      } else if (p === 'overflow') {
        state.regA = 255;
        lastMsg = 'Register A is 255 (0xFF), the max unsigned 8-bit value and −1 when signed. Shift left to see overflow.';
      } else if (p === 'pow2') {
        state.regA = 64;
        lastMsg = 'Register A is 64 (2⁶), so only bit b6 is 1. Shift left for 128 or right for 32.';
      } else if (p === 'reset') {
        state.regA = 0; state.regB = 0x0F; state.showMask = false;
        lastMsg = 'Register A reset to 0 (0x00).';
      }
      changedMask = (prev ^ state.regA) & 0xFF;
      render();
    }
  });

  toggleMaskBtn.addEventListener('click', () => {
    state.showMask = !state.showMask;
    changedMask = 0;
    lastMsg = state.showMask ? 'Mask B is showing. Flip its bits, then apply A & B, A | B, or A ^ B.' : 'Mask B is hidden.';
    render();
  });

  render();
}

  global.VEDA = global.VEDA || {};
  global.VEDA.benches = global.VEDA.benches || {};
  global.VEDA.benches['bitwise-register'] = mount;
})(window);
