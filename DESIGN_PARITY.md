# V.E.D.A. Lab v1 — Design Parity Specification

Extracted directly from the live **Ananth B.Tech Hub Normal Edition** (`https://mramnaren2511-blip.github.io/Ananth-BTech-Roadmap/` and `labs.html`, verified HTTP/2 200) and its local source stylesheets (`styles.css`, `labs.css`, `labs.js`).

## 1. Typography & Font Assets
| Role | Exact Value |
| :--- | :--- |
| Sans stack (`--sans`) | `'Archivo', 'Segoe UI', Arial, sans-serif` |
| Monospace stack (`--mono`) | `'Commit Mono', ui-monospace, Consolas, monospace` |
| Bundled font files | `fonts/archivo.woff2` (variable 100–900, stretch 62%–125%), `fonts/archivo-ext.woff2`, `fonts/commit-mono.woff2` (400) |
| Licenses | `fonts/LICENSE-archivo.txt`, `fonts/LICENSE-commit-mono.txt` |
| Body font | `400 16.5px/1.55 var(--sans)` |
| Headings (`h1`–`h4`) | `font-weight: 720; font-stretch: 114%; letter-spacing: -0.022em; line-height: 1.08;` |
| `h1` scale | `clamp(2rem, 3.6vw, 3.1rem)` |
| `h2` scale | `clamp(1.45rem, 2.3vw, 2rem)` |
| `h3` scale | `clamp(1.05rem, 1.3vw, 1.2rem)` |
| Instrument labels (`.wb-label`) | `0.86rem`, weight `640`, `color: var(--soft)` (and `#a9bfdf` inside dark scope) |
| Readouts & equations | `var(--mono)`, tabular numerals (`font-variant-numeric: tabular-nums`) |

## 2. Color Tokens (Light & Dark Modes)
| Token | Light (`:root`) | Dark (`html.dark`) | Usage |
| :--- | :--- | :--- | :--- |
| `--bg` | `#f3f6f9` | `#08122a` | Page canvas background |
| `--surface` | `#ffffff` | `#0f1d3a` | Cards, bench controls, inputs, modals |
| `--sunk` | `#e8eef3` | `#0b1730` | Sunk badges, notes drawer header, subtle wells |
| `--ink` | `#0d2148` | `#e9eff8` | Primary headings & body text |
| `--soft` | `#2f4361` | `#c5d2e4` | Secondary body copy & labels |
| `--muted` | `#536479` | `#9aabc2` | Hints, metadata, muted captions |
| `--rule` | `#d4dde6` | `#23365b` | Standard 1px borders & dividers |
| `--rule-strong` | `#a9b8c6` | `#3b5683` | Outline buttons, active inputs, strong dividers |
| `--navy` | `#123062` | `#1d4a95` | Primary CTA fills, active tabs, footer background |
| `--blue` | `#1788ff` | `#1788ff` | Focus rings, active highlights, primary accent |
| `--link` | `#0a5fc4` | `#6fb6ff` | Text links & inline interactive anchors |
| `--mark` | `#ffd24a` | `#ffd24a` | Active bit highlight, changed-bit ring, accent mark |
| `--mark-ink` | `#3b2a00` | `#3b2a00` | Text on `--mark` surfaces |
| `--ok` | `#0b7a55` | `#4fd1a1` | High logic state (1), safe power rating, pass |
| `--warn` | `#a65400` | `#ffb35c` | Caution power rating (`<= 0.5 W`), warning |
| `--bad` | `#c23a0b` | `#ff8a5c` | Overload power (`> 0.5 W`), error/limit |
| `--on-navy` | `#ffffff` | `#ffffff` | Text on `--navy` buttons/bars |
| `--code` | `#0b1a36` | `#050c1d` | Instrument scope container (always dark in both themes) |
| `--code-ink` | `#d5e2f3` | `#d5e2f3` | Scope text |
| Scope screen | `#0a1630` (`border: #1c315a`) | `#0a1630` (`border: #1c315a`) | Oscilloscope / circuit / canvas stage |
| Track accents | `--t1 #123062`, `--t2 #1788ff`, `--t3 #7d919f`, `--t4 #2a9d8f`, `--t5 #c23a0b`, `--t6 #6d5dfc` | `--t1 #4d7fd6`, `--t3 #9fb3c1` (others shared) | Branch badges & multi-curve chart series |

## 3. Layout, Radii, Buttons & Motion
- **Container:** `max-width: 1360px` (`1440px` for sticky topbar), gutter `--gut: clamp(18px, 4.2vw, 64px)`.
- **Sticky Topbar:** `min-height: 68px; position: sticky; top: 0; z-index: 40; backdrop-filter: saturate(1.4) blur(12px);` with brand link, primary nav links, Search `/` button, Light/Dark toggle, Backup/Restore button, and return link `← Ananth B.Tech Hub`.
- **Border Radii:** Base `--r: 6px` (buttons, inputs, small controls), `10px` (directory cards, scope screen, notes drawer), `12px` (workbench control/scope panels).
- **Buttons:**
  - `.btn-primary`: `background: var(--navy); color: #fff; border: 2px solid var(--navy); min-height: 48px; border-radius: 6px;`
  - `.btn-outline`: `background: var(--surface); color: var(--ink); border: 1.5px solid var(--rule-strong); border-radius: 6px;`
  - `.btn-sm`: `min-height: 40px; font-size: 0.9rem; padding: 8px 14px;`
  - `.icon-btn`: `min-height: 40px; border: 1px solid var(--rule); border-radius: 6px;`
- **Motion:** `--ease: cubic-bezier(.2, .8, .2, 1)`, subtle `0.15s–0.2s` color/border transitions only. Zero bouncy animations, zero neon glows, zero backdrop grid wallpapers.

## 4. Migrated Basic Labs Fidelity (`labs.html` / `labs.js`)
- **Theme Storage Key:** `ananth_btech_theme_v4` (exact parity with Hub; ignores/clears any legacy non-light/dark values).
- **Legacy Notes Key:** `ananth_lab_notes_v2` (`{ logic, bitwise, hardware }`) — automatically detected and migrated into V.E.D.A.'s per-bench notes store (`veda_lab_notes_v1`) without overwriting existing V.E.D.A. notes, and supported in JSON backup/restore.
- **Lab 1 (Logic Gates):** 7 gates (`AND`, `OR`, `XOR`, `NAND`, `NOR`, `XNOR`, `NOT`), switches A/B (B disabled on `NOT`), live SVG gate schematic with High (`5 V`) / Low (`0 V`) wire colors, highlighted truth-table row, and exact presets (`and`, `xor`, `nand`, `not`, `reset`).
- **Lab 2 (8-Bit Register):** Register A interactive 8-bit cells (`b7`..`b0` with weights `128`..`1`), yellow changed-bit outline, operations (`<< 1`, `>> 1`, `~`, `Clear to 0`, `Set all to 1`), toggleable Mask B (`A & B`, `A | B`, `A ^ B`), 4-way readout (Binary, Hex, Unsigned 0–255, Signed Two's Complement), and exact presets (`mask` `0xAC & 0x0F`, `overflow` `255`, `pow2` `64`, `reset`).
- **Lab 3 (Resistor & Ohm's Law):** Two-way resistance parser (`220`, `1k`, `4.7k`, `10k`, `1M`), 4-band color swatches (Band 1: 1–9, Band 2: 0–9, Multiplier: `x1`..`x1M`, Tolerance: Gold ±5%, Silver ±10%, Brown ±1%, Red ±2%), live resistor SVG, Voltage (`0–24 V` slider, `0–240 V` input) & Resistance (`10 Ω–10 kΩ` slider, `1 Ω–10 MΩ` input), selectable watt rating thresholds (`¼ W`, `½ W`, `1 W`, `2 W` — defaulting to the Hub's `¼ W` / `½ W` safety tiers), and exact presets (`led` 5 V / 220 Ω, `pullup` 5 V / 10 kΩ, `overload` 12 V / 100 Ω, `reset` 5 V / 1 kΩ).
