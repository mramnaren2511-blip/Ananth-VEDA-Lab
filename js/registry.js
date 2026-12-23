// V.E.D.A. Lab: Central bench registry
(function (global) {
  'use strict';

  const HUB_URL = 'https://mramnaren2511-blip.github.io/Ananth-BTech-Roadmap/';

  const BRANCH_LABELS = {
    ALL: 'All branches',
    ECE: 'ECE',
    EEE: 'EEE',
    CSE: 'CSE',
    ME: 'Mechanical',
    AERO: 'Aerospace'
  };

  const LEVEL_META = {
    1: {
      title: 'Foundations',
      subtitle: 'Logic gates, 8-bit registers, and resistor circuits.'
    },
    2: {
      title: 'Core engineering labs',
      subtitle: 'Interactive solvers for ECE, EEE, CSE, Mechanical, and Aerospace.'
    },
    3: {
      title: 'Open formula sandbox',
      subtitle: 'Plot custom equations and sweep parameters in the browser.'
    },
    4: {
      title: 'Coming in v2',
      subtitle: 'Next set of labs planned for this workbench.'
    }
  };

  const BENCH_REGISTRY = [
    {
      id: 'logic-gates',
      num: '01',
      level: 1,
      branch: 'ECE',
      legacyKey: 'logic',
      title: 'Logic gates and truth tables',
      shortTitle: 'Logic gates',
      desc: 'Test AND, OR, XOR, NAND, NOR, XNOR, and NOT gates with live wire states and a highlighted truth table.',
      tags: ['digital', 'gates', 'boolean', 'truth table', 'ece', 'cse']
    },
    {
      id: 'bitwise-register',
      num: '02',
      level: 1,
      branch: 'CSE',
      legacyKey: 'bitwise',
      title: '8-bit register and bitwise ops',
      shortTitle: '8-bit register',
      desc: 'Flip individual bits, run shifts and masks (A & B, A | B, A ^ B), and read binary, hex, unsigned, and signed values together.',
      tags: ['bits', 'binary', 'hex', 'twos complement', 'mask', 'register', 'cse']
    },
    {
      id: 'resistor-ohm',
      num: '03',
      level: 1,
      branch: 'EEE',
      legacyKey: 'hardware',
      title: 'Resistor colour code and Ohm’s law',
      shortTitle: 'Resistor and Ohm’s law',
      desc: 'Decode 4-band resistor colours both ways, compute current and power, and check wattage ratings from ¼ W to 2 W.',
      tags: ['resistor', 'ohm', 'power', 'current', 'led', 'wattage', 'eee', 'ece']
    },
    {
      id: 'kmap-solver',
      num: '04',
      level: 2,
      branch: 'ECE',
      title: 'Karnaugh map (K-map) minimizer',
      shortTitle: 'K-map solver',
      desc: 'Click 2, 3, or 4-variable K-map cells (0, 1, or don’t-care X) to find the minimal Sum-of-Products expression.',
      tags: ['kmap', 'karnaugh', 'boolean', 'minterms', 'quine', 'gate', 'ece', 'cse']
    },
    {
      id: 'rc-rlc-bode',
      num: '05',
      level: 2,
      branch: 'ECE',
      title: 'RC and RLC Bode + step response',
      shortTitle: 'RC / RLC Bode',
      desc: 'Plot log-frequency Bode magnitude and time-domain step response with cutoff frequency, damping ratio ζ, and Q-factor.',
      tags: ['rc', 'rlc', 'bode', 'filter', 'resonance', 'damping', 'signals', 'ece']
    },
    {
      id: 'circuit-network',
      num: '06',
      level: 2,
      branch: 'EEE',
      title: 'DC mesh and AC impedance solver',
      shortTitle: 'Circuit network',
      desc: 'Solve 2-loop DC networks for node voltage, branch currents, and power, or inspect AC series RLC impedance and power factor.',
      tags: ['mesh', 'nodal', 'kirchhoff', 'kvl', 'ac', 'phasor', 'power factor', 'eee']
    },
    {
      id: 'memory-struct',
      num: '07',
      level: 2,
      branch: 'CSE',
      title: 'C/C++ struct padding and alignment',
      shortTitle: 'Struct layout',
      desc: 'Inspect byte-by-byte struct alignment, internal and tail padding across 32-bit, 64-bit, and packed layouts, and sort fields to save bytes.',
      tags: ['c', 'cpp', 'struct', 'padding', 'alignment', 'memory', 'systems', 'cse']
    },
    {
      id: 'beam-bending',
      num: '08',
      level: 2,
      branch: 'ME',
      title: 'Beam bending: SFD, BMD and deflection',
      shortTitle: 'Beam bending',
      desc: 'Compute shear force, bending moment, deflection, outer-fiber stress, and safety factor for simply supported and cantilever beams.',
      tags: ['beam', 'sfd', 'bmd', 'deflection', 'stress', 'mechanics', 'me']
    },
    {
      id: 'rocket-aero',
      num: '09',
      level: 2,
      branch: 'AERO',
      title: 'Rocket Δv and ISA aerodynamics',
      shortTitle: 'Rocket and aero',
      desc: 'Calculate Tsiolkovsky Δv, mass ratio, liftoff TWR, and burn time, or check ISA air density, Mach number, lift, and drag.',
      tags: ['rocket', 'tsiolkovsky', 'delta v', 'isa', 'mach', 'lift', 'drag', 'aero']
    },
    {
      id: 'custom-sandbox',
      num: '10',
      level: 3,
      branch: 'ALL',
      title: 'Custom formula and parameter sweep',
      shortTitle: 'Formula sandbox',
      desc: 'Plot your own f(x; a, b, c) equations with live parameter sliders, numerical integration, and CSV export.',
      tags: ['formula', 'plotter', 'sweep', 'graph', 'math', 'sandbox', 'custom']
    }
  ];

  const V2_ROADMAP_STUBS = [
    {
      num: '11',
      branch: 'ME',
      title: 'Pipe flow and Darcy-Weisbach head loss',
      desc: 'Reynolds number, laminar and turbulent friction factor, and pressure drop calculator.'
    },
    {
      num: '12',
      branch: 'ECE',
      title: 'Op-amp and MOSFET small-signal lab',
      desc: 'Inverting and non-inverting gain, bandwidth limit, and common-source operating point.'
    },
    {
      num: '13',
      branch: 'EEE',
      title: 'PID control loop and stability margins',
      desc: 'Closed-loop step response, overshoot, settling time, and disturbance rejection.'
    }
  ];

  function getBenchById(id) {
    return BENCH_REGISTRY.find(b => b.id === id) || null;
  }

  global.VEDA = global.VEDA || {};
  global.VEDA.registry = {
    HUB_URL,
    BRANCH_LABELS,
    LEVEL_META,
    BENCH_REGISTRY,
    V2_ROADMAP_STUBS,
    getBenchById
  };
})(window);
