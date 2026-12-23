(function (global) {
  'use strict';
// Bench 07: C/C++ Struct Padding, Alignment & Memory Layout Visualizer

const { C_TYPES, computeStructLayout, optimizeStructFieldOrder } = global.VEDA.math;

const TYPE_KEYS = Object.keys(C_TYPES);

function mount(root, ctx) {
  const state = ctx.loadState({
    arch: '64',
    packed: false,
    fields: [
      { name: 'flag', type: 'char' },
      { name: 'price', type: 'double' },
      { name: 'id', type: 'int' },
      { name: 'tag', type: 'char' }
    ]
  });

  root.innerHTML = `
    <div class="bench">
      <div class="bench-controls">
        <div class="bench-step">
          <h2 class="wb-label">Target ABI &amp; Packing</h2>
          <div class="filter-row">
            <button type="button" data-arch="64" class="btn-outline btn-sm">64-bit LP64</button>
            <button type="button" data-arch="32" class="btn-outline btn-sm">32-bit ILP32</button>
            <button type="button" id="packedToggleBtn" class="btn-outline btn-sm">__attribute__((packed))</button>
          </div>
        </div>
        <div class="bench-step">
          <div class="scope-head">
            <h2 class="wb-label">Struct Fields (in declaration order)</h2>
            <button type="button" id="addFieldBtn" class="btn-outline btn-xs">+ Add field</button>
          </div>
          <div id="structFieldList" class="field-list"></div>
          <div class="filter-row">
            <button type="button" id="optOrderBtn" class="btn-primary btn-sm">Optimize field order</button>
            <button type="button" data-spreset="wasteful" class="btn-outline btn-sm">Load padded example</button>
            <button type="button" data-spreset="packet" class="btn-outline btn-sm">Network header</button>
          </div>
        </div>
      </div>

      <div class="bench-scope">
        <div class="scope-head">
          <h2 class="wb-label">Byte-Level Memory Map (8 bytes / row)</h2>
          <div class="scope-legend">
            <span><i class="dot" style="background:#102347;border:1px solid #4d7fd6"></i>Field data</span>
            <span><i class="dot" style="background:#c23a0b"></i>Wasted padding</span>
          </div>
        </div>
        <div class="scope-screen">
          <div id="memGrid" class="mem-grid"></div>
        </div>
        <div class="readouts three" id="structReadouts"></div>
        <h2 class="wb-label">Field Offset Table</h2>
        <table class="scope-table">
          <thead><tr><th>Field</th><th>Type</th><th>Offset</th><th>Size</th><th>Pad Before</th></tr></thead>
          <tbody id="structTableBody"></tbody>
        </table>
      </div>
    </div>
  `;

  const fieldList = root.querySelector('#structFieldList');
  const packedBtn = root.querySelector('#packedToggleBtn');
  const memGrid = root.querySelector('#memGrid');
  const readouts = root.querySelector('#structReadouts');
  const tableBody = root.querySelector('#structTableBody');

  function render() {
    root.querySelectorAll('[data-arch]').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-arch') === state.arch);
    });
    packedBtn.classList.toggle('active', state.packed);
    packedBtn.setAttribute('aria-pressed', String(state.packed));

    fieldList.innerHTML = state.fields.map((f, idx) => `
      <div class="field-item" data-fidx="${idx}">
        <input type="text" class="input num-input" data-fname="${idx}" value="${f.name}" aria-label="Field name">
        <select class="select num-input" data-ftype="${idx}" aria-label="Field type">
          ${TYPE_KEYS.map(t => `<option value="${t}" ${f.type === t ? 'selected' : ''}>${t}</option>`).join('')}
        </select>
        <button type="button" data-fdel="${idx}" class="btn-outline btn-xs" aria-label="Remove ${f.name}">×</button>
      </div>
    `).join('');

    const layout = computeStructLayout(state.fields, state.arch, state.packed);
    memGrid.innerHTML = layout.bytes.map(b => `
      <div class="mem-byte ${b.isPad ? 'is-pad' : ''}" title="Byte ${b.offset}: ${b.label}">
        <span>${b.label.slice(0, 6)}</span>
        <small>+${b.offset}</small>
      </div>
    `).join('');

    readouts.innerHTML = `
      <div class="readout-card"><div class="r-label">sizeof(struct)</div><div class="r-val r-main">${layout.totalSize} B</div></div>
      <div class="readout-card"><div class="r-label">Padding Wasted</div><div class="r-val ${layout.paddingBytes > 0 ? 'r-warn' : 'r-ok'}">${layout.paddingBytes} B</div></div>
      <div class="readout-card"><div class="r-label">Density / Align</div><div class="r-val">${layout.efficiency.toFixed(0)}% · ${layout.maxAlign}B</div></div>
    `;

    tableBody.innerHTML = layout.placed.map(p => `
      <tr>
        <td>${p.name}</td>
        <td>${p.type}</td>
        <td>+${p.offset}</td>
        <td>${p.size} B</td>
        <td>${p.padBefore} B</td>
      </tr>
    `).join('');

    const opt = computeStructLayout(optimizeStructFieldOrder(state.fields, state.arch), state.arch, false);
    const savable = Math.max(0, layout.totalSize - opt.totalSize);
    ctx.setExplain(
      state.packed
        ? `Packed layout removes all padding (${layout.totalSize} B), but unaligned accesses may incur CPU penalties on strict architectures.`
        : `sizeof(struct) = ${layout.totalSize} bytes (${layout.dataBytes} B data + ${layout.paddingBytes} B padding, alignof = ${layout.maxAlign}).${savable > 0 ? ` Clicking "Optimize field order" saves ${savable} bytes without packing.` : ' Field order is already optimal for this ABI.'}`
    );
    ctx.saveState(state);
  }

  root.addEventListener('click', (e) => {
    const ab = e.target.closest('[data-arch]');
    if (ab) { state.arch = ab.getAttribute('data-arch'); render(); return; }
    if (e.target.id === 'packedToggleBtn') { state.packed = !state.packed; render(); return; }
    if (e.target.id === 'addFieldBtn') {
      state.fields.push({ name: `f${state.fields.length + 1}`, type: 'int' });
      render(); return;
    }
    if (e.target.id === 'optOrderBtn') {
      state.fields = optimizeStructFieldOrder(state.fields, state.arch);
      state.packed = false;
      render(); return;
    }
    const del = e.target.closest('[data-fdel]');
    if (del && state.fields.length > 1) {
      state.fields.splice(Number(del.getAttribute('data-fdel')), 1);
      render(); return;
    }
    const pre = e.target.closest('[data-spreset]');
    if (pre) {
      const p = pre.getAttribute('data-spreset');
      state.packed = false;
      if (p === 'wasteful') {
        state.fields = [
          { name: 'flag', type: 'char' },
          { name: 'price', type: 'double' },
          { name: 'id', type: 'int' },
          { name: 'tag', type: 'char' }
        ];
      } else if (p === 'packet') {
        state.fields = [
          { name: 'ver', type: 'char' },
          { name: 'port', type: 'short' },
          { name: 'seq', type: 'int' },
          { name: 'ptr', type: 'void*' },
          { name: 'crc', type: 'short' }
        ];
      }
      render();
    }
  });

  fieldList.addEventListener('change', (e) => {
    const fn = e.target.getAttribute('data-fname');
    if (fn !== null) { state.fields[Number(fn)].name = e.target.value.trim() || 'field'; render(); return; }
    const ft = e.target.getAttribute('data-ftype');
    if (ft !== null) { state.fields[Number(ft)].type = e.target.value; render(); }
  });

  render();
}

  global.VEDA = global.VEDA || {};
  global.VEDA.benches = global.VEDA.benches || {};
  global.VEDA.benches['memory-struct'] = mount;
})(window);
