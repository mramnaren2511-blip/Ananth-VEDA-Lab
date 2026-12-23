(function (global) {
  'use strict';
// Bench 03: Resistor Colour Code & Ohm's Law (Migrated from Ananth B.Tech Hub Basic Labs)

const {
  BAND_COLORS, MULT_COLORS, TOL_COLORS,
  parseResistanceText, ohmsToBands, formatOhms, formatCurrent, formatPower
} = global.VEDA.math;

function resistorSvg(b1Hex, b2Hex, b3Hex, tolHex) {
  return `
    <svg viewBox="0 0 360 110" role="img" aria-label="4-band axial resistor illustration">
      <line x1="12" y1="55" x2="80" y2="55" stroke="#9ab2d6" stroke-width="6" stroke-linecap="round"/>
      <line x1="280" y1="55" x2="348" y2="55" stroke="#9ab2d6" stroke-width="6" stroke-linecap="round"/>
      <rect x="78" y="25" width="204" height="60" rx="18" fill="#d9c09c" stroke="#9b7e58" stroke-width="2.5"/>
      <rect x="112" y="26" width="18" height="58" fill="${b1Hex}"/>
      <rect x="150" y="26" width="18" height="58" fill="${b2Hex}"/>
      <rect x="188" y="26" width="18" height="58" fill="${b3Hex}"/>
      <rect x="236" y="26" width="16" height="58" fill="${tolHex}"/>
    </svg>
  `;
}

function mount(root, ctx) {
  const state = ctx.loadState({
    b1: 2, b2: 2, b3: 1, tolIdx: 0,
    voltage: 5, resistance: 220, wattRating: 0.25
  });
  let lastMsg = 'A 220 Ω resistor on 5 V draws 22.73 mA and dissipates 0.114 W. Safe for a ¼ W resistor.';

  root.innerHTML = `
    <div class="bench">
      <div class="bench-controls">
        <div class="bench-step">
          <h2 class="wb-label"><label for="resistorTypeInput">Type a resistance</label></h2>
          <p class="hint">Enter values like 220, 1k, 4.7k, or 10k. The colour bands update automatically.</p>
          <div class="type-row">
            <input id="resistorTypeInput" type="text" class="input" inputmode="decimal" autocomplete="off" placeholder="220, 1k, 4.7k">
            <button id="applyResistorBtn" type="button" class="btn-primary btn-sm">Show bands</button>
          </div>
        </div>
        <div class="bench-step">
          <h2 class="wb-label">Or pick the band colours</h2>
          <div class="band-picks">
            <div class="band-pick"><span class="band-name">Band 1, first digit</span><div id="swBand1" class="color-swatches"></div></div>
            <div class="band-pick"><span class="band-name">Band 2, second digit</span><div id="swBand2" class="color-swatches"></div></div>
            <div class="band-pick"><span class="band-name">Band 3, multiplier</span><div id="swBand3" class="color-swatches"></div></div>
            <div class="band-pick"><span class="band-name">Band 4, tolerance</span><div id="swBand4" class="color-swatches"></div></div>
          </div>
        </div>
        <div class="bench-step">
          <h2 class="wb-label">Ohm's law &amp; package rating</h2>
          <div class="param-field">
            <label for="ohmVSlider">Voltage <span class="range-note">0 to 24 V slider</span></label>
            <div class="param-row">
              <input id="ohmVSlider" type="range" min="0" max="24" step="0.1">
              <input id="ohmVNum" type="number" min="0" max="240" step="0.1" class="input num-input" aria-label="Voltage in volts">
              <span class="unit">V</span>
            </div>
          </div>
          <div class="param-field">
            <label for="ohmRSlider">Resistance <span class="range-note">10 Ω to 10 kΩ slider</span></label>
            <div class="param-row">
              <input id="ohmRSlider" type="range" min="10" max="10000" step="10">
              <input id="ohmRNum" type="number" min="1" max="10000000" step="1" class="input num-input" aria-label="Resistance in ohms">
              <span class="unit">Ω</span>
            </div>
          </div>
          <div class="param-field">
            <label>Resistor wattage rating</label>
            <div class="filter-row" id="wattBtns">
              <button type="button" data-watt="0.25" class="btn-outline btn-xs">¼ W (0.25 W)</button>
              <button type="button" data-watt="0.5" class="btn-outline btn-xs">½ W (0.50 W)</button>
              <button type="button" data-watt="1" class="btn-outline btn-xs">1 W</button>
              <button type="button" data-watt="2" class="btn-outline btn-xs">2 W</button>
            </div>
          </div>
        </div>
        <div class="bench-step">
          <h2 class="wb-label">Try an example</h2>
          <div class="filter-row">
            <button type="button" data-hw-preset="led" class="btn-outline btn-sm">Red LED on 5 V (220 Ω)</button>
            <button type="button" data-hw-preset="pullup" class="btn-outline btn-sm">Pull-up (10 kΩ)</button>
            <button type="button" data-hw-preset="overload" class="btn-outline btn-sm">Overload (12 V / 100 Ω)</button>
            <button type="button" data-hw-preset="reset" class="btn-outline btn-sm">Reset bench</button>
          </div>
        </div>
      </div>

      <div class="bench-scope">
        <h2 class="wb-label">Resistor Colour Code</h2>
        <div class="resistor-stage">
          <div id="resistorSvgWrap" class="resistor-svg"></div>
          <div id="resistorReadout" class="resistor-value"></div>
          <div id="resistorBandNames" class="band-list"></div>
        </div>
        <div class="readouts">
          <div class="readout-card"><div class="r-label">Current, I = V ÷ R</div><div id="ohmCurrentOut" class="r-val r-main"></div></div>
          <div class="readout-card"><div class="r-label">Power, P = V × I</div><div id="ohmPowerOut" class="r-val"></div></div>
        </div>
        <div id="ohmSafetyBadge" class="safety-badge" role="status"></div>
      </div>
    </div>
  `;

  const sw1 = root.querySelector('#swBand1');
  const sw2 = root.querySelector('#swBand2');
  const sw3 = root.querySelector('#swBand3');
  const sw4 = root.querySelector('#swBand4');
  const typeIn = root.querySelector('#resistorTypeInput');
  const applyBtn = root.querySelector('#applyResistorBtn');
  const vSlider = root.querySelector('#ohmVSlider');
  const vNum = root.querySelector('#ohmVNum');
  const rSlider = root.querySelector('#ohmRSlider');
  const rNum = root.querySelector('#ohmRNum');
  const svgWrap = root.querySelector('#resistorSvgWrap');
  const readout = root.querySelector('#resistorReadout');
  const bandNames = root.querySelector('#resistorBandNames');
  const curOut = root.querySelector('#ohmCurrentOut');
  const powOut = root.querySelector('#ohmPowerOut');
  const badge = root.querySelector('#ohmSafetyBadge');

  function render() {
    sw1.innerHTML = BAND_COLORS.slice(1).map((c, idx) =>
      `<button type="button" data-b1="${idx + 1}" class="swatch ${state.b1 === idx + 1 ? 'active' : ''}" style="background:${c.hex}" title="${c.name} (${c.val})" aria-label="Band 1 ${c.name}"></button>`
    ).join('');
    sw2.innerHTML = BAND_COLORS.map((c, idx) =>
      `<button type="button" data-b2="${idx}" class="swatch ${state.b2 === idx ? 'active' : ''}" style="background:${c.hex}" title="${c.name} (${c.val})" aria-label="Band 2 ${c.name}"></button>`
    ).join('');
    sw3.innerHTML = MULT_COLORS.map((c, idx) =>
      `<button type="button" data-b3="${idx}" class="swatch ${state.b3 === idx ? 'active' : ''}" style="background:${c.hex}" title="${c.name} (×${c.mult})" aria-label="Multiplier ${c.name}"></button>`
    ).join('');
    sw4.innerHTML = TOL_COLORS.map((c, idx) =>
      `<button type="button" data-tol="${idx}" class="swatch ${state.tolIdx === idx ? 'active' : ''}" style="background:${c.hex}" title="${c.name} (${c.tol})" aria-label="Tolerance ${c.name}"></button>`
    ).join('');

    root.querySelectorAll('[data-watt]').forEach(btn => {
      btn.classList.toggle('active', Number(btn.getAttribute('data-watt')) === state.wattRating);
    });

    const bandOhms = (state.b1 * 10 + state.b2) * MULT_COLORS[state.b3].mult;
    svgWrap.innerHTML = resistorSvg(
      BAND_COLORS[state.b1].hex, BAND_COLORS[state.b2].hex,
      MULT_COLORS[state.b3].hex, TOL_COLORS[state.tolIdx].hex
    );
    readout.textContent = `${formatOhms(bandOhms)} ${TOL_COLORS[state.tolIdx].tol}`;
    bandNames.textContent = [
      BAND_COLORS[state.b1].name,
      BAND_COLORS[state.b2].name.toLowerCase(),
      MULT_COLORS[state.b3].name.toLowerCase(),
      TOL_COLORS[state.tolIdx].name.toLowerCase()
    ].join(', ');

    const V = Math.max(0, Number(state.voltage) || 0);
    const R = Math.max(0.1, Number(state.resistance) || 0.1);
    const I = V / R;
    const P = V * I;

    vSlider.value = Math.min(24, V);
    vNum.value = V;
    rSlider.value = Math.min(10000, R);
    rNum.value = R;

    curOut.textContent = formatCurrent(I);
    powOut.textContent = formatPower(P);

    const limit = state.wattRating;
    badge.className = 'safety-badge';
    if (P <= limit * 0.75) {
      badge.classList.add('safety-safe');
      badge.textContent = `Safe for a ${limit} W resistor (${((P / limit) * 100).toFixed(0)}% of rated power)`;
    } else if (P <= limit) {
      badge.classList.add('safety-caut');
      badge.textContent = `Near limit for a ${limit} W resistor (${((P / limit) * 100).toFixed(0)}%; consider stepping up)`;
    } else {
      badge.classList.add('safety-danger');
      badge.textContent = `Overload: ${P.toFixed(3)} W exceeds a ${limit} W resistor rating`;
    }

    ctx.setExplain(lastMsg);
    ctx.saveState(state);
  }

  root.addEventListener('click', (e) => {
    const b1 = e.target.closest('[data-b1]');
    if (b1) {
      state.b1 = Number(b1.getAttribute('data-b1'));
      state.resistance = (state.b1 * 10 + state.b2) * MULT_COLORS[state.b3].mult;
      lastMsg = `Band 1 set to ${BAND_COLORS[state.b1].name}. Resistance is now ${formatOhms(state.resistance)}.`;
      render(); return;
    }
    const b2 = e.target.closest('[data-b2]');
    if (b2) {
      state.b2 = Number(b2.getAttribute('data-b2'));
      state.resistance = (state.b1 * 10 + state.b2) * MULT_COLORS[state.b3].mult;
      lastMsg = `Band 2 set to ${BAND_COLORS[state.b2].name}. Resistance is now ${formatOhms(state.resistance)}.`;
      render(); return;
    }
    const b3 = e.target.closest('[data-b3]');
    if (b3) {
      state.b3 = Number(b3.getAttribute('data-b3'));
      state.resistance = (state.b1 * 10 + state.b2) * MULT_COLORS[state.b3].mult;
      lastMsg = `Multiplier set to ${MULT_COLORS[state.b3].name} (×${MULT_COLORS[state.b3].mult}). Resistance is now ${formatOhms(state.resistance)}.`;
      render(); return;
    }
    const tol = e.target.closest('[data-tol]');
    if (tol) {
      state.tolIdx = Number(tol.getAttribute('data-tol'));
      lastMsg = `Tolerance band set to ${TOL_COLORS[state.tolIdx].name} (${TOL_COLORS[state.tolIdx].tol}).`;
      render(); return;
    }
    const wBtn = e.target.closest('[data-watt]');
    if (wBtn) {
      state.wattRating = Number(wBtn.getAttribute('data-watt'));
      lastMsg = `Switched package safety threshold to ${state.wattRating} W.`;
      render(); return;
    }
    const hp = e.target.closest('[data-hw-preset]');
    if (hp) {
      const p = hp.getAttribute('data-hw-preset');
      if (p === 'led') {
        state.voltage = 5; state.resistance = 220; state.wattRating = 0.25;
        Object.assign(state, ohmsToBands(220)); state.tolIdx = 0;
        lastMsg = '220 Ω on 5 V limits LED current to 22.7 mA at 0.114 W. Safe for a ¼ W resistor.';
      } else if (p === 'pullup') {
        state.voltage = 5; state.resistance = 10000; state.wattRating = 0.25;
        Object.assign(state, ohmsToBands(10000)); state.tolIdx = 0;
        lastMsg = '10 kΩ pull-up on a 5 V microcontroller pin draws only 0.50 mA (0.0025 W).';
      } else if (p === 'overload') {
        state.voltage = 12; state.resistance = 100; state.wattRating = 0.25;
        Object.assign(state, ohmsToBands(100)); state.tolIdx = 0;
        lastMsg = '12 V across 100 Ω pushes 120 mA and 1.44 W. A ¼ W resistor will overheat and burn out.';
      } else if (p === 'reset') {
        state.voltage = 5; state.resistance = 1000; state.wattRating = 0.25;
        Object.assign(state, ohmsToBands(1000)); state.tolIdx = 0;
        lastMsg = 'Reset to 5 V across 1 kΩ: 5.00 mA and 0.025 W.';
      }
      render();
    }
  });

  const applyTyped = () => {
    const val = parseResistanceText(typeIn.value);
    if (!val) {
      lastMsg = 'Could not parse that resistance. Try values like 220, 4.7k, 10k, or 1M.';
      ctx.setExplain(lastMsg);
      return;
    }
    state.resistance = val;
    Object.assign(state, ohmsToBands(val));
    lastMsg = `Parsed ${formatOhms(val)} and updated the 4-band colour code.`;
    render();
  };
  applyBtn.addEventListener('click', applyTyped);
  typeIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') applyTyped(); });

  const syncV = (val) => {
    state.voltage = Math.max(0, Number(val) || 0);
    lastMsg = `Voltage set to ${state.voltage} V across ${formatOhms(state.resistance)}.`;
    render();
  };
  const syncR = (val) => {
    state.resistance = Math.max(1, Number(val) || 1);
    Object.assign(state, ohmsToBands(state.resistance));
    lastMsg = `Resistance set to ${formatOhms(state.resistance)} at ${state.voltage} V.`;
    render();
  };
  vSlider.addEventListener('input', () => syncV(vSlider.value));
  vNum.addEventListener('change', () => syncV(vNum.value));
  rSlider.addEventListener('input', () => syncR(rSlider.value));
  rNum.addEventListener('change', () => syncR(rNum.value));

  render();
}

  global.VEDA = global.VEDA || {};
  global.VEDA.benches = global.VEDA.benches || {};
  global.VEDA.benches['resistor-ohm'] = mount;
})(window);
