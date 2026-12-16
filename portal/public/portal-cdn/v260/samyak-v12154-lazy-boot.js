/* v12.1.54 (Gate 173) — lazy entry points for heavy on-demand modules (bundle mode only; first module of the boot bundle).
 * Each stub loads its module on first use, then calls the real function with the same arguments. Modules are
 * also warmed on idle once the portal is interactive, so a later click opens instantly.
 *   - samyak-v12145-pulse-cockpit.js  (Samyak Pulse / HRMS cockpit): openSamyakPulseAttendanceV1048, openSamyakPulseCockpitV12145,
 *     mountSamyakPulseCockpitV12145. The cockpit takes over openSamyakPulseAttendanceV1048 with an accessor and keeps the
 *     previous opener as its "Older Pulse screen" fallback — the stub mirrors that accessor, and once the module has
 *     loaded the stub (captured as that fallback) opens the latest real legacy screen.
 *   - samyak-v1219-helpdesk-tickets.js (Help desk tickets): openHelpdeskTicketsDrawerV1219. */
(function () {
  'use strict';
  if (window.__SMYK_LAZY_BOOT_V12154__) return;
  const metaUrl = (name) => { const m = document.querySelector('meta[name="samyak-lazy-module"][data-module="' + name + '"]'); return m ? m.getAttribute('content') : ''; };
  const loads = {};
  let pulseLegacy = null;
  let pulseLoaded = false;
  function load(name) {
    if (loads[name]) return loads[name];
    loads[name] = new Promise((resolve) => {
      const src = metaUrl(name);
      if (!src) { resolve(false); return; }
      const sc = document.createElement('script');
      sc.src = src; sc.async = false; sc.setAttribute('data-v12154-lazy', name);
      sc.onload = () => { if (name === 'pulse-cockpit') pulseLoaded = true; resolve(true); };
      sc.onerror = () => { delete loads[name]; resolve(false); };
      (document.head || document.documentElement).appendChild(sc);
    });
    return loads[name];
  }

  // ---- Samyak Pulse / HRMS cockpit ----
  // Before the module loads, the stub loads it and calls the cockpit opener. The module captures the stub as its
  // "previous opener" on load; from then on the stub stands for the real legacy screen (the latest one assigned).
  const pulseOpen = function () {
    const args = arguments;
    const legacy = () => (typeof pulseLegacy === 'function' ? pulseLegacy.apply(window, args) : undefined);
    if (pulseLoaded) return legacy();
    return load('pulse-cockpit').then((ok) => {
      const fn = window.openSamyakPulseAttendanceV1048;
      if (ok && typeof fn === 'function' && fn !== pulseOpen) return fn.apply(window, args);
      return legacy();
    });
  };
  pulseOpen.__smykLazyStubV12154 = 'pulse-cockpit';
  try {
    Object.defineProperty(window, 'openSamyakPulseAttendanceV1048', {
      configurable: true,
      get() { return pulseOpen; },
      set(fn) { if (typeof fn === 'function' && fn !== pulseOpen) pulseLegacy = fn; }
    });
  } catch (_eP) { /* keep eager behaviour if the property cannot be defined */ }
  const pulseFwd = (name) => {
    const stub = function () {
      const args = arguments;
      return load('pulse-cockpit').then(() => { const fn = window[name]; return typeof fn === 'function' && fn !== stub ? fn.apply(window, args) : undefined; });
    };
    stub.__smykLazyStubV12154 = 'pulse-cockpit';
    return stub;
  };
  if (typeof window.openSamyakPulseCockpitV12145 !== 'function') window.openSamyakPulseCockpitV12145 = function () { return window.openSamyakPulseAttendanceV1048.apply(window, arguments); };
  if (typeof window.mountSamyakPulseCockpitV12145 !== 'function') window.mountSamyakPulseCockpitV12145 = pulseFwd('mountSamyakPulseCockpitV12145');

  // ---- Help desk tickets ----
  if (typeof window.openHelpdeskTicketsDrawerV1219 !== 'function') {
    const helpStub = function () {
      const args = arguments;
      return load('helpdesk').then(() => { const fn = window.openHelpdeskTicketsDrawerV1219; return typeof fn === 'function' && fn !== helpStub ? fn.apply(window, args) : undefined; });
    };
    helpStub.__smykLazyStubV12154 = 'helpdesk';
    window.openHelpdeskTicketsDrawerV1219 = helpStub;
  }

  // ---- Warm both on idle once the portal is interactive (never competes with first paint) ----
  let warmed = false;
  function warm() {
    if (warmed) return;
    warmed = true;
    const run = () => { load('helpdesk'); load('pulse-cockpit'); };
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(run, { timeout: 8000 }); else setTimeout(run, 3000);
  }
  window.addEventListener('samyak:stage-rendered', () => setTimeout(warm, 4000), { once: true });
  window.addEventListener('load', () => setTimeout(warm, 12000), { once: true });

  window.__SMYK_LAZY_BOOT_V12154__ = { load, modules: ['pulse-cockpit', 'helpdesk'], loaded: () => Object.keys(loads) };
})();
