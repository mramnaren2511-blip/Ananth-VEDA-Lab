// V.E.D.A. Lab: Local notes, bench state backup, and Hub Basic Labs note migration
(function (global) {
  'use strict';

  const THEME_KEY = 'ananth_btech_theme_v4';
  const NOTES_KEY = 'veda_lab_notes_v1';
  const STATE_KEY = 'veda_lab_state_v1';
  const LEGACY_NOTES_KEY = 'ananth_lab_notes_v2';

  const LEGACY_TO_VEDA = {
    logic: 'logic-gates',
    bitwise: 'bitwise-register',
    hardware: 'resistor-ohm'
  };

  function safeReadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function migrateLegacyHubNotes() {
    try {
      const legacy = safeReadJson(LEGACY_NOTES_KEY, null);
      if (!legacy) return false;
      const current = safeReadJson(NOTES_KEY, {});
      let changed = false;
      for (const [oldKey, newBenchId] of Object.entries(LEGACY_TO_VEDA)) {
        if (typeof legacy[oldKey] === 'string' && legacy[oldKey].trim() && !current[newBenchId]) {
          current[newBenchId] = legacy[oldKey];
          changed = true;
        }
      }
      if (changed) localStorage.setItem(NOTES_KEY, JSON.stringify(current));
      return changed;
    } catch {
      return false;
    }
  }

  function loadBenchNotes(benchId) {
    const all = safeReadJson(NOTES_KEY, {});
    return typeof all[benchId] === 'string' ? all[benchId] : '';
  }

  function saveBenchNotes(benchId, text) {
    try {
      const all = safeReadJson(NOTES_KEY, {});
      all[benchId] = String(text || '');
      localStorage.setItem(NOTES_KEY, JSON.stringify(all));
    } catch {}
  }

  function loadBenchState(benchId, defaults) {
    const all = safeReadJson(STATE_KEY, {});
    if (all[benchId] && typeof all[benchId] === 'object') {
      return Object.assign({}, defaults, all[benchId]);
    }
    return Object.assign({}, defaults);
  }

  function saveBenchState(benchId, state) {
    try {
      const all = safeReadJson(STATE_KEY, {});
      all[benchId] = state;
      localStorage.setItem(STATE_KEY, JSON.stringify(all));
    } catch {}
  }

  function exportBackupPayload() {
    let theme = 'light';
    try {
      const t = JSON.parse(localStorage.getItem(THEME_KEY));
      if (t === 'dark') theme = 'dark';
    } catch {}
    return {
      schema: 'veda_lab_backup_v1',
      app: 'V.E.D.A. Lab',
      exportedAt: new Date().toISOString(),
      data: {
        theme,
        notes: safeReadJson(NOTES_KEY, {}),
        benchState: safeReadJson(STATE_KEY, {})
      }
    };
  }

  function importBackupPayload(rawText) {
    let parsed;
    if (/__proto__|constructor|prototype/.test(String(rawText || ''))) {
      return { ok: false, message: 'Rejected unsafe backup file containing forbidden keys.' };
    }
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return { ok: false, message: 'Could not read that JSON file.' };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, message: 'Invalid backup structure.' };
    }

    if (parsed && parsed.schema === 'veda_lab_backup_v1' && parsed.data && typeof parsed.data === 'object') {
      const { theme, notes, benchState } = parsed.data;
      if (theme === 'light' || theme === 'dark') localStorage.setItem(THEME_KEY, JSON.stringify(theme));
      if (notes && typeof notes === 'object') {
        localStorage.setItem(NOTES_KEY, JSON.stringify(Object.assign(safeReadJson(NOTES_KEY, {}), notes)));
      }
      if (benchState && typeof benchState === 'object') {
        localStorage.setItem(STATE_KEY, JSON.stringify(Object.assign(safeReadJson(STATE_KEY, {}), benchState)));
      }
      return { ok: true, message: 'Your lab notes and bench settings have been restored.' };
    }

    const hubBag = (parsed && parsed.data && typeof parsed.data === 'object') ? parsed.data : parsed;
    if (hubBag && hubBag[LEGACY_NOTES_KEY]) {
      let legacyNotes = hubBag[LEGACY_NOTES_KEY];
      if (typeof legacyNotes === 'string') {
        try { legacyNotes = JSON.parse(legacyNotes); } catch { legacyNotes = null; }
      }
      if (legacyNotes && typeof legacyNotes === 'object') {
        const current = safeReadJson(NOTES_KEY, {});
        let count = 0;
        for (const [oldKey, newBenchId] of Object.entries(LEGACY_TO_VEDA)) {
          if (typeof legacyNotes[oldKey] === 'string' && legacyNotes[oldKey].trim()) {
            current[newBenchId] = legacyNotes[oldKey];
            count++;
          }
        }
        localStorage.setItem(NOTES_KEY, JSON.stringify(current));
        return { ok: true, message: `Imported ${count} note(s) from your Ananth B.Tech Hub backup.` };
      }
    }

    return { ok: false, message: 'Unrecognized backup file. Choose a V.E.D.A. Lab or Ananth B.Tech Hub JSON backup.' };
  }

  global.VEDA = global.VEDA || {};
  global.VEDA.backup = {
    THEME_KEY,
    NOTES_KEY,
    STATE_KEY,
    LEGACY_NOTES_KEY,
    migrateLegacyHubNotes,
    loadBenchNotes,
    saveBenchNotes,
    loadBenchState,
    saveBenchState,
    exportBackupPayload,
    importBackupPayload
  };
})(window);
