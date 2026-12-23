// V.E.D.A. Lab: Shared shell (theme sync, Quick Jump /, backup modal, 2D canvas plotter)
(function (global) {
  'use strict';

  function initTheme() {
    const { THEME_KEY } = global.VEDA.backup;
    const html = document.documentElement;
    const btn = document.getElementById('themeToggleBtn');
    const apply = (mode) => {
      const dark = mode === 'dark';
      html.classList.toggle('dark', dark);
      if (btn) btn.textContent = dark ? 'Light' : 'Dark';
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', dark ? '#08122a' : '#f3f6f9');
    };

    let saved = 'light';
    try {
      const raw = JSON.parse(localStorage.getItem(THEME_KEY));
      if (raw === 'dark' || raw === 'light') saved = raw;
      else if (raw) localStorage.setItem(THEME_KEY, JSON.stringify('light'));
    } catch {}
    apply(saved);

    if (btn) {
      btn.addEventListener('click', () => {
        const next = html.classList.contains('dark') ? 'light' : 'dark';
        try { localStorage.setItem(THEME_KEY, JSON.stringify(next)); } catch {}
        apply(next);
      });
    }
  }

  function initMobileNav() {
    const menuBtn = document.getElementById('menuBtn');
    const nav = document.getElementById('mainNav');
    if (!menuBtn || !nav) return;
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
  }

  function initQuickJump() {
    const { BENCH_REGISTRY, HUB_URL } = global.VEDA.registry;
    const openBtn = document.getElementById('quickJumpBtn');
    const modal = document.getElementById('quickJumpModal');
    const closeBtn = document.getElementById('qjCloseBtn');
    const input = document.getElementById('qjInput');
    const list = document.getElementById('qjList');
    if (!modal || !input || !list) return;

    const items = [
      ...BENCH_REGISTRY.map(b => ({
        title: `${b.num}. ${b.title}`,
        sub: `${b.branch} · ${b.desc}`,
        href: `./workbench.html?bench=${encodeURIComponent(b.id)}`,
        search: `${b.num} ${b.title} ${b.branch} ${b.tags.join(' ')} ${b.desc}`.toLowerCase()
      })),
      {
        title: 'All lab benches',
        sub: 'Browse all labs by branch',
        href: './index.html',
        search: 'home directory all benches index'
      },
      {
        title: '← Ananth B.Tech Hub',
        sub: 'Roadmap, Projects, Interview Prep, GATE 2027, Debug',
        href: HUB_URL,
        search: 'hub roadmap gate interview debug ananth btech'
      }
    ];

    const render = (q) => {
      const term = String(q || '').trim().toLowerCase();
      const matched = term ? items.filter(it => it.search.includes(term)) : items;
      list.innerHTML = matched.length
        ? matched.map((it, idx) => `
            <li class="qj-item">
              <a href="${it.href}" class="${idx === 0 ? 'is-selected' : ''}">
                <span>
                  <span class="qj-title">${it.title}</span>
                  <span class="qj-sub">${it.sub}</span>
                </span>
                <span class="kbd-hint">↵</span>
              </a>
            </li>
          `).join('')
        : '<li class="hint">No matching lab found.</li>';
    };

    const open = () => {
      modal.classList.remove('hidden');
      input.value = '';
      render('');
      setTimeout(() => input.focus(), 10);
    };
    const close = () => modal.classList.add('hidden');

    if (openBtn) openBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    input.addEventListener('input', () => render(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const first = list.querySelector('a');
        if (first) window.location.href = first.getAttribute('href');
      } else if (e.key === 'Escape') {
        close();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        close();
        return;
      }
      const tag = (e.target && e.target.tagName) || '';
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
        e.preventDefault();
        open();
      }
    });
  }

  function initBackupModal(onRestored) {
    const { exportBackupPayload, importBackupPayload } = global.VEDA.backup;
    const openBtn = document.getElementById('backupBtn');
    const modal = document.getElementById('backupModal');
    const closeBtn = document.getElementById('backupCloseBtn');
    const exportBtn = document.getElementById('exportBackupBtn');
    const importInput = document.getElementById('importBackupFile');
    const statusEl = document.getElementById('backupStatus');
    if (!modal) return;

    const setStatus = (msg, type = '') => {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.className = 'status-msg' + (type ? ` ${type}` : '');
      statusEl.classList.remove('hidden');
    };

    const open = () => {
      if (statusEl) statusEl.classList.add('hidden');
      modal.classList.remove('hidden');
    };
    const close = () => modal.classList.add('hidden');

    if (openBtn) openBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const payload = exportBackupPayload();
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `veda-lab-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        setStatus('Backup downloaded as JSON. Keep it anywhere to restore on another device.', 'ok');
      });
    }

    if (importInput) {
      importInput.addEventListener('change', async () => {
        const file = importInput.files && importInput.files[0];
        if (!file) return;
        const text = await file.text();
        const res = importBackupPayload(text);
        setStatus(res.message, res.ok ? 'ok' : 'err');
        importInput.value = '';
        if (res.ok && typeof onRestored === 'function') onRestored();
      });
    }
  }

  function initShell(onRestored) {
    global.VEDA.backup.migrateLegacyHubNotes();
    initTheme();
    initMobileNav();
    initQuickJump();
    initBackupModal(onRestored);
  }

  function formatTick(v) {
    const av = Math.abs(v);
    if (av === 0) return '0';
    if (av >= 1e6) return (v / 1e6).toFixed(1) + 'M';
    if (av >= 1e3) return (v / 1e3).toFixed(1) + 'k';
    if (av >= 10) return v.toFixed(0);
    if (av >= 1) return v.toFixed(1);
    if (av >= 0.01) return v.toFixed(2);
    return v.toExponential(1);
  }

  function drawPlot2D(canvas, opts) {
    if (!canvas) return;
    const {
      series = [], xLabel = 'x', yLabel = 'y', xLog = false,
      xMin, xMax, yMin, yMax, zeroLine = true, markers = []
    } = opts;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.clientWidth || 560;
    const cssH = Number(canvas.getAttribute('data-height')) || 240;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.height = `${cssH}px`;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssW, cssH);

    ctx.fillStyle = '#0a1630';
    ctx.fillRect(0, 0, cssW, cssH);

    const padL = 56, padR = 16, padT = 18, padB = 34;
    const plotW = Math.max(40, cssW - padL - padR);
    const plotH = Math.max(40, cssH - padT - padB);

    const allPts = series.flatMap(s => s.points).filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
    if (allPts.length === 0) {
      ctx.fillStyle = '#9ab2d6';
      ctx.font = '13px "Commit Mono", monospace';
      ctx.fillText('No finite data points in range.', padL + 10, padT + 30);
      return;
    }

    let minX = xMin !== undefined ? xMin : Math.min(...allPts.map(p => p.x));
    let maxX = xMax !== undefined ? xMax : Math.max(...allPts.map(p => p.x));
    let minY = yMin !== undefined ? yMin : Math.min(...allPts.map(p => p.y));
    let maxY = yMax !== undefined ? yMax : Math.max(...allPts.map(p => p.y));

    if (Math.abs(maxX - minX) < 1e-12) { minX -= 1; maxX += 1; }
    if (Math.abs(maxY - minY) < 1e-12) { minY -= 1; maxY += 1; }
    else if (yMin === undefined && yMax === undefined) {
      const span = maxY - minY;
      minY -= span * 0.08;
      maxY += span * 0.08;
    }

    const mapX = (x) => {
      if (xLog) {
        const lx = Math.log10(Math.max(1e-12, x));
        const lmin = Math.log10(Math.max(1e-12, minX));
        const lmax = Math.log10(Math.max(1e-12, maxX));
        return padL + ((lx - lmin) / Math.max(1e-12, lmax - lmin)) * plotW;
      }
      return padL + ((x - minX) / (maxX - minX)) * plotW;
    };
    const mapY = (y) => padT + plotH - ((y - minY) / (maxY - minY)) * plotH;

    ctx.strokeStyle = '#182c52';
    ctx.lineWidth = 1;
    ctx.font = '11px "Commit Mono", monospace';
    ctx.fillStyle = '#8fa6c9';

    for (let i = 0; i <= 4; i++) {
      const v = minY + ((maxY - minY) * i) / 4;
      const py = mapY(v);
      ctx.beginPath();
      ctx.moveTo(padL, py);
      ctx.lineTo(padL + plotW, py);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(formatTick(v), padL - 7, py);
    }

    for (let i = 0; i <= 4; i++) {
      const v = xLog
        ? Math.pow(10, Math.log10(Math.max(1e-12, minX)) + ((Math.log10(Math.max(1e-12, maxX)) - Math.log10(Math.max(1e-12, minX))) * i) / 4)
        : minX + ((maxX - minX) * i) / 4;
      const px = mapX(v);
      ctx.beginPath();
      ctx.moveTo(px, padT);
      ctx.lineTo(px, padT + plotH);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(formatTick(v), px, padT + plotH + 6);
    }

    if (zeroLine && minY < 0 && maxY > 0) {
      const py0 = mapY(0);
      ctx.strokeStyle = '#335084';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(padL, py0);
      ctx.lineTo(padL + plotW, py0);
      ctx.stroke();
    }

    for (const mk of markers) {
      if (!Number.isFinite(mk.x) || mk.x < minX || mk.x > maxX) continue;
      const px = mapX(mk.x);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = mk.color || '#ffd24a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(px, padT);
      ctx.lineTo(px, padT + plotH);
      ctx.stroke();
      ctx.restore();
      if (mk.label) {
        ctx.fillStyle = mk.color || '#ffd24a';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(mk.label, Math.min(px + 4, padL + plotW - 60), padT + 4);
      }
    }

    for (const s of series) {
      ctx.strokeStyle = s.color || '#38d39f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      let started = false;
      for (const p of s.points) {
        if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) { started = false; continue; }
        const px = mapX(p.x);
        const py = Math.max(padT, Math.min(padT + plotH, mapY(p.y)));
        if (!started) { ctx.moveTo(px, py); started = true; }
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    ctx.fillStyle = '#a9bfdf';
    ctx.font = '11px "Archivo", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(xLabel, padL + plotW, cssH - 3);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(yLabel, padL + 4, 3);
  }

  global.VEDA = global.VEDA || {};
  global.VEDA.shell = { initShell, drawPlot2D };
})(window);
