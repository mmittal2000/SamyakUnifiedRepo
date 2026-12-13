/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.3.6 — THEME-AWARE PICTORIAL SVG CHARTS & FORMULA DRAWERS
 * ============================================================================
 * Pure zero-dependency SVG chart kit bound strictly to v11.3.2 CSS variables:
 *   --bg-canvas, --bg-card, --bg-elevated, --text-primary, --text-secondary, --border-subtle
 * Renders crisply across ☀️ Day, 🌙 Night, and 👁️ Eye-Care Shield themes.
 * Exposes `window.SamyakPictorialChartsV1136`:
 *   - renderDonutRingSvgV1136({ pct, valueLabel, subLabel, accent, accent2, size, title })
 *   - renderAreaSparklineSvgV1136({ points, labels, accent, accent2, width, height, unitPrefix, title })
 *   - renderStackedBranchBarsSvgV1136({ items, title, height })
 *   - renderFunnelBarsSvgV1136({ stages, title })
 *   - renderFormulaDrawerHtmlV1136({ id, title, badge, lines, txnIds })
 * ============================================================================
 */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.__samyakPictorialChartsV1136Loaded) return;
  if (typeof window !== 'undefined') window.__samyakPictorialChartsV1136Loaded = true;

  let _uidSeq = 1;
  function uid(prefix) {
    _uidSeq += 1;
    return `${prefix}_${_uidSeq}_${Math.floor(Math.random() * 10000)}`;
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtCompactInr(n) {
    const num = Number(n || 0);
    const abs = Math.abs(num);
    const sign = num < 0 ? '-' : '';
    if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(2)}Cr`;
    if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(2)}L`;
    if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(1)}K`;
    return `${sign}₹${Math.round(abs).toLocaleString('en-IN')}`;
  }

  /**
   * 1. Radial / Donut Completion Ring SVG (Theme-Aware)
   */
  function renderDonutRingSvgV1136(opts) {
    const o = opts || {};
    const pct = Math.max(0, Math.min(100, Number(o.pct || 0)));
    const size = Math.max(76, Math.min(180, Number(o.size || 112)));
    const strokeW = Math.max(7, Math.round(size * 0.095));
    const r = (size - strokeW * 2) / 2;
    const cx = size / 2;
    const cy = size / 2;
    const circ = 2 * Math.PI * r;
    const dashOffset = circ * (1 - pct / 100);
    const gradId = uid('smykDonutG');
    const accent = o.accent || '#6D5DFB';
    const accent2 = o.accent2 || '#E0569C';
    const valueLabel = o.valueLabel != null ? String(o.valueLabel) : `${Math.round(pct)}%`;
    const subLabel = o.subLabel != null ? String(o.subLabel) : '';
    const title = o.title || `${valueLabel} ${subLabel}`.trim();

    return (
      `<svg class="smyk1136-chart-svg smyk1136-donut-svg" data-chart-type="donut" data-v1136-theme-aware="1" ` +
      `viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(title)}">` +
        `<title>${esc(title)}</title>` +
        `<defs>` +
          `<linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">` +
            `<stop offset="0%" stop-color="${esc(accent)}"/>` +
            `<stop offset="100%" stop-color="${esc(accent2)}"/>` +
          `</linearGradient>` +
        `</defs>` +
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--border-subtle, rgba(148,163,184,0.22))" stroke-width="${strokeW}"/>` +
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#${gradId})" stroke-width="${strokeW}" ` +
          `stroke-linecap="round" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${dashOffset.toFixed(2)}" ` +
          `transform="rotate(-90 ${cx} ${cy})" style="transition:stroke-dashoffset .45s ease;"/>` +
        `<text x="${cx}" y="${subLabel ? cy - 2 : cy + 5}" text-anchor="middle" fill="var(--text-primary, #18181B)" ` +
          `font-size="${Math.round(size * 0.19)}" font-weight="900" font-family="Plus Jakarta Sans,Inter,sans-serif">${esc(valueLabel)}</text>` +
        (subLabel
          ? `<text x="${cx}" y="${cy + Math.round(size * 0.16)}" text-anchor="middle" fill="var(--text-secondary, #4B5563)" ` +
              `font-size="${Math.max(9.5, Math.round(size * 0.095))}" font-weight="700" font-family="Inter,sans-serif">${esc(subLabel)}</text>`
          : '') +
      `</svg>`
    );
  }

  /**
   * 2. Gradient Area Sparkline SVG with Interactive Hover Points (Theme-Aware)
   */
  function renderAreaSparklineSvgV1136(opts) {
    const o = opts || {};
    const rawPts = Array.isArray(o.points) && o.points.length ? o.points.map(Number) : [0, 0];
    const pts = rawPts.length === 1 ? [rawPts[0], rawPts[0]] : rawPts;
    const labels = Array.isArray(o.labels) ? o.labels : pts.map((_, i) => `P${i + 1}`);
    const w = Math.max(200, Number(o.width || 360));
    const h = Math.max(84, Number(o.height || 116));
    const padX = 14;
    const padTop = 14;
    const padBot = 24;
    const plotW = w - padX * 2;
    const plotH = h - padTop - padBot;
    const minV = Math.min(0, ...pts);
    const maxV = Math.max(1, ...pts);
    const span = Math.max(1, maxV - minV);
    const accent = o.accent || '#6D5DFB';
    const accent2 = o.accent2 || '#10B981';
    const prefix = o.unitPrefix != null ? String(o.unitPrefix) : '';
    const suffix = o.unitSuffix != null ? String(o.unitSuffix) : '';
    const gradId = uid('smykSparkArea');
    const lineGradId = uid('smykSparkLine');

    const coords = pts.map((v, i) => {
      const x = padX + (pts.length > 1 ? (i / (pts.length - 1)) * plotW : plotW / 2);
      const y = padTop + plotH - ((v - minV) / span) * plotH;
      return { x, y, v, label: labels[i] || `P${i + 1}` };
    });

    const lineD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
    const areaD = `${lineD} L${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

    const gridLines = [0.25, 0.5, 0.75, 1].map((frac) => {
      const gy = (padTop + plotH * frac).toFixed(1);
      return `<line x1="${padX}" y1="${gy}" x2="${w - padX}" y2="${gy}" stroke="var(--border-subtle, rgba(148,163,184,0.18))" stroke-dasharray="3 3" stroke-width="1"/>`;
    }).join('');

    const dots = coords.map((c) => {
      const tip = `${c.label}: ${prefix}${Math.round(c.v).toLocaleString('en-IN')}${suffix}`;
      return (
        `<g class="smyk1136-spark-pt">` +
          `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.2" fill="var(--bg-card, #FFFFFF)" stroke="${esc(accent)}" stroke-width="2.2">` +
            `<title>${esc(tip)}</title>` +
          `</circle>` +
        `</g>`
      );
    }).join('');

    const stepLabel = Math.max(1, Math.ceil(coords.length / 6));
    const xLabels = coords.filter((_, idx) => idx === 0 || idx === coords.length - 1 || idx % stepLabel === 0).map((c) => (
      `<text x="${c.x.toFixed(1)}" y="${h - 6}" text-anchor="middle" fill="var(--text-secondary, #4B5563)" font-size="9.5" font-weight="700" font-family="Inter,sans-serif">${esc(String(c.label).slice(0, 10))}</text>`
    )).join('');

    return (
      `<svg class="smyk1136-chart-svg smyk1136-spark-svg" data-chart-type="sparkline" data-v1136-theme-aware="1" ` +
      `viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="${esc(o.title || 'Trend Sparkline')}">` +
        `<defs>` +
          `<linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">` +
            `<stop offset="0%" stop-color="${esc(accent)}" stop-opacity="0.34"/>` +
            `<stop offset="100%" stop-color="${esc(accent2)}" stop-opacity="0.02"/>` +
          `</linearGradient>` +
          `<linearGradient id="${lineGradId}" x1="0" y1="0" x2="1" y2="0">` +
            `<stop offset="0%" stop-color="${esc(accent)}"/>` +
            `<stop offset="100%" stop-color="${esc(accent2)}"/>` +
          `</linearGradient>` +
        `</defs>` +
        gridLines +
        `<path d="${areaD}" fill="url(#${gradId})"/>` +
        `<path d="${lineD}" fill="none" stroke="url(#${lineGradId})" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
        dots +
        xLabels +
      `</svg>`
    );
  }

  /**
   * 3. Stacked Branch Comparison Bars SVG (Revenue vs Direct Expense vs HQ Common Cost)
   */
  function renderStackedBranchBarsSvgV1136(opts) {
    const o = opts || {};
    const items = Array.isArray(o.items) ? o.items.slice(0, 10) : [];
    if (!items.length) {
      return `<div class="smyk1136-chart-empty" data-v1136-theme-aware="1">No live branch ledger rows recorded for this month yet.</div>`;
    }
    const rowH = 34;
    const padTop = 26;
    const padBot = 14;
    const labelW = 152;
    const valW = 86;
    const w = 640;
    const barMaxW = w - labelW - valW - 18;
    const h = padTop + items.length * rowH + padBot;
    const maxVal = Math.max(1, ...items.map((it) => Math.max(
      Number(it.revenue || 0),
      Number(it.direct || 0) + Number(it.common || 0)
    )));

    const legend =
      `<g font-family="Inter,sans-serif" font-size="10.5" font-weight="700">` +
        `<rect x="${labelW}" y="6" width="10" height="10" rx="3" fill="#6D5DFB"/><text x="${labelW + 14}" y="15" fill="var(--text-secondary, #4B5563)">Net Revenue</text>` +
        `<rect x="${labelW + 96}" y="6" width="10" height="10" rx="3" fill="#F59E0B"/><text x="${labelW + 110}" y="15" fill="var(--text-secondary, #4B5563)">Direct Exp</text>` +
        `<rect x="${labelW + 186}" y="6" width="10" height="10" rx="3" fill="#E0569C"/><text x="${labelW + 200}" y="15" fill="var(--text-secondary, #4B5563)">HQ Common</text>` +
      `</g>`;

    const bars = items.map((it, idx) => {
      const y = padTop + idx * rowH;
      const rev = Math.max(0, Number(it.revenue || 0));
      const direct = Math.max(0, Number(it.direct || 0));
      const common = Math.max(0, Number(it.common || 0));
      const revW = Math.max(rev > 0 ? 4 : 0, (rev / maxVal) * barMaxW);
      const dirW = Math.max(direct > 0 ? 3 : 0, (direct / maxVal) * barMaxW);
      const comW = Math.max(common > 0 ? 3 : 0, (common / maxVal) * barMaxW);
      const shortName = String(it.label || 'Branch').replace(/^RJ\s*-\s*Jaipur\s*-\s*/i, '').slice(0, 22);
      const tip = `${it.label}: Rev ${fmtCompactInr(rev)} | Direct ${fmtCompactInr(direct)} | HQ Common ${fmtCompactInr(common)} | Abs ${fmtCompactInr(rev - direct)}`;
      return (
        `<g class="smyk1136-bar-row">` +
          `<title>${esc(tip)}</title>` +
          `<text x="${labelW - 10}" y="${y + 18}" text-anchor="end" fill="var(--text-primary, #18181B)" font-size="11.5" font-weight="700" font-family="Inter,sans-serif">${esc(shortName)}</text>` +
          `<rect x="${labelW}" y="${y + 4}" width="${barMaxW}" height="10" rx="5" fill="var(--border-subtle, rgba(148,163,184,0.16))"/>` +
          `<rect x="${labelW}" y="${y + 4}" width="${revW.toFixed(1)}" height="10" rx="5" fill="#6D5DFB"/>` +
          `<rect x="${labelW}" y="${y + 17}" width="${dirW.toFixed(1)}" height="8" rx="4" fill="#F59E0B"/>` +
          `<rect x="${(labelW + dirW).toFixed(1)}" y="${y + 17}" width="${Math.min(Math.max(0, barMaxW - dirW), comW).toFixed(1)}" height="8" rx="4" fill="#E0569C"/>` +
          `<text x="${w - 6}" y="${y + 17}" text-anchor="end" fill="var(--text-primary, #18181B)" font-size="11" font-weight="800" font-family="Inter,sans-serif">${esc(fmtCompactInr(rev))}</text>` +
        `</g>`
      );
    }).join('');

    return (
      `<svg class="smyk1136-chart-svg smyk1136-stacked-svg" data-chart-type="stacked-bars" data-v1136-theme-aware="1" ` +
      `viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="${esc(o.title || 'Branch Dual-Layer Comparison')}">` +
        legend +
        bars +
      `</svg>`
    );
  }

  /**
   * 4. Pictorial Funnel Comparison Bars SVG (Leads Funnel / Stage Conversion)
   */
  function renderFunnelBarsSvgV1136(opts) {
    const o = opts || {};
    const stages = Array.isArray(o.stages) ? o.stages : [];
    if (!stages.length) return '';
    const maxVal = Math.max(1, ...stages.map((s) => Number(s.value || 0)));
    const w = 520;
    const rowH = 30;
    const h = stages.length * rowH + 12;
    const labelW = 132;
    const barMaxW = w - labelW - 76;
    const palette = ['#6D5DFB', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981'];

    const rows = stages.map((st, idx) => {
      const val = Math.max(0, Number(st.value || 0));
      const bw = Math.max(val > 0 ? 6 : 2, (val / maxVal) * barMaxW);
      const y = 6 + idx * rowH;
      const col = st.color || palette[idx % palette.length];
      const pct = Math.round((val / maxVal) * 100);
      return (
        `<g>` +
          `<title>${esc(st.label)}: ${val.toLocaleString('en-IN')} (${pct}%)</title>` +
          `<text x="${labelW - 8}" y="${y + 16}" text-anchor="end" fill="var(--text-primary, #18181B)" font-size="11.5" font-weight="700" font-family="Inter,sans-serif">${esc(st.label)}</text>` +
          `<rect x="${labelW}" y="${y + 4}" width="${barMaxW}" height="16" rx="8" fill="var(--border-subtle, rgba(148,163,184,0.16))"/>` +
          `<rect x="${labelW}" y="${y + 4}" width="${bw.toFixed(1)}" height="16" rx="8" fill="${esc(col)}"/>` +
          `<text x="${w - 4}" y="${y + 16}" text-anchor="end" fill="var(--text-primary, #18181B)" font-size="11.5" font-weight="800" font-family="Inter,sans-serif">${val.toLocaleString('en-IN')}</text>` +
        `</g>`
      );
    }).join('');

    return (
      `<svg class="smyk1136-chart-svg smyk1136-funnel-svg" data-chart-type="funnel" data-v1136-theme-aware="1" ` +
      `viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="${esc(o.title || 'Conversion Funnel')}">` +
        rows +
      `</svg>`
    );
  }

  /**
   * 5. Transparent Formula Breakdown Expandable Drawer HTML (Click-to-Inspect)
   */
  function renderFormulaDrawerHtmlV1136(opts) {
    const o = opts || {};
    const lines = Array.isArray(o.lines) ? o.lines : [];
    const txnIds = Array.isArray(o.txnIds) ? o.txnIds.filter(Boolean) : [];
    return (
      `<details class="smyk1136-formula-drawer" data-v1136-formula="1">` +
        `<summary class="smyk1136-formula-summary">` +
          `<span>🧮 ${esc(o.title || 'Transparent Formula & Live Ledger Trace')}</span>` +
          (o.badge ? `<span class="smyk1136-live-badge">${esc(o.badge)}</span>` : '') +
        `</summary>` +
        `<div class="smyk1136-formula-body">` +
          lines.map((l) => `<div class="smyk1136-formula-line"><strong>${esc(l.label)}:</strong> <span>${esc(l.value)}</span></div>`).join('') +
          (txnIds.length
            ? `<div class="smyk1136-formula-txns"><strong>Sample Live Ledger Txn IDs:</strong> ${txnIds.map((id) => `<code>${esc(id)}</code>`).join(' ')}</div>`
            : `<div class="smyk1136-formula-txns"><em>Zero ledger rows matched this filter period yet — showing exact live ₹0 balance.</em></div>`) +
        `</div>` +
      `</details>`
    );
  }

  const api = {
    version: 'v11.3.6',
    fmtCompactInr,
    renderDonutRingSvgV1136,
    renderAreaSparklineSvgV1136,
    renderStackedBranchBarsSvgV1136,
    renderFunnelBarsSvgV1136,
    renderFormulaDrawerHtmlV1136
  };

  if (typeof window !== 'undefined') window.SamyakPictorialChartsV1136 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
