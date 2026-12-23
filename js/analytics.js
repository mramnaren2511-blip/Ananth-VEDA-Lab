// V.E.D.A. Lab v1: Zero-Cookie Analytics Hook (GoatCounter-compatible)
// Leave GOATCOUNTER_ENDPOINT empty ("") to stay 100% silent with zero network calls and zero console errors.

const GOATCOUNTER_ENDPOINT = '';

(function initAnalytics() {
  if (!GOATCOUNTER_ENDPOINT || typeof document === 'undefined') return;
  if (location.protocol === 'file:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1') return;
  const s = document.createElement('script');
  s.async = true;
  s.dataset.goatcounter = GOATCOUNTER_ENDPOINT;
  s.src = 'https://gc.zgo.at/count.js';
  document.head.appendChild(s);
})();
