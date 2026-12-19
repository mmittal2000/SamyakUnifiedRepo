'use strict';
/**
 * SAMYAK UNIFIED MASTER v8.9.1 — LIVE POST-SYNC SPLIT-ID & FORENSIC PARITY HEALER
 * Ensures inbound-sheets-sync/pull-now (which runs AFTER container boot) never
 * leaves temporary split-ID rows, retired split-ID twins, or pre-heal duplicate
 * records in PostgreSQL `admissions` or RAM state.
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const pg = require('pg');

if (pg && pg.Pool && !pg.Pool.__smyk891Wrapped) {
  const OrigPool = pg.Pool;
  function WrappedPoolV891(...args) {
    const inst = new OrigPool(...args);
    global.__samyakLivePgPoolsV891 = global.__samyakLivePgPoolsV891 || [];
    global.__samyakLivePgPoolsV891.push(inst);
    return inst;
  }
  Object.setPrototypeOf(WrappedPoolV891, OrigPool);
  WrappedPoolV891.prototype = OrigPool.prototype;
  WrappedPoolV891.__smyk891Wrapped = true;
  pg.Pool = WrappedPoolV891;
}

const HARVESTED_SPLIT_MAP_V891 = {
  "2612-22114": "2612-21782",
  "2612-21705": "2612-21784",
  "2612-22624": "2612-21785",
  "2612-22096": "2612-21786",
  "2612-22141": "2612-21787",
  "2612-22550": "2612-21788",
  "2612-22092": "2612-21789",
  "2612-22287": "2612-22286",
  "2612-22725": "2612-22312",
  "2612-26783": "2612-22311",
  "2612-26304": "2612-22294",
  "2612-27135": "2612-22297",
  "2612-28772": "2612-22299",
  "2612-21775": "2612-21790",
  "2612-22743": "2612-21791",
  "2612-22784": "2612-21793",
  "2612-22770": "2612-21794",
  "2612-26921": "2612-22391",
  "2612-21758": "2612-21796",
  "2612-22955": "2612-21797",
  "2612-21943": "2612-21798",
  "2612-22906": "2612-21799",
  "2612-21410": "2612-21800",
  "2612-26020": "2612-21801",
  "2612-27110": "2612-21802",
  "2612-22846": "2612-21803",
  "2612-28576": "2612-21804",
  "2612-24014": "2612-21805",
  "2612-26917": "2612-21806",
  "2612-21911": "2612-21509",
  "2612-21127": "2612-21107",
  "2612-21128": "2612-21109",
  "2612-21131": "2612-21108",
  "2612-21142": "2612-21123",
  "2612-21161": "2612-21110",
  "2612-21162": "2612-21079",
  "2612-21163": "2612-21055",
  "2612-27171": "2612-22279",
  "2612-24489": "2612-22283",
  "2612-23416": "2612-22296",
  "2612-23518": "2612-22298",
  "2612-28483": "2612-22284",
  "2612-26772": "2612-22295",
  "2612-25200": "2612-22273",
  "2612-27981": "2612-22274",
  "2612-22651": "2612-22275",
  "2612-22575": "2612-22277",
  "2612-23516": "2612-22278",
  "2612-22149": "2612-22280",
  "2612-26848": "2612-22281",
  "2612-28008": "2612-22282",
  "2612-26882": "2612-22285",
  "2612-27229": "2612-22289",
  "2612-22864": "2612-22290",
  "2612-21327": "2612-22291",
  "2612-23836": "2612-22292",
  "2612-22956": "2612-22300",
  "2612-23430": "2612-22301",
  "2612-27026": "2612-22302",
  "2612-25172": "2612-22303",
  "2612-24158": "2612-22304",
  "2612-22066": "2612-22305",
  "2612-24038": "2612-22306",
  "2612-23333": "2612-22307",
  "2612-21436": "2612-22308",
  "2612-28292": "2612-21808"
};
const INTERNAL_HEAL_POSTS_V891 = [];

const PROTECTED_CANONICAL_OWNERS_V891 = {
  '2612-22310': 'mahesh',
  '2612-22312': 'ajay',
  '2611-21287': 'geetika',
  '2611-21531': 'manish',
  '2611-21531A': 'dev',
  '2612-22272': 'varsha',
  '2612-22329': 'dhiwar',
  '2612-21968': 'naval',
  '2612-22391': 'parth',
  '2612-22330': 'parth',
  '2612-22344': 'hanumant',
  '2612-21804': 'manish',
  '2612-21796': 'radha'
};

let SEED_IDS_7180 = null;
function getSeedIds7180() {
  if (SEED_IDS_7180) return SEED_IDS_7180;
  SEED_IDS_7180 = new Set(Object.keys(PROTECTED_CANONICAL_OWNERS_V891));
  try {
    const sp = path.join(__dirname, 'seed_active_students_truth_v734.json');
    if (fs.existsSync(sp)) {
      const raw = JSON.parse(fs.readFileSync(sp, 'utf8'));
      for (const s of (raw.students || [])) {
        const eid = String(s.id || s.enrolmentId || s.enrollment_id || '').trim().toUpperCase();
        if (eid) SEED_IDS_7180.add(eid);
      }
    }
  } catch (_e) {}
  return SEED_IDS_7180;
}

function normAlpha(v) {
  return String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function normPhone10(v) {
  const d = String(v || '').replace(/\D/g, '');
  return d.length >= 10 ? d.slice(-10) : '';
}

function isTempRandomSplitId(eid, seedSet) {
  const u = String(eid || '').trim().toUpperCase();
  if (!u || seedSet.has(u) || PROTECTED_CANONICAL_OWNERS_V891[u]) return false;
  if (HARVESTED_SPLIT_MAP_V891[u]) return true;
  if (/^\d{4}-5\d{4}$/.test(u)) return false; // v12.1.75: <YYMM>-5xxxx is the portal's permanent Student ID range, never a temp split ID
  return /^26(11|12)-(?:2[3-9]\d{3}|[3-9]\d{4})$/.test(u);
}

function isCanonicalSequentialId(eid) {
  const u = String(eid || '').trim().toUpperCase();
  return /^26(0\d|10|11|12)-(?:1\d{4}|20\d{3}|21\d{3}|22[0-3]\d{2})[A-Z]?$/.test(u);
}

async function getWorkingPoolV891() {
  const pools = global.__samyakLivePgPoolsV891 || [];
  for (let i = pools.length - 1; i >= 0; i--) {
    const p = pools[i];
    if (p && typeof p.query === 'function') {
      try {
        await p.query('SELECT 1');
        return p;
      } catch (_e) {}
    }
  }
  if (process.env.DATABASE_URL) {
    const p = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 2 });
    await p.query('SELECT 1');
    return p;
  }
  return null;
}

function callLocalPost(routePath) {
  return new Promise((resolve) => {
    const port = Number(process.env.PORT || 8080);
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: routePath,
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Samyak-Internal-Heal': 'v891' },
        timeout: 6000
      },
      (res) => {
        let body = '';
        res.on('data', (c) => { body += c; });
        res.on('end', () => resolve({ route: routePath, status: res.statusCode, body: body.slice(0, 240) }));
      }
    );
    req.on('error', (e) => resolve({ route: routePath, error: e.message }));
    req.on('timeout', () => { try { req.destroy(); } catch (_e) {} resolve({ route: routePath, error: 'timeout' }); });
    req.write('{}');
    req.end();
  });
}

let lastHealTsV891 = 0;
let inFlightHealV891 = null;

async function runLiveSplitIdHealV891(opts = {}) {
  const now = Date.now();
  if (!opts.force && now - lastHealTsV891 < 4000) {
    return { ok: true, cachedRecent: true, lastHealTsV891 };
  }
  if (inFlightHealV891) return inFlightHealV891;

  inFlightHealV891 = (async () => {
    const summary = {
      ok: true,
      version: 'v8.9.1',
      actions: [],
      deletedRows: 0,
      promotedRows: 0,
      remappedIds: {}
    };
    try {
      const pool = await getWorkingPoolV891();
      if (!pool) {
        summary.noDbPool = true;
        return summary;
      }
      const seedSet = getSeedIds7180();

      const colRes = await pool.query(
        "SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='admissions'"
      );
      const cols = new Set((colRes.rows || []).map((r) => String(r.column_name).toLowerCase()));
      if (!cols.has('enrollment_id')) {
        summary.noAdmissionsTable = true;
        return summary;
      }

      const nameCol = cols.has('student_name') ? 'student_name' : (cols.has('name') ? 'name' : null);
      const brCol = cols.has('branch_code') ? 'branch_code' : (cols.has('branch') ? 'branch' : null);
      const crsCol = cols.has('course_name') ? 'course_name' : (cols.has('course') ? 'course' : null);
      const mobCol = cols.has('mobile_raw') ? 'mobile_raw' : (cols.has('mobile') ? 'mobile' : (cols.has('phone') ? 'phone' : null));
      const paidCol = cols.has('paid_fee') ? 'paid_fee' : (cols.has('fees_received') ? 'fees_received' : null);

      const hasSubFormsRes = await pool.query(
        "SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='submitted_forms'"
      );
      const sfCols = new Set((hasSubFormsRes.rows || []).map((r) => String(r.column_name).toLowerCase()));
      const sfEidCol = sfCols.has('enrollment_id') ? 'enrollment_id' : (sfCols.has('enrolment_id') ? 'enrolment_id' : null);

      async function remapReferences(oldEid, newEid) {
        if (!oldEid || !newEid || oldEid === newEid) return;
        summary.remappedIds[oldEid] = newEid;
        if (sfEidCol) {
          try {
            await pool.query(`UPDATE submitted_forms SET ${sfEidCol} = $1 WHERE UPPER(TRIM(${sfEidCol})) = $2`, [newEid, oldEid.toUpperCase()]);
          } catch (_e) {}
        }
      }

      const idPrefRes = await pool.query(
        "SELECT ctid::text AS ctid, enrollment_id FROM admissions WHERE enrollment_id ILIKE 'ID:%' OR enrollment_id <> TRIM(enrollment_id)"
      );
      for (const r of (idPrefRes.rows || [])) {
        const cleanId = String(r.enrollment_id || '').replace(/^ID:\s*/i, '').trim().toUpperCase();
        if (!cleanId) continue;
        const ex = await pool.query('SELECT 1 FROM admissions WHERE UPPER(TRIM(enrollment_id)) = $1 AND ctid::text <> $2 LIMIT 1', [cleanId, r.ctid]);
        if (ex.rowCount > 0) {
          await pool.query('DELETE FROM admissions WHERE ctid = $1::tid', [r.ctid]);
          summary.deletedRows++;
          summary.actions.push(`deleted_id_prefix_dup:${r.enrollment_id}->${cleanId}`);
        } else {
          await pool.query('UPDATE admissions SET enrollment_id = $1 WHERE ctid = $2::tid', [cleanId, r.ctid]);
          summary.actions.push(`trimmed_id_prefix:${r.enrollment_id}->${cleanId}`);
        }
      }

      const mapKeys = Object.keys(HARVESTED_SPLIT_MAP_V891);
      if (mapKeys.length > 0) {
        const hitMap = await pool.query(
          'SELECT ctid::text AS ctid, UPPER(TRIM(enrollment_id)) AS eid FROM admissions WHERE UPPER(TRIM(enrollment_id)) = ANY($1::text[])',
          [mapKeys]
        );
        for (const r of (hitMap.rows || [])) {
          const targetId = HARVESTED_SPLIT_MAP_V891[r.eid];
          if (!targetId || targetId === r.eid) continue;
          await remapReferences(r.eid, targetId);
          const ex = await pool.query('SELECT 1 FROM admissions WHERE UPPER(TRIM(enrollment_id)) = $1 LIMIT 1', [targetId]);
          if (ex.rowCount > 0) {
            await pool.query('DELETE FROM admissions WHERE ctid = $1::tid', [r.ctid]);
            summary.deletedRows++;
            summary.actions.push(`merged_mapped_split:${r.eid}->${targetId}`);
          } else {
            await pool.query('UPDATE admissions SET enrollment_id = $1 WHERE ctid = $2::tid', [targetId, r.ctid]);
            summary.promotedRows++;
            summary.actions.push(`renamed_mapped_split:${r.eid}->${targetId}`);
          }
        }
      }

      if (nameCol) {
        const ajayCheck = await pool.query("SELECT 1 FROM admissions WHERE UPPER(TRIM(enrollment_id)) = '2612-22312' LIMIT 1");
        if (ajayCheck.rowCount > 0) {
          const delAjay = await pool.query(
            `DELETE FROM admissions WHERE UPPER(TRIM(enrollment_id)) <> '2612-22312' AND enrollment_id LIKE '2612-%' AND LOWER(COALESCE(${nameCol}, '')) LIKE '%ajay%sharma%' RETURNING enrollment_id`
          );
          if (delAjay.rowCount > 0) {
            summary.deletedRows += delAjay.rowCount;
            summary.actions.push(`cleaned_ajay_preheal_dups:${delAjay.rowCount}`);
          }
        }
        const devCheck = await pool.query("SELECT 1 FROM admissions WHERE UPPER(TRIM(enrollment_id)) = '2611-21531A' LIMIT 1");
        if (devCheck.rowCount > 0) {
          const delDev = await pool.query(
            `DELETE FROM admissions WHERE UPPER(TRIM(enrollment_id)) <> '2611-21531A' AND enrollment_id LIKE '2611-%' AND LOWER(COALESCE(${nameCol}, '')) LIKE '%dev%kumar%tak%' RETURNING enrollment_id`
          );
          if (delDev.rowCount > 0) {
            summary.deletedRows += delDev.rowCount;
            summary.actions.push(`cleaned_dev_preheal_dups:${delDev.rowCount}`);
          }
        }
        const maheshCheck = await pool.query("SELECT 1 FROM admissions WHERE UPPER(TRIM(enrollment_id)) = '2612-22310' LIMIT 1");
        if (maheshCheck.rowCount > 0) {
          const delMahesh = await pool.query(
            `DELETE FROM admissions WHERE UPPER(TRIM(enrollment_id)) <> '2612-22310' AND enrollment_id LIKE '2612-%' AND LOWER(COALESCE(${nameCol}, '')) LIKE '%mahesh%kumar%prajapat%' RETURNING enrollment_id`
          );
          if (delMahesh.rowCount > 0) {
            summary.deletedRows += delMahesh.rowCount;
            summary.actions.push(`cleaned_mahesh_preheal_dups:${delMahesh.rowCount}`);
          }
        }
        const geetikaCheck = await pool.query("SELECT 1 FROM admissions WHERE UPPER(TRIM(enrollment_id)) = '2611-21287' LIMIT 1");
        if (geetikaCheck.rowCount > 0) {
          const delGeetika = await pool.query(
            `DELETE FROM admissions WHERE UPPER(TRIM(enrollment_id)) <> '2611-21287' AND enrollment_id LIKE '2611-%' AND LOWER(COALESCE(${nameCol}, '')) LIKE '%geetika%rathore%' RETURNING enrollment_id`
          );
          if (delGeetika.rowCount > 0) {
            summary.deletedRows += delGeetika.rowCount;
            summary.actions.push(`cleaned_geetika_preheal_dups:${delGeetika.rowCount}`);
          }
        }
      }

      const ordPaid = paidCol ? `COALESCE(NULLIF(REGEXP_REPLACE(${paidCol}::text, '[^0-9.]', '', 'g'), '')::numeric, 0) DESC,` : '';
      const ordCrs = crsCol ? `LENGTH(COALESCE(${crsCol}::text, '')) DESC,` : '';
      const dupEidRes = await pool.query(`
        WITH ranked AS (
          SELECT ctid, UPPER(TRIM(enrollment_id)) AS eid,
                 ROW_NUMBER() OVER (
                   PARTITION BY UPPER(TRIM(enrollment_id))
                   ORDER BY ${ordPaid} ${ordCrs} ctid DESC
                 ) AS rn
          FROM admissions
          WHERE enrollment_id IS NOT NULL AND TRIM(enrollment_id) <> ''
        )
        DELETE FROM admissions a USING ranked r
        WHERE a.ctid = r.ctid AND r.rn > 1
        RETURNING r.eid
      `);
      if (dupEidRes.rowCount > 0) {
        summary.deletedRows += dupEidRes.rowCount;
        summary.actions.push(`deduped_exact_eids:${dupEidRes.rowCount}`);
      }

      const selFields = [
        'ctid::text AS ctid',
        'UPPER(TRIM(enrollment_id)) AS eid',
        nameCol ? `COALESCE(${nameCol}::text, '') AS sname` : "'' AS sname",
        brCol ? `COALESCE(${brCol}::text, '') AS sbranch` : "'' AS sbranch",
        crsCol ? `COALESCE(${crsCol}::text, '') AS scourse` : "'' AS scourse",
        mobCol ? `COALESCE(${mobCol}::text, '') AS smobile` : "'' AS smobile",
        paidCol ? `COALESCE(NULLIF(REGEXP_REPLACE(${paidCol}::text, '[^0-9.]', '', 'g'), '')::numeric, 0) AS spaid` : '0 AS spaid'
      ].join(', ');

      const recentRes = await pool.query(
        `SELECT ${selFields} FROM admissions WHERE enrollment_id LIKE '2611-%' OR enrollment_id LIKE '2612-%'`
      );
      const rows = recentRes.rows || [];
      const existingEids = new Set(rows.map((r) => r.eid));

      let maxSeq2612 = 22314;
      for (const r of rows) {
        const m = /^2612-(22[0-8]\d\d)$/.exec(r.eid);
        if (m) {
          const n = parseInt(m[1], 10);
          if (n > maxSeq2612) maxSeq2612 = n;
        }
      }

      const canonicalRows = rows.filter((r) => !isTempRandomSplitId(r.eid, seedSet));
      const tempSplitRows = rows.filter((r) => isTempRandomSplitId(r.eid, seedSet));

      for (const tr of tempSplitRows) {
        const tName = normAlpha(tr.sname);
        const tBranch = normAlpha(tr.sbranch);
        const tPhone = normPhone10(tr.smobile);
        let twin = null;
        if (tName.length >= 4) {
          twin = canonicalRows.find((cr) => {
            const cName = normAlpha(cr.sname);
            if (!cName) return false;
            const sameName = (cName === tName) || (cName.length >= 6 && tName.length >= 6 && (cName.includes(tName) || tName.includes(cName)));
            if (!sameName) return false;
            const cBranch = normAlpha(cr.sbranch);
            const cPhone = normPhone10(cr.smobile);
            if (tPhone && cPhone && tPhone === cPhone) return true;
            if (tBranch && cBranch && (cBranch.includes(tBranch.slice(-8)) || tBranch.includes(cBranch.slice(-8)))) return true;
            return !tBranch || !cBranch;
          });
        }
        if (twin) {
          await remapReferences(tr.eid, twin.eid);
          await pool.query('DELETE FROM admissions WHERE ctid = $1::tid', [tr.ctid]);
          existingEids.delete(tr.eid);
          summary.deletedRows++;
          summary.actions.push(`merged_temp_split_twin:${tr.eid}->${twin.eid}`);
        } else {
          maxSeq2612 += 1;
          let nextId = `2612-${maxSeq2612}`;
          while (existingEids.has(nextId)) {
            maxSeq2612 += 1;
            nextId = `2612-${maxSeq2612}`;
          }
          await remapReferences(tr.eid, nextId);
          await pool.query('UPDATE admissions SET enrollment_id = $1 WHERE ctid = $2::tid', [nextId, tr.ctid]);
          existingEids.delete(tr.eid);
          existingEids.add(nextId);
          tr.eid = nextId;
          canonicalRows.push(tr);
          summary.promotedRows++;
          summary.actions.push(`promoted_temp_split_to_seq:${nextId}`);
        }
      }

      const decGroups = new Map();
      for (const cr of canonicalRows) {
        if (!cr.eid.startsWith('2612-')) continue;
        const kName = normAlpha(cr.sname);
        const kBr = normAlpha(cr.sbranch).slice(-12);
        if (kName.length < 5) continue;
        const gk = `${kName}|${kBr}`;
        if (!decGroups.has(gk)) decGroups.set(gk, []);
        decGroups.get(gk).push(cr);
      }
      for (const [_gk, grp] of decGroups.entries()) {
        if (grp.length <= 1) continue;
        grp.sort((a, b) => {
          const ap = PROTECTED_CANONICAL_OWNERS_V891[a.eid] ? 1 : 0;
          const bp = PROTECTED_CANONICAL_OWNERS_V891[b.eid] ? 1 : 0;
          if (ap !== bp) return bp - ap;
          const pa5 = /^\d{4}-5\d{4}$/.test(a.eid) ? 1 : 0; // v12.1.75: the portal's 5xxxx ID is the keeper (v12.1.74g)
          const pb5 = /^\d{4}-5\d{4}$/.test(b.eid) ? 1 : 0;
          if (pa5 !== pb5) return pb5 - pa5;
          const as = seedSet.has(a.eid) ? 1 : 0;
          const bs = seedSet.has(b.eid) ? 1 : 0;
          if (as !== bs) return bs - as;
          const seqA = isCanonicalSequentialId(a.eid) ? 1 : 0;
          const seqB = isCanonicalSequentialId(b.eid) ? 1 : 0;
          if (seqA !== seqB) return seqB - seqA;
          return a.eid.localeCompare(b.eid);
        });
        const keeper = grp[0];
        const kCrs = normAlpha(keeper.scourse);
        const kPh = normPhone10(keeper.smobile);
        for (let i = 1; i < grp.length; i++) {
          const cand = grp[i];
          if (PROTECTED_CANONICAL_OWNERS_V891[cand.eid] || seedSet.has(cand.eid)) continue;
          const cCrs = normAlpha(cand.scourse);
          const cPh = normPhone10(cand.smobile);
          const sameCourseOrBlank = (!cCrs || !kCrs || cCrs === kCrs || cCrs === 'samyak' || cCrs === 'imported');
          const samePhone = Boolean(kPh && cPh && kPh === cPh);
          if (sameCourseOrBlank || samePhone) {
            await remapReferences(cand.eid, keeper.eid);
            await pool.query('DELETE FROM admissions WHERE ctid = $1::tid', [cand.ctid]);
            summary.deletedRows++;
            summary.actions.push(`merged_dec_twin:${cand.eid}->${keeper.eid}`);
          }
        }
      }

      if (opts.triggerInternalHealers && INTERNAL_HEAL_POSTS_V891.length > 0) {
        summary.internalHealers = [];
        for (const hp of INTERNAL_HEAL_POSTS_V891) {
          const r = await callLocalPost(hp);
          summary.internalHealers.push(r);
        }
      }

      const cntAfter = await pool.query('SELECT COUNT(*)::int AS c FROM admissions');
      summary.activeAdmissionsAfter = (cntAfter.rows[0] || {}).c || 0;
      lastHealTsV891 = Date.now();
      return summary;
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : String(err) };
    } finally {
      inFlightHealV891 = null;
    }
  })();

  return inFlightHealV891;
}

module.exports = function mountSamyakV891LiveSplitHealer(app) {
  if (!app || app.__smyk891Mounted) return;
  app.__smyk891Mounted = true;

  app.post('/api/v89/heal-live-split-ids', async (_req, res) => {
    const out = await runLiveSplitIdHealV891({ force: true, triggerInternalHealers: true });
    res.status(200).json(out);
  });

  app.use(async (req, res, next) => {
    try {
      const p = String(req.path || '');
      if (req.headers['x-samyak-internal-heal'] === 'v891') return next();
      if (p === '/api/v44/inbound-sheets-sync/pull-now' || p === '/api/v83/inbound-sheets-sync/pull-now') {
        res.on('finish', () => {
          setTimeout(() => {
            runLiveSplitIdHealV891({ force: true, triggerInternalHealers: true }).catch(() => {});
          }, 200);
        });
        return next();
      }
      if (
        p.startsWith('/api/v86/') ||
        p.startsWith('/api/v87/') ||
        p.startsWith('/api/v80/forensic')
      ) {
        await runLiveSplitIdHealV891({ force: false, triggerInternalHealers: false });
      }
    } catch (_e) {}
    return next();
  });

  setTimeout(() => {
    runLiveSplitIdHealV891({ force: true, triggerInternalHealers: true }).catch(() => {});
  }, 3500);
};
