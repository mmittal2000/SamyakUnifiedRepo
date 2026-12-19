'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.78 (Gate 197) — BRANCH IDENTITY = AREA + CITY
 * ============================================================================
 * CMD rule (19-Dec-2026): area names repeat across cities. "RJ - Ajmer - Vaishali Nagar" (Franchise) and
 * "RJ - Jaipur - Vaishali Nagar" (Brand-Owned; legacy alias code VAISHALI) are different centres, and
 * "RJ - Jaipur - DCM Ajmer RD" is a Jaipur centre, not Ajmer. A branch is never matched by its area alone or its
 * city alone — only by exact branch code, canonical name or a Branch Master alias (samyak_v12163_branch_master.js).
 *
 * One shared helper for every scope / match point:
 *   resolveCanonicalV12178(x)  → canonical name from the Branch Master ('' when it cannot be resolved)
 *   sameBranchV12178(a, b)     → identical label, or both resolve to the same canonical; unresolved never matches
 *   branchInScopeV12178(row, allowedList)
 *   branchKeysV12178(x)        → every exact key of that centre (canonical, code, alias names / codes), lower-case
 *
 * Resolution is exact: branch code, branch name, canonical name (also with separators / case ignored), or a
 * "City - Area" label without the state prefix when exactly one centre has that city and area. Nothing else.
 * ============================================================================
 */
const bm = require('./samyak_v12163_branch_master');

const VER_V12178 = 'v12.1.78-branch-identity';

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
const keyOf = (x) => bm.keyOfV12163(x);
const normOf = (x) => bm.normKeyV12163(x);

let cacheV12178 = { rowsRef: null, len: -1, stamp: -1, version: -1, byKey: new Map(), byNorm: new Map(), cityArea: new Map(), keysByCanon: new Map() };
// The master refreshes its arrays in place, so every load bumps a version and the index is rebuilt.
let versionV12178 = 0;
try { bm.onBranchMasterLoadV12163(() => { versionV12178++; }); } catch (_e) { /* older master: stamp + length still checked */ }

/** "RJ - Jaipur - Vaishali Nagar" → { city: 'jaipur', area: 'vaishalinagar' } (alphanumeric keys); state-less names → city ''. */
function cityAreaOfV12178(canonical) {
  const parts = cleanStr(canonical).split(/\s*-\s*/).map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 3 && /^[a-z]{2}$/i.test(parts[0])) return { city: normOf(parts[1]), area: normOf(parts.slice(2).join(' ')) };
  return { city: '', area: '' };
}

function indexV12178() {
  const L = bm.LIVE_V12163;
  const rows = L.rows || [];
  const stamp = Number(L.loadedAt || 0) + Number(L.snapshotAt || 0);
  if (cacheV12178.rowsRef === rows && cacheV12178.len === rows.length && cacheV12178.stamp === stamp && cacheV12178.version === versionV12178) return cacheV12178;
  const byKey = new Map(); const byNorm = new Map(); const cityArea = new Map(); const keysByCanon = new Map();
  const ambiguous = new Set();
  const put = (map, k, canon) => {
    if (!k) return;
    if (map.has(k) && map.get(k) !== canon) { ambiguous.add(k); return; }
    map.set(k, canon);
  };
  for (const r of rows) {
    const canon = cleanStr(r.canonical) || cleanStr(r.name);
    if (!canon) continue;
    for (const v of [r.name, r.code, canon]) { put(byKey, keyOf(v), canon); put(byNorm, normOf(v), canon); }
    const ca = cityAreaOfV12178(canon);
    if (ca.city && ca.area) put(cityArea, ca.city + ca.area, canon);
    if (!keysByCanon.has(canon)) keysByCanon.set(canon, new Set());
    const ks = keysByCanon.get(canon);
    for (const v of [r.name, r.code, canon]) { const s = cleanStr(v); if (s) { ks.add(s.toLowerCase()); ks.add(keyOf(s)); } }
  }
  // A key two different centres share is not an identity — drop it rather than guess.
  for (const k of ambiguous) { byKey.delete(k); byNorm.delete(k); cityArea.delete(k); }
  cacheV12178 = { rowsRef: rows, len: rows.length, stamp, version: versionV12178, byKey, byNorm, cityArea, keysByCanon };
  return cacheV12178;
}

/** Canonical centre name for a code / name / alias, or '' when the Branch Master cannot resolve it exactly. */
function resolveCanonicalV12178(nameOrCode) {
  const raw = cleanStr(nameOrCode);
  if (!raw) return '';
  const idx = indexV12178();
  const k = keyOf(raw);
  if (idx.byKey.has(k)) return idx.byKey.get(k);
  const n = normOf(raw);
  if (n && idx.byNorm.has(n)) return idx.byNorm.get(n);
  // "Jaipur - Vaishali Nagar" (no state prefix) — still city + area, so still exact.
  if (n && idx.cityArea.has(n)) return idx.cityArea.get(n);
  return '';
}

/** Same centre? Identical label, or both resolve to the same canonical. Area-only / city-only labels never match. */
function sameBranchV12178(a, b) {
  const ka = keyOf(a); const kb = keyOf(b);
  if (!ka || !kb) return false;
  if (ka === kb) return true;
  const ca = resolveCanonicalV12178(a);
  if (!ca) return false;
  const cb = resolveCanonicalV12178(b);
  return Boolean(cb) && ca === cb;
}

/** Row branch is one of the allowed centres (exact identity only). */
function branchInScopeV12178(rowBranch, allowedList) {
  const list = Array.isArray(allowedList) ? allowedList : [allowedList];
  return list.some((ab) => sameBranchV12178(rowBranch, ab));
}

/** True when the label is ONLY a city ("Ajmer", "jaipur") or ONLY an area that more than one centre shares
 *  ("Vaishali Nagar") — such a label can never identify a centre. */
function isAmbiguousLabelV12178(label) {
  const n = normOf(label);
  if (!n) return true;
  const idx = indexV12178();
  if (!idx.ambiguousMemo) idx.ambiguousMemo = new Map();
  if (idx.ambiguousMemo.has(n)) return idx.ambiguousMemo.get(n);
  const out = ambiguousUncachedV12178(n);
  if (idx.ambiguousMemo.size < 5000) idx.ambiguousMemo.set(n, out);
  return out;
}
function ambiguousUncachedV12178(n) {
  const areaHits = new Set();
  for (const c of bm.LIVE_V12163.canonicalRows || []) {
    const ca = cityAreaOfV12178(c.canonical);
    if (ca.city && ca.city === n) return true;
    if (ca.area && ca.area === n) areaHits.add(c.canonical);
  }
  return areaHits.size > 1;
}

/**
 * Drop-in for the legacy two-way substring scope checks (`row.includes(a) || a.includes(row)`) in older engines whose
 * branch labels are not always canonical (data-dependent spots, Registry §57):
 *   - identical label → true;
 *   - both sides known to the Branch Master → same canonical only (VAISHALI = Jaipur, never Ajmer);
 *   - a city-only or shared-area label never matches;
 *   - otherwise (a label the Branch Master does not know, e.g. a closed centre's old full name) the caller's own
 *     legacy rule `legacyFn()` still decides, so own-branch rows that used to show keep showing.
 */
function scopeMatchV12178(a, b, legacyFn) {
  const ka = keyOf(a); const kb = keyOf(b);
  if (!ka || !kb) return false;
  if (ka === kb) return true;
  const ca = resolveCanonicalV12178(a);
  const cb = resolveCanonicalV12178(b);
  if (ca && cb) return ca === cb;
  if ((!ca && isAmbiguousLabelV12178(a)) || (!cb && isAmbiguousLabelV12178(b))) return false;
  return typeof legacyFn === 'function' ? Boolean(legacyFn()) : false;
}

/** Every exact lower-case key of the centre (canonical, codes, alias names) — for SQL `LOWER(TRIM(col)) = ANY($n)`.
 *  An unresolved label returns only itself (exact). */
function branchKeysV12178(nameOrCode) {
  const raw = cleanStr(nameOrCode);
  if (!raw) return [];
  const out = new Set([raw.toLowerCase(), keyOf(raw)]);
  const canon = resolveCanonicalV12178(raw);
  if (canon) { const ks = indexV12178().keysByCanon.get(canon); if (ks) for (const k of ks) out.add(k); }
  return Array.from(out).filter(Boolean);
}

/** Same keys, alphanumeric-only ("rjjaipurvaishalinagar", "vaishali") — for SQL that compares REGEXP_REPLACE(LOWER(col), '[^a-z0-9]+', '', 'g'). */
function branchNormKeysV12178(nameOrCode) {
  return Array.from(new Set(branchKeysV12178(nameOrCode).map((k) => k.replace(/[^a-z0-9]+/g, '')).filter(Boolean)));
}

/** Upper-case branch codes of the centre (for `UPPER(TRIM(branch_code)) = ANY($n)`). */
function branchCodesV12178(nameOrCode) {
  const canon = resolveCanonicalV12178(nameOrCode);
  if (!canon) return [];
  const out = new Set();
  for (const r of bm.LIVE_V12163.rows || []) if ((cleanStr(r.canonical) || cleanStr(r.name)) === canon && cleanStr(r.code)) out.add(cleanStr(r.code).toUpperCase());
  return Array.from(out);
}

/** Branch Master centre row ({ canonical, code, ownershipType, ownerGroup, status, aliases }) or null when unresolved. */
function centreOfV12178(nameOrCode) {
  const canon = resolveCanonicalV12178(nameOrCode);
  if (!canon) return null;
  return (bm.LIVE_V12163.canonicalRows || []).find((c) => c.canonical === canon) || null;
}

/**
 * Sheet short labels only ("Gopalpura" in the expense Sheet for "RJ - Jaipur - Gopalpura"): the canonical of the ONE
 * Active-or-not centre whose area is exactly this label, or '' when no centre or MORE than one centre has that area
 * ("Vaishali Nagar" → '' — Ajmer and Jaipur). Never used for visibility / scope — only to pair a Sheet echo with its
 * portal twin, where the other side must still resolve to that same canonical.
 */
function canonicalOfUniqueAreaV12178(label) {
  const n = normOf(label);
  if (!n) return '';
  const hits = new Set();
  for (const c of bm.LIVE_V12163.canonicalRows || []) { const ca = cityAreaOfV12178(c.canonical); if (ca.area && ca.area === n) hits.add(c.canonical); }
  return hits.size === 1 ? Array.from(hits)[0] : '';
}

/** The centre in `city` whose area is `area` (both compared alphanumeric-only), or ''. */
function centreByCityAreaV12178(city, area) {
  const c = normOf(city); const a = normOf(area);
  if (!c || !a) return '';
  const hits = new Set();
  for (const r of bm.LIVE_V12163.canonicalRows || []) { const ca = cityAreaOfV12178(r.canonical); if (ca.city === c && ca.area === a) hits.add(r.canonical); }
  return hits.size === 1 ? Array.from(hits)[0] : '';
}

const AJMER_ROAD_RE_V12178 = /\b(dcm\s+)?ajmer\s*(road|rd)\b|अजमेर\s*रोड/gi;
/**
 * Lead / caller hint → centre (CMD 19-Dec-2026 09:11 IST, "Jaipur vaishali nagar unless its ajmer mentioned").
 * `context` = anything else the lead says about place (lead city, PIN text, conversation).
 *   1. a hint that names its city and resolves exactly (name / code / "City - Area") → that centre;
 *   2. a city named in the hint or the context + the area → that exact centre;
 *   3. "Vaishali" / "Vaishali Nagar" with no city → RJ - Jaipur - Vaishali Nagar, unless "Ajmer" is mentioned anywhere
 *      (hint or context; "Ajmer Road" / "DCM Ajmer RD" is a Jaipur road and does not count) → RJ - Ajmer - Vaishali Nagar;
 *   4. an exact Branch Master alias without a city ("Sanganer", "GPL") → that centre;
 *   5. an area exactly ONE centre has ("Gopalpura") → that centre;
 *   6. anything else (an area several cities share, a bare city, unknown) → '' (caller: Corporate Office).
 * Returns { canonical, rule }.
 */
function routeAreaHintV12178(hint, context) {
  const raw = cleanStr(hint);
  if (!raw) return { canonical: '', rule: 'EMPTY' };
  const ctx = cleanStr(context);
  const exact = resolveCanonicalV12178(raw);
  if (exact) {
    const ca = cityAreaOfV12178(exact);
    if (ca.city && normOf(raw).includes(ca.city)) return { canonical: exact, rule: 'EXACT_WITH_CITY' };
  }
  const textLow = (raw + ' ' + ctx).replace(AJMER_ROAD_RE_V12178, ' ').toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, ' ').trim();
  const words = ' ' + textLow + ' ';
  const rawWords = ' ' + raw.toLowerCase().replace(AJMER_ROAD_RE_V12178, ' ').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  const cities = new Map();
  for (const r of bm.LIVE_V12163.canonicalRows || []) {
    const parts = cleanStr(r.canonical).split(/\s*-\s*/);
    if (parts.length >= 3 && /^[a-z]{2}$/i.test(parts[0])) { const cw = parts[1].toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); if (cw) cities.set(cw, parts[1]); }
  }
  for (const [cw, city] of cities) {
    if (!words.includes(' ' + cw + ' ')) continue;
    const area = rawWords.replace(' ' + cw + ' ', ' ').replace(/\b(rj|dl|hr|up|mp|gj|mh)\b/g, ' ').trim();
    const hit = centreByCityAreaV12178(city, area);
    if (hit) return { canonical: hit, rule: 'CITY_AND_AREA' };
  }
  if (/\bvaishali\b|वैशाली/i.test(raw) && !/jaipur|ajmer/i.test(normOf(raw).replace(/^vaishali(nagar)?$/, ''))) {
    const ajmer = /\bajmer\b|अजमेर/i.test((raw + ' ' + ctx).replace(AJMER_ROAD_RE_V12178, ' '));
    const canon = resolveCanonicalV12178(ajmer ? 'RJ_AJMER_VAISHALI_NAGAR' : 'RJ_JAIPUR_VAISHALI_NAGAR') || (ajmer ? 'RJ - Ajmer - Vaishali Nagar' : 'RJ - Jaipur - Vaishali Nagar');
    return { canonical: canon, rule: ajmer ? 'VAISHALI_AJMER_MENTIONED' : 'VAISHALI_DEFAULT_JAIPUR' };
  }
  if (exact) return { canonical: exact, rule: 'EXACT_ALIAS' };
  const unique = canonicalOfUniqueAreaV12178(raw);
  if (unique) return { canonical: unique, rule: 'UNIQUE_AREA' };
  return { canonical: '', rule: isAmbiguousLabelV12178(raw) ? 'AMBIGUOUS' : 'UNKNOWN' };
}

/** City key of the centre ('' when unresolved or no city in its canonical name). */
function cityOfV12178(nameOrCode) {
  const canon = resolveCanonicalV12178(nameOrCode);
  return canon ? cityAreaOfV12178(canon).city : '';
}

module.exports = {
  VER_V12178,
  resolveCanonicalV12178,
  sameBranchV12178,
  branchInScopeV12178,
  branchKeysV12178,
  branchNormKeysV12178,
  branchCodesV12178,
  cityOfV12178,
  centreOfV12178,
  canonicalOfUniqueAreaV12178,
  centreByCityAreaV12178,
  routeAreaHintV12178,
  isAmbiguousLabelV12178,
  scopeMatchV12178,
  cityAreaOfV12178
};
