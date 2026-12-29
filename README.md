# V.E.D.A. Lab v1 (`Ananth-VEDA-Lab`)

**Virtual Engineering Design & Analysis** — a 100% free, zero-login, offline-first browser engineering workbench built with exact design parity to **Ananth B.Tech Hub (Normal Edition)**.

## Live Links & Ecosystem
- **V.E.D.A. Lab:** https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/
- **Ananth B.Tech Hub:** https://mramnaren2511-blip.github.io/Ananth-BTech-Roadmap/
- **Bench:** https://bench-aoi.pages.dev/

## Included Benches (10 Interactive Instruments)
- **Level 1 — Foundations (Migrated from Hub Basic Labs):**
  1. `logic-gates` — Logic Gates & Truth Tables (7 gates, SVG schematic, live truth table)
  2. `bitwise-register` — 8-Bit Register & Bitwise Ops (shifts, masks, signed two's complement)
  3. `resistor-ohm` — Resistor Colour Code & Ohm's Law (two-way parser, wattage safety ratings)
- **Level 2 — Core Engineering Benches:**
  4. `kmap-solver` — Karnaugh Map Minimizer (2/3/4 vars, don't-cares, exact Quine-McCluskey SOP)
  5. `rc-rlc-bode` — RC & RLC Bode Magnitude + Step Response (cutoff, resonance, ζ, Q-factor)
  6. `circuit-network` — 2-Loop DC Mesh/Nodal Solver & AC Series RLC Impedance Phasor
  7. `memory-struct` — C/C++ Struct Padding & Alignment Visualizer (32/64-bit, packed, 1-click optimize)
  8. `beam-bending` — Euler-Bernoulli Beam SFD, BMD, Deflection & Bending Stress FoS
  9. `rocket-aero` — Tsiolkovsky Rocket Equation (Δv, TWR, burn time) & ISA Wing Aerodynamics
- **Level 3 — Open Analysis:**
  10. `custom-sandbox` — Custom Formula `f(x; a, b, c)` & Parameter Sweep (safe recursive-descent parser, zero `eval()`, CSV export)

## Deploy to GitHub Pages (Zero Build Step)
1. Push this directory to `https://github.com/mramnaren2511-blip/Ananth-VEDA-Lab`.
2. In **Settings → Pages**, deploy from `main` branch (`/ (root)`).
3. Your live workbench will serve at `https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/`.

## Adding a New Bench (Bench 11+)
1. Create `js/benches/<bench-id>.js` exporting `export function mount(root, ctx) { ... }`.
2. Register its metadata entry in `js/registry.js`. Both `index.html`, `workbench.html`, and Quick Jump (`/`) pick it up automatically.

## Running Analytical Unit Tests
```bash
node tests/verify_math.mjs
```
