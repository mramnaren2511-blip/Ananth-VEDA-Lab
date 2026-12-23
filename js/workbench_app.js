// V.E.D.A. Lab: Workbench page controller (workbench.html)
(function (global) {
  'use strict';

  const CANONICAL_BASE = 'https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/workbench.html';

  const LEGACY_HASH_MAP = {
    '#logic': 'logic-gates',
    '#bitwise': 'bitwise-register',
    '#hardware': 'resistor-ohm'
  };

  function setMeta(selector, attr, val) {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, val);
  }

  function updateBenchSeo(bench) {
    const pageTitle = `${bench.title} | V.E.D.A. Lab`;
    const canonicalUrl = `${CANONICAL_BASE}?bench=${encodeURIComponent(bench.id)}`;
    document.title = pageTitle;
    setMeta('meta[name="description"]', 'content', bench.desc);
    setMeta('meta[property="og:title"]', 'content', pageTitle);
    setMeta('meta[property="og:description"]', 'content', bench.desc);
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    setMeta('meta[name="twitter:title"]', 'content', pageTitle);
    setMeta('meta[name="twitter:description"]', 'content', bench.desc);
    const canon = document.getElementById('canonicalLink') || document.querySelector('link[rel="canonical"]');
    if (canon) canon.setAttribute('href', canonicalUrl);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const { BENCH_REGISTRY, getBenchById } = global.VEDA.registry;
    const { loadBenchNotes, saveBenchNotes, loadBenchState, saveBenchState } = global.VEDA.backup;

    const switcher = document.getElementById('wbSwitcher');
    const titleEl = document.getElementById('wbTitle');
    const descEl = document.getElementById('wbDesc');
    const badgeEl = document.getElementById('wbBranchBadge');
    const numEl = document.getElementById('wbBenchNum');
    const mountEl = document.getElementById('benchMount');
    const explainEl = document.getElementById('wbExplainText');
    const notesToggle = document.getElementById('labNotesToggle');
    const notesBody = document.getElementById('labNotesBody');
    const notesChev = document.getElementById('notesChevron');
    const notesName = document.getElementById('notesLabName');
    const notesArea = document.getElementById('labNotesArea');
    const downloadNotesBtn = document.getElementById('downloadNotesBtn');

    if (!switcher || !mountEl) return;

    switcher.innerHTML = BENCH_REGISTRY.map(b =>
      `<option value="${b.id}">Lab ${b.num}: ${b.title} (${b.branch})</option>`
    ).join('');

    function resolveBenchId() {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('bench');
      if (q && getBenchById(q)) return q;
      const hashId = LEGACY_HASH_MAP[window.location.hash];
      if (hashId) return hashId;
      return BENCH_REGISTRY[0].id;
    }

    let currentBenchId = resolveBenchId();

    function loadBench(benchId) {
      const bench = getBenchById(benchId) || BENCH_REGISTRY[0];
      currentBenchId = bench.id;
      switcher.value = bench.id;
      updateBenchSeo(bench);
      titleEl.textContent = bench.title;
      descEl.textContent = bench.desc;
      badgeEl.textContent = bench.branch;
      badgeEl.setAttribute('data-branch', bench.branch);
      numEl.textContent = `Lab ${bench.num}`;
      notesName.textContent = `Lab ${bench.num}: ${bench.shortTitle}`;
      notesArea.value = loadBenchNotes(bench.id);

      try {
        const url = new URL(window.location.href);
        url.searchParams.set('bench', bench.id);
        history.replaceState(null, '', url.toString());
      } catch {}

      // Clone mount node to drop any previous bench's event listeners cleanly
      const prevMount = document.getElementById('benchMount');
      const freshMount = prevMount.cloneNode(false);
      prevMount.parentNode.replaceChild(freshMount, prevMount);
      const activeMount = document.getElementById('benchMount');

      const benches = (global.VEDA && global.VEDA.benches) || {};
      const mountFn = benches[bench.id];
      if (typeof mountFn === 'function') {
        mountFn(activeMount, {
          setExplain: (txt) => { explainEl.textContent = txt; },
          loadState: (defaults) => loadBenchState(bench.id, defaults),
          saveState: (st) => saveBenchState(bench.id, st)
        });
      } else {
        activeMount.innerHTML = `<div class="status-msg err">Could not load lab "${bench.id}".</div>`;
      }
    }

    global.VEDA.shell.initShell(() => loadBench(currentBenchId));

    switcher.addEventListener('change', () => loadBench(switcher.value));

    notesToggle.addEventListener('click', () => {
      const open = notesBody.classList.toggle('hidden') === false;
      notesToggle.setAttribute('aria-expanded', String(open));
      notesChev.textContent = open ? 'Hide notes' : 'Open notes';
    });

    notesArea.addEventListener('input', () => {
      saveBenchNotes(currentBenchId, notesArea.value);
    });

    downloadNotesBtn.addEventListener('click', () => {
      const bench = getBenchById(currentBenchId);
      const header = `V.E.D.A. Lab Notes (Lab ${bench.num}: ${bench.title})\nExported: ${new Date().toLocaleString()}\n\n`;
      const blob = new Blob([header + (notesArea.value || '')], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `veda-notes-${bench.id}.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    loadBench(currentBenchId);
  });
})(window);
