# V.E.D.A. Lab — Motion Parity & Engineering Fact-Check

## 1. Motion & Interaction Parity (Ananth B.Tech Hub Normal Edition)

Extracted directly from the live **Ananth B.Tech Hub** (`styles.css` and `labs.css`) and ported into `css/tokens.css`, `css/base.css`, and `css/workbench.css`:

| Interaction / Element | Live Hub Rule | V.E.D.A. Lab Implementation |
| --- | --- | --- |
| Master easing curve | `--ease: cubic-bezier(.2, .8, .2, 1)` | `--ease: cubic-bezier(.2, .8, .2, 1)` in `css/tokens.css` |
| Smooth scroll | `@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }` | Identical in `css/base.css` |
| Reduced motion override | `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }` | Identical in `css/base.css` |
| Theme transition | `body { transition: background-color .3s, color .3s; }` | Identical in `css/base.css` |
| Focus ring | `:focus-visible { outline: 3px solid var(--blue); outline-offset: 3px; border-radius: 2px; }` | Identical in `css/base.css` |
| Primary / outline buttons | `transition: background-color .18s, border-color .18s, color .18s, transform .1s;` + `:active { transform: translateY(1px); }` | Identical in `css/base.css` |
| Icon buttons, tactile switches, 8-bit register cells | Subtle `:active { transform: translateY(1px); }` press feedback | Ported to `.icon-btn`, `.tactile-switch`, `.bit-cell` |
| Directory cards (`.bp-card` -> `.bench-card`) | `transition: transform .25s var(--ease), border-color .2s, box-shadow .25s;`, `:hover { transform: translateY(-2px); border-color: var(--rule-strong); box-shadow: 0 14px 30px -18px rgba(13, 33, 72, .35); }` | Identical in `css/base.css` |
| Quick Jump / Backup modals (`.qj-modal` -> `.modal-card`) | `animation: pop .25s var(--ease);` (`from { opacity: 0; transform: translateY(10px) scale(.98); }`) | Identical in `css/base.css` |
| Active bench entrance (`.lab-panel` -> `.bench`) | `animation: panel-in .35s var(--ease);` (`from { opacity: 0; transform: translateY(8px); }`) | Identical in `css/workbench.css` |
| Resistor color swatches | `transition: transform .15s var(--ease);` + `:hover { transform: translateY(-2px); }` | Identical in `css/workbench.css` |
| Overload warning badge | `.safety-danger { animation: warn .6s var(--ease); }` (`30% { translateX(-4px) } 60% { translateX(4px) }`) | Identical in `css/workbench.css` |
| Live-drawn `<canvas>` scopes | Zero CSS transitions on `<canvas>` to keep 60 fps redraws crisp | Verified across all canvas scopes |

---

## 2. Live Web Engineering & Scientific Fact-Check (All 10 Benches)

Every formula, physical constant, sign convention, and material parameter across all 10 benches was verified against authoritative standards and locked in `tests/verify_math.mjs` (17/17 passing).

| # | Bench | Verified Equations & Standards | Source / Standard | Fixes Applied in Launch Release |
| --- | --- | --- | --- | --- |
| 01 | Logic Gates & Truth Tables | Standard Boolean algebra for `AND`, `OR`, `XOR`, `NAND`, `NOR`, `XNOR`, `NOT` (single-input `A`). | IEEE Std 91 / Digital Logic | Verified accurate; no formula errors. |
| 02 | 8-Bit Register & Bitwise Ops | 8-bit unsigned `0..255`, two's-complement signed `-128..+127` (`v >= 128 ? v - 256 : v`), logical shifts `<< 1`, `>> 1`, bitwise `&`, `|`, `^`, `~`. | Two's-complement binary arithmetic | Verified accurate; no formula errors. |
| 03 | Resistor Color Code & Ohm's Law | IEC 60062 4-band encoding: digits `0..9`, multipliers `×1`..`×1M` plus **Gold (`×0.1`)** and **Silver (`×0.01`)**; tolerances Brown `±1%`, Red `±2%`, Gold `±5%`, Silver `±10%`; Ohm's law $I = V/R$, $P = V^2/R$. | IEC 60062 (`calculator.net`, `standardclarity.com`, `aestechno.com`) | **Fixed:** Added Gold (`×0.1`) and Silver (`×0.01`) multipliers in `MULT_COLORS`, `ohmsToBands()`, and `formatOhms()` so sub-10 Ω resistors (e.g., `4.7 Ω` = Yellow-Violet-Gold, `0.22 Ω` = Red-Red-Silver) encode and display accurately. |
| 04 | Karnaugh Map (K-Map) Minimizer | Gray-code cell ordering (`00, 01, 11, 10`), Quine-McCluskey prime implicants + Petrick exact minimum SOP cover with don't-care (`X`) handling. | Quine-McCluskey / Petrick's Method | Verified accurate on 2, 3, and 4-variable cases including BCD $\ge 5$ with don't-cares (`A + BC + BD`). |
| 05 | RC & RLC Bode + Step Response | RC cutoff $f_c = \frac{1}{2\pi RC}$, $\tau = RC$; series RLC $f_0 = \frac{1}{2\pi\sqrt{LC}}$, $\zeta = \frac{R}{2}\sqrt{\frac{C}{L}}$, $Q = \frac{1}{2\zeta}$; magnitude in dB $= 20\log_{10}|H(j\omega)|$. | Standard Linear Circuit Theory | Verified accurate across underdamped, critically damped, and overdamped regimes. |
| 06 | DC Mesh & AC Impedance Solver | 2-loop DC mesh via Gaussian elimination with partial pivoting ($I_1, I_2$, shared branch $I_3 = I_1 - I_2$, nodal $V_a = I_3 R_3$); AC series RLC $X_L = 2\pi f L$, $X_C = \frac{1}{2\pi f C}$, $Z = \sqrt{R^2 + (X_L - X_C)^2}$, $\phi = \text{atan2}(X_L - X_C, R)$, $\text{pf} = \cos\phi$. | Kirchhoff's Laws & Phasor Analysis | Verified accurate; resonance check $X_L = X_C \implies Z = R, \text{pf} = 1$ locked in tests. |
| 07 | C/C++ Struct Padding & Alignment | Natural alignment for 64-bit LP64 (`char`=1, `short`=2, `int/float`=4, `double/long/void*`=8) and 32-bit ILP32 (`long/void*`=4, `double`=8), tail padding to `maxAlign`, `__attribute__((packed))` = 1-byte alignment, descending alignment sort optimizer. | System V AMD64 ABI / C99-C11 Alignment Rules | Verified accurate (`{char, double, int, char}` -> 24 B unoptimized, 16 B sorted, 14 B packed). |
| 08 | Beam Bending: SFD, BMD & Deflection | Rectangular $I = \frac{bh^3}{12}$, $\sigma_{\max} = \frac{|M_{\max}|(h/2)}{I}$, $\text{FoS} = \frac{\sigma_y}{\sigma_{\max}}$; SS center point load ($M = PL/4, \delta = PL^3/(48EI)$), SS UDL ($M = wL^2/8, \delta = 5wL^4/(384EI)$), Cantilever tip point load ($M = -PL, \delta = PL^3/(3EI)$), Cantilever UDL ($M = -wL^2/2, \delta = wL^4/(8EI)$). | Euler-Bernoulli Beam Theory; MIL-HDBK-5J / ASM Handbook Vol. 2 (`arcuscnc.com`, `azom.com`) | **Enhanced:** Added 4 web-verified material presets: Mild Steel (`E = 200 GPa, σ_y = 250 MPa`), Al 6061-T6 (`68.9 GPa, 276 MPa`), Ti-6Al-4V (`114 GPa, 885 MPa`), and Timber (`11 GPa, 30 MPa`). |
| 09 | Rocket Δv & ISA Aerodynamics | Tsiolkovsky $\Delta v = I_{sp} g_0 \ln(m_0 / m_f)$ with $g_0 = 9.80665\text{ m/s}^2$; ISO 2533 / US Std Atmosphere 1976 (`T0 = 288.15 K`, `P0 = 101325 Pa`, `L = -0.0065 K/m` to 11 km -> `T11 = 216.65 K, P11 = 22632.06 Pa`, isothermal `11–20 km` -> `P20 = 5474.889 Pa`, `+0.001 K/m` `20–32 km`); $a = \sqrt{\gamma R T}$, $q = \frac{1}{2}\rho V^2$, $C_D = C_{D0} + \frac{C_L^2}{\pi e AR}$. | ISO 2533 / US Standard Atmosphere 1976 (`atmospheris.org`, NOAA ST76-1562) | **Enhanced:** Added Earth LEO $\Delta v$ reference budget (`~9.3–9.4 km/s` including gravity and drag losses) in rocket mode readout notes; verified 11 km and 20 km ISA points in unit tests. |
| 10 | Custom Formula & Parameter Sweep | Recursive-descent parser (zero `eval()`, zero `new Function`), right-associative `^` (`2^3^2 = 512`), unary minus precedence (`2^-3 = 0.125`), safe domain handling (`sqrt(-1)` -> `NaN` skipped cleanly), trapezoidal numerical integration, RFC-4180 CSV export. | Numerical Analysis / Standard Operator Precedence | Verified accurate; added right-associative exponentiation and domain-error tests in `tests/verify_math.mjs`. |
