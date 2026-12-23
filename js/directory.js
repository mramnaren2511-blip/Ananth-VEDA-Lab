// V.E.D.A. Lab: Directory page controller (index.html)
(function (global) {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const { BENCH_REGISTRY, BRANCH_LABELS, LEVEL_META, V2_ROADMAP_STUBS } = global.VEDA.registry;
    global.VEDA.shell.initShell();

    const branchRow = document.getElementById('branchFilterRow');
    const filterIn = document.getElementById('dirFilterInput');
    const dirRoot = document.getElementById('directoryRoot');
    if (!branchRow || !filterIn || !dirRoot) return;

    let activeBranch = 'ALL';

    function renderFilters() {
      branchRow.innerHTML = Object.entries(BRANCH_LABELS).map(([code, label]) => `
        <button type="button" data-branch-btn="${code}" class="btn-outline btn-sm ${activeBranch === code ? 'active' : ''}">${label}</button>
      `).join('');
    }

    function renderDirectory() {
      const q = (filterIn.value || '').trim().toLowerCase();
      const filtered = BENCH_REGISTRY.filter(b => {
        if (activeBranch !== 'ALL' && b.branch !== activeBranch) return false;
        if (!q) return true;
        return `${b.num} ${b.title} ${b.branch} ${b.desc} ${b.tags.join(' ')}`.toLowerCase().includes(q);
      });

      const levels = [1, 2, 3];
      let html = '';

      for (const lvl of levels) {
        const items = filtered.filter(b => b.level === lvl);
        if (!items.length) continue;
        html += `
          <div class="level-block">
            <div class="level-head">
              <h2>${LEVEL_META[lvl].title}</h2>
              <span class="level-meta">${items.length} lab${items.length === 1 ? '' : 's'}</span>
            </div>
            <div class="bench-grid">
              ${items.map(b => `
                <a class="bench-card" href="./workbench.html?bench=${encodeURIComponent(b.id)}">
                  <div class="bench-card-top">
                    <span class="branch-tag" data-branch="${b.branch}">${b.branch}</span>
                    <span class="bench-num">Lab ${b.num}</span>
                  </div>
                  <h3>${b.title}</h3>
                  <p>${b.desc}</p>
                  <div class="bench-card-foot">
                    <span>Open lab</span>
                    <span aria-hidden="true">→</span>
                  </div>
                </a>
              `).join('')}
            </div>
          </div>
        `;
      }

      if (!html) {
        html = `<p class="hint">No labs match "${q}". Clear the filter or switch to All branches.</p>`;
      } else if (!q && activeBranch === 'ALL') {
        html += `
          <div class="level-block">
            <div class="level-head">
              <h2>${LEVEL_META[4].title}</h2>
              <span class="level-meta">${V2_ROADMAP_STUBS.length} planned</span>
            </div>
            <div class="bench-grid">
              ${V2_ROADMAP_STUBS.map(s => `
                <div class="bench-card is-stub" aria-disabled="true">
                  <div class="bench-card-top">
                    <span class="branch-tag" data-branch="${s.branch}">${s.branch}</span>
                    <span class="bench-num">Lab ${s.num}</span>
                  </div>
                  <h3>${s.title}</h3>
                  <p>${s.desc}</p>
                  <div class="bench-card-foot"><span>Planned for v2</span></div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }

      dirRoot.innerHTML = html;
    }

    branchRow.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-branch-btn]');
      if (!btn) return;
      activeBranch = btn.getAttribute('data-branch-btn');
      renderFilters();
      renderDirectory();
    });
    filterIn.addEventListener('input', renderDirectory);

    renderFilters();
    renderDirectory();
  });
})(window);
