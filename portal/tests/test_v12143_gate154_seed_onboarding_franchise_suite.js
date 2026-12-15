'use strict';
/**
 * GATE 154 — v12.1.43 final fixes (offline, no network, no DB):
 *  154.1 Seed anomalies: SMYK-235 unique = RS-CIT; Data Science clone re-coded SMYK-522 + archived (non-Govt);
 *        SMYK-354 BCom JNU = ₹17,750/yr (Fee Schedule); both seed files agree.
 *  154.2 Onboarding one-time lock is race-safe: insertOnboardingOnceV12143 (advisory lock + in-tx re-check + in-flight guard).
 *  154.3 Students Exam Form: Certification Body offers NIOS, Distance and Documents.
 *  154.4 Franchise (Dev): Yesterday / Last 30 Days / calendar Last Month presets, Clear Dates, multi-stage, Prev/Next across pages.
 */
process.env.DISABLE_EXTERNAL_GAS_SYNC = '1';
const fs = require('fs');
const path = require('path');
const SRV = path.join(__dirname, '..', 'server');
const CDN = path.join(__dirname, '..', 'public', 'portal-cdn', 'v260');
let fails = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (!cond) fails++; };

(async () => {
  // 154.1 seeds
  const fees = require(path.join(SRV, 'seed_fees_v259.json')).courses;
  const solid = require(path.join(SRV, 'seed_solid_catalogs_v940.json'))['seed_fees_v259.json'].courses;
  for (const [nm, cs] of [['seed_fees_v259', fees], ['seed_solid_catalogs_v940', solid]]) {
    const c235 = cs.filter(c => c.code === 'SMYK-235');
    const c522 = cs.filter(c => c.code === 'SMYK-522');
    const c354 = cs.find(c => c.code === 'SMYK-354');
    const c353 = cs.find(c => c.code === 'SMYK-353');
    ok(c235.length === 1 && /RS-CIT/.test(c235[0].name), `154.1 ${nm}: SMYK-235 unique and = RS-CIT`);
    ok(c522.length === 1 && /Data Science & AI \(6 Months\)/.test(c522[0].name) && c522[0].isArchived === true && c522[0].brand !== 'RKCL' && c522[0].cert !== 'RKCL', `154.1 ${nm}: SMYK-522 Data Science clone archived, not RKCL`);
    ok(c354 && /BCom from JNU/.test(c354.name) && c354.metro === 17750 && c354.nonMetro === 17750, `154.1 ${nm}: SMYK-354 BCom JNU = 17750/yr`);
    ok(c353 && /MA from SGVU/.test(c353.name) && /NOT_IN_FEE_SCHEDULE/.test(c353.feeBasisV12143 || ''), `154.1 ${nm}: SMYK-353 flagged NOT_IN_FEE_SCHEDULE for CMD`);
  }

  // 154.2 onboarding race-safe insert
  const hr = require(path.join(SRV, 'samyak_v820_centralized_hr_master_engine.js'));
  ok(typeof hr.insertOnboardingOnceV12143 === 'function', '154.2 insertOnboardingOnceV12143 exported');
  const db = { rows: [], log: [] };
  const mkPool = () => ({
    query: async () => ({ rows: [] }),
    connect: async () => ({
      query: async (sql, params) => {
        db.log.push(String(sql).trim().split(/\s+/).slice(0, 2).join(' '));
        if (/^SELECT onboarding_id/i.test(String(sql).trim())) {
          const mob = params[1];
          return { rows: db.rows.filter(r => r.mobile === mob) };
        }
        return { rows: [] };
      },
      release: () => {}
    })
  });
  const pool = mkPool();
  const ins = (mobile) => (client) => { db.rows.push({ mobile }); return client.query('INSERT x', []); };
  const r1 = await hr.insertOnboardingOnceV12143(pool, { mobile: '9876543210', email: 'a@gmail.com' }, ins('9876543210'));
  const r2 = await hr.insertOnboardingOnceV12143(pool, { mobile: '9876543210', email: 'a@gmail.com' }, ins('9876543210'));
  ok(r1.inserted === true && db.rows.length === 1, '154.2 first submit inserts once');
  ok(r2.inserted === false && r2.alreadySubmitted === true && /Already Submitted!/.test(r2.message) && /No further submission is required\./.test(r2.message) && db.rows.length === 1, '154.2 repeat submit blocked with exact "Already Submitted!" message, no DB duplicate');
  ok(db.log.some(l => /pg_advisory_xact_lock/i.test(l) || /^SELECT pg_advisory_xact_lock/i.test(l)) || db.log.includes('SELECT pg_advisory_xact_lock(hashtext($1))'), '154.2 advisory lock taken');
  // concurrent double-tap: second call while first still in flight
  let release;
  const slow = (client) => new Promise(res => { release = () => { db.rows.push({ mobile: '9123456780' }); res(client.query('INSERT y', [])); }; });
  const pA = hr.insertOnboardingOnceV12143(pool, { mobile: '9123456780' }, slow);
  await new Promise(r => setTimeout(r, 20));
  const rB = await hr.insertOnboardingOnceV12143(pool, { mobile: '9123456780' }, ins('9123456780'));
  release();
  const rA = await pA;
  ok(rA.inserted === true && rB.alreadySubmitted === true && db.rows.filter(r => r.mobile === '9123456780').length === 1, '154.2 concurrent double-tap -> exactly one row');

  // 154.3 exam form options (source + catalog hook)
  const v735Src = fs.readFileSync(path.join(SRV, 'samyak_v735_forms_certs_phones_engine.js'), 'utf8');
  const v1049Src = fs.readFileSync(path.join(SRV, 'samyak_v1049_central_automation_tab_unified_help_and_failfast_parity.js'), 'utf8');
  const examLine = (v735Src.split('\n').find(l => /key: 'examBody', label: 'Certification Body'/.test(l)) || '');
  ok(/NIOS/.test(examLine) && /Distance University Exam/.test(examLine) && /Documents \(/.test(examLine), '154.3 Certification Body: NIOS + Distance + Documents (base schema)');
  ok(/'Documents \(Marksheet \/ Certificate \/ Migration Request\)'/.test(v1049Src), '154.3 catalog hook keeps Documents option');

  // 154.4 franchise
  const pgSrc = fs.readFileSync(path.join(SRV, 'samyak_v12128_verticals_pg_expenses_mm_parity_engine.js'), 'utf8');
  const uiSrc = fs.readFileSync(path.join(CDN, 'samyak-v854-franchise-meritto-b2b.js'), 'utf8');
  ok(/datePresetF === 'YESTERDAY'/.test(pgSrc) && /datePresetF === 'LAST_30_DAYS'/.test(pgSrc) && /prevYmV12143/.test(pgSrc), '154.4 pg-page: YESTERDAY, LAST_30_DAYS, calendar LAST_MONTH');
  ok(/= ANY\(\$\$\{idx\+\+\}::text\[\]\)/.test(pgSrc) && /stageListV12143/.test(pgSrc), '154.4 pg-page: multi-stage ANY()');
  ok(/value="YESTERDAY"/.test(uiSrc) && /value="LAST_30_DAYS"/.test(uiSrc) && /smyk854ClearDatesV12143/.test(uiSrc), '154.4 UI: Yesterday / Last 30 Days presets + Clear Dates');
  ok(/smyk854-stage-cb-v12143/.test(uiSrc) && /function effStage854V12143/.test(uiSrc), '154.4 UI: multi-stage picker');
  ok(/fetchAdjacentNavPageV12143/.test(uiSrc) && /navFilterParamsV12143\(1, 100\)/.test(uiSrc), '154.4 UI: Prev/Next crosses pages with active filters');

  console.log(fails ? `\nGATE 154 FAILED (${fails})` : '\nGATE 154 PASSED');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('GATE 154 ERROR', e && e.stack || e); process.exit(1); });
