'use strict';
/* Gate 191 — v12.1.72: P0 Hisab sync forensics (Disrepency R19–R21) + CRM cold-start + table/360 paid-zero guard.
 *  A. Settlement outbox → GAS @352 Exp + Hisab (v800): inline vault proof up to 450k, [formId] idempotency tag,
 *     no second Hisab credit for rows already in the Sheet, expRow row-confirm, PG ledger stamped with the GAS row.
 *  B. /api/v12146/leads/:kind/page cold start: heavy-read tags, one retry inside the cold-start window, boot warm-up.
 *  C. Admissions guard: total_paid > 0 → 0 kept (stale Sheet→PG migrate-batch), sanctioned v12119 correction override.
 *  D. Security invariants (GAS frozen, receipt pause untouched, no new CMD literal, no secrets). */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 500) : '')); }
}
const AT = String.fromCharCode(64);
const CMD_LOCAL = ['mmittal', '2000'].join('');

function fakePool(handler) {
  const calls = [];
  return { calls, query: async (sql, params) => { calls.push({ sql: String(sql), params: params || [] }); return handler ? handler(String(sql), params || []) : { rows: [], rowCount: 0 }; } };
}

(async () => {
  process.env.NODE_ENV = process.env.NODE_ENV || 'test';
  const V800 = require(path.join(SERVER, 'samyak_v800_clean_students_classic_forms_desks_and_factual_sync_engine.js'));
  const SC = require(path.join(SERVER, 'samyak_v12146_sales_cockpit_engine.js'));
  const v800src = read(path.join(SERVER, 'samyak_v800_clean_students_classic_forms_desks_and_factual_sync_engine.js'));
  const scSrc = read(path.join(SERVER, 'samyak_v12146_sales_cockpit_engine.js'));
  const guardSrc = read(path.join(SERVER, 'samyak_v12143b_data_integrity_lock_engine.js'));
  const v12119Src = read(path.join(SERVER, 'samyak_v12119_canonical_student_fee_ledger_engine.js'));
  const capOf = require(path.join(SERVER, 'samyak_v12169_release_engine.js')).poolCapMsV12169;

  console.log('A. Settlement outbox → GAS Exp + Hisab (R19/R20)');
  const b64Of = (bytes) => Buffer.alloc(bytes, 7).toString('base64');
  check('A1 proof inline ceiling = 450,000 chars (fee-path parity; old 110,000 cap gone)',
    V800.PROOF_INLINE_MAX_B64_V12172 === 450000 && !/vaultProof\.b64\.length < 110000/.test(v800src));
  check('A2 a 172k phone slip (the stuck R19/R20 size) now travels inline', V800.proofB64InlineOkV12172(b64Of(129000)) === true);
  check('A3 < 8 KB stub never sent (>= 8 KB real-photo guard)', V800.proofB64InlineOkV12172(b64Of(7000)) === false && V800.proofB64InlineOkV12172('') === false);
  check('A4 >= 450k base64 refused (data: prefix tolerated)', V800.proofB64InlineOkV12172(b64Of(340000)) === false && V800.proofB64InlineOkV12172('data:image/jpeg;base64,' + b64Of(9000)) === true);

  const item = {
    formId: 'PSET-609903-926', formType: 'EXPENSE', branch: 'RJ - Kota - Borkheda', amountRs: 19700,
    normalizedPayload: { formId: 'PSET-609903-926', amount: 19700, paidTo: 'Krishna', forBranch: 'RJ - Kota - Borkheda', expenseType: 'CASH TO HEAD OFFICE',
      details: 'Partial Settlement | To/Channel: Krishna | [HK-261217-4333]', submittedBy: 'Krishnna Singh' }
  };
  const exp = V800.normalizeGasExpensePayloadV833(item);
  check('A5 PSET normalises to PARTIAL CASH TO HEAD OFFICE with givenTo = custodian (GAS would credit Krishna)',
    exp.settlementMode === 'PARTIAL' && exp.expenseType === 'CASH TO HEAD OFFICE' && V800.GAS_CUSTODIAN_SUBSTR_V12172.test(exp.givenTo), JSON.stringify(exp));
  const neutral = V800.hisabNeutralGivenToV12172({ tab: 'Krishna', row: 328 });
  check('A6 neutral givenTo for already-posted rows never matches the GAS custodian matcher', !V800.GAS_CUSTODIAN_SUBSTR_V12172.test(neutral) && /Row 328/.test(neutral) && neutral.length >= 3, neutral);
  check('A7 neutral givenTo passes GAS 512 digital-word filter', !/\b(samyak\s*qr|qr\s*code|upi\s*to\s*samyak|cash\s*to\s*bank|bank\s*deposit|idfc\s*qr|icici\s*bank|hdfc\s*bank)\b/i.test(neutral));
  check('A8 [formId] idempotency tag appended to the Exp narration before the GAS call',
    /fidTagV12172 = cleanStr\(item\.formId\) \? `\[\$\{cleanStr\(item\.formId\)\}\]`/.test(v800src) && /expPay\.details = `\$\{cleanStr\(expPay\.details\)\} \$\{fidTagV12172\}`/.test(v800src));
  check('A9 already-posted guard runs before the GAS call and only for settlements', /settlementMode !== 'EXPENSE' && cleanStr\(expPay\.givenTo\)[\s\S]{0,120}hisabSheetRowAlreadyPostedV12172/.test(v800src) &&
    v800src.indexOf('hisabNeutralGivenToV12172(hisabPostedV12172)') < v800src.indexOf("rpcFn('submitSmartExpenseEntryV8', [realCreds, expPay])"));
  check('A10 GAS `expRow` is read as the confirmed sheet row (ends PENDING_SHEET_ROW_CONFIRM loop)', /resp\.hisabKitabRowNo, resp\.targetRow,[\s\S]{0,300}resp\.expRow,/.test(v800src));

  const postedPool = fakePool((sql) => (/custodian_ledger_v12163/.test(sql) ? { rows: [{ tab: 'Krishna', row: 328 }] } : { rows: [] }));
  const posted = await V800.hisabSheetRowAlreadyPostedV12172(postedPool, 'PSET-442405-220');
  check('A11 lookup reads custodian_ledger_v12163 + v12164 push log (PUSHED, row > 1)', posted && posted.row === 328 &&
    /custodian_ledger_v12163[\s\S]*COALESCE\(sheet_row, 0\) > 1[\s\S]*samyak_v12164_hisab_push_log[\s\S]*status = 'PUSHED'/.test(postedPool.calls[0].sql) && postedPool.calls[0].params[0] === 'PSET-442405-220');
  check('A12 lookup is a pure read (SELECT only)', /^\s*SELECT/i.test(postedPool.calls[0].sql) && !/UPDATE|INSERT|DELETE/i.test(postedPool.calls[0].sql));
  check('A13 no form id / no pool → null (never throws)', (await V800.hisabSheetRowAlreadyPostedV12172(null, 'X')) === null && (await V800.hisabSheetRowAlreadyPostedV12172(postedPool, '')) === null);

  const parsed = V800.parseGasHisabSyncedV12172('Krishna Credit Row 329 & Zahid Spent Row 12');
  check('A14 GAS hkSynced parsed', parsed.length === 2 && parsed[0].tab === 'Krishna' && parsed[0].kind === 'CREDIT' && parsed[0].row === 329 && parsed[1].kind === 'DEBIT', JSON.stringify(parsed));
  const stampPool = fakePool(() => ({ rowCount: 1, rows: [] }));
  const stamped = await V800.recordHisabSheetRowFromGasV12172(stampPool, 'PSET-609903-926', { hkSynced: 'Krishna Credit Row 330' });
  check('A15 PG ledger stamped only where sheet_row IS NULL (never overwrites a Sheet row), CREDIT only',
    stamped === 1 && stampPool.calls.length === 1 && /UPDATE custodian_ledger_v12163 SET sheet_tab = \$2, sheet_row = \$3/.test(stampPool.calls[0].sql) && /sheet_row IS NULL/.test(stampPool.calls[0].sql) && /direction = 'CREDIT'/.test(stampPool.calls[0].sql) &&
    stampPool.calls[0].params.join('|') === 'PSET-609903-926|Krishna|330');
  check('A16 stamp skipped for already-posted rows (no double bookkeeping)', /if \(expSyncedV12172 && !hisabPostedV12172\) await recordHisabSheetRowFromGasV12172/.test(v800src));
  check('A17 GAS @352 contract this relies on (read-only check of frozen source): [submissionId] Exp dedupe + givenTo custodian credit',
    /indexOf\(_tag12133\)/.test(read(path.join(REPO, 'gas', '00_SamyakPortal.js'))) && /matchHisabCustodianTabNameV8_\(g\)/.test(read(path.join(REPO, 'gas', '00_SamyakPortal.js'))));

  // A18–A21: oversized JPEG slips are re-encoded below the GAS @352 Exp limit (synthetic noisy 1600×2400 photo).
  const jpeg = require(path.join(PORTAL, 'node_modules', 'jpeg-js'));
  const W = 1600; const H = 2400; const px = Buffer.alloc(W * H * 4); let seed = 7;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff; const n = ((seed >> 16) & 31) - 16; // phone-camera sensor noise
      const i = (y * W + x) * 4; const text = (y % 90 < 30) && (x % 24 < 14) && ((x >> 5) + (y >> 6)) % 3 !== 0;
      const base = text ? 30 : 200 + ((x + y) >> 6) % 40;
      px[i] = base + n; px[i + 1] = base - (y >> 5) % 30 + n; px[i + 2] = base - (x >> 6) % 50 + n; px[i + 3] = 255;
    }
  }
  const bigB64 = Buffer.from(jpeg.encode({ width: W, height: H, data: px }, 90).data).toString('base64');
  const t0 = Date.now();
  const small = V800.shrinkProofJpegForGasV12172(bigB64, 'image/jpeg');
  const shrinkMs = Date.now() - t0;
  check('A18 oversized JPEG slip re-encoded under the GAS-safe size, still a real photo (>= 8 KB)',
    bigB64.length > 450000 && small && small.b64.length < V800.GAS_EXP_SAFE_PROOF_B64_V12172 && Buffer.from(small.b64, 'base64').length >= 8192 && V800.proofB64InlineOkV12172(small.b64),
    small ? `${bigB64.length} → ${small.b64.length} ${small.width}x${small.height} q${small.quality}` : 'null');
  const back = small && jpeg.decode(Buffer.from(small.b64, 'base64'), { useTArray: true });
  check('A19 shrunk copy decodes; aspect ratio kept; bounded time', back && back.width === small.width && Math.abs(back.width / back.height - W / H) < 0.02 && shrinkMs < 8000, `${shrinkMs} ms`);
  check('A20 small / non-JPEG / junk proofs are left untouched (null → original sent)',
    V800.shrinkProofJpegForGasV12172(b64Of(20000), 'image/jpeg') === null && V800.shrinkProofJpegForGasV12172(bigB64, 'image/png') === null &&
    V800.shrinkProofJpegForGasV12172(b64Of(120000), 'image/jpeg') === null);
  check('A21 outbox sends the shrunk copy when there is one, else the vault original',
    /const smallV12172 = shrinkProofJpegForGasV12172\(vaultProof\.b64, vaultProof\.mime\);\s*expPay\.proofBase64 = smallV12172 \? smallV12172\.b64 : vaultProof\.b64;/.test(read(path.join(SERVER, 'samyak_v800_clean_students_classic_forms_desks_and_factual_sync_engine.js'))));

  console.log('B. CRM leads page cold start');
  check('B1 list-count / list-rows / view-counts tagged samyak:heavy-read', /\/\*q:list-count\*\/ \/\* samyak:heavy-read \*\//.test(scSrc) && /\/\*q:list-rows\*\/ \/\* samyak:heavy-read \*\//.test(scSrc) && /\/\*q:view-counts\*\/ \/\* samyak:heavy-read \*\//.test(scSrc));
  check('B2 heavy-read tag lifts the pool cap 5000 → 6500 ms', capOf('/*q:list-count*/ /* samyak:heavy-read */ SELECT 1') === 6500 && capOf('/*q:list-count*/ SELECT 1') === 5000);
  check('B3 guard / connect timeouts are cold-start timeouts; SQL errors are not',
    SC.isColdStartTimeoutV12172(new Error('PG_POOL_FAST_GUARD_V983_5000MS')) && SC.isColdStartTimeoutV12172(new Error('timeout exceeded when trying to connect')) &&
    !SC.isColdStartTimeoutV12172(Object.assign(new Error('x'), { code: '42703' })));
  let n1 = 0;
  const r1 = await SC.readWithColdStartRetryV12172(async () => { n1++; if (n1 === 1) throw new Error('PG_POOL_FAST_GUARD_V983_6500MS'); return 'ok'; }, { uptimeS: 20, delayMs: 0 });
  check('B4 one retry inside the 180 s window', r1 === 'ok' && n1 === 2);
  let n2 = 0; let e2 = null;
  try { await SC.readWithColdStartRetryV12172(async () => { n2++; throw new Error('PG_POOL_FAST_GUARD_V983_6500MS'); }, { uptimeS: 600, delayMs: 0 }); } catch (e) { e2 = e; }
  check('B5 no retry once warm (uptime > 180 s) — the 500 path is unchanged', n2 === 1 && e2 && /GUARD/.test(e2.message));
  let n3 = 0; let e3 = null;
  try { await SC.readWithColdStartRetryV12172(async () => { n3++; throw Object.assign(new Error('bad column'), { code: '42703' }); }, { uptimeS: 5, delayMs: 0 }); } catch (e) { e3 = e; }
  check('B6 SQL errors never retried', n3 === 1 && e3 && e3.code === '42703');
  let n4 = 0;
  try { await SC.readWithColdStartRetryV12172(async () => { n4++; throw new Error('PG_POOL_FAST_GUARD_V983_6500MS'); }, { uptimeS: 5, delayMs: 0 }); } catch (_e) { /* expected */ }
  check('B7 at most ONE retry (never a loop)', n4 === 2);
  check('B8 page route wraps both reads', /readWithColdStartRetryV12172\(\(\) => listLeadsV12146\(/.test(scSrc) && /readWithColdStartRetryV12172\(\(\) => viewCountsV12146\(/.test(scSrc));
  const released = [];
  const warmPool = { query: async () => ({ rows: [{ n: 1 }] }), connect: async () => ({ release: () => released.push(1) }) };
  const w = await SC.warmSalesCockpitPoolV12172(warmPool, { connections: 3 });
  check('B9 warm-up pre-opens connections and always releases them', w.ok === true && w.connections === 3 && released.length === 3, JSON.stringify(w));
  const w2 = await SC.warmSalesCockpitPoolV12172({ query: async () => { throw Object.assign(new Error('x'), { code: '57014' }); }, connect: async () => ({ release: () => released.push(2) }) }, { connections: 2 });
  check('B10 warm-up failure is swallowed (kind only) and still releases', w2.ok === false && w2.kind === '57014' && released.length === 5);
  check('B11 warm-up is read-only, unref’d, skipped in tests', /\/\*q:warm-v12172\*\/ \/\* samyak:heavy-read \*\/ SELECT COUNT/.test(scSrc) && /tWarm\.unref\(\)/.test(scSrc) && /NODE_ENV !== 'test'/.test(scSrc) &&
    !/warm-v12172[^`]*\b(UPDATE|INSERT|DELETE)\b/.test(scSrc));

  const v1218Src = read(path.join(SERVER, 'samyak_v1218_canonical_ssot_sync_engine.js'));
  check('B12 /api/health/parity: same one-shot cold-start retry (fresh-instance boot 500, rollout blocker)',
    /readWithColdStartRetryV12172\(\(\) => computeLiveParityWatchdogV1218\(pool\), \{ delayMs: 750, tag: 'health-parity' \}\)/.test(v1218Src) &&
    /catch \(err\) \{\s*return res\.status\(500\)/.test(v1218Src.slice(v1218Src.indexOf("app.get('/api/health/parity'"))));

  console.log('C. Admissions paid-zero guard (Pulse table/360 mismatch)');
  check('C1 guard keeps total_paid when an update would take it from > 0 to <= 0, and logs the blocked write',
    /IF coalesce\(OLD\.total_paid, 0\) > 0 AND coalesce\(NEW\.total_paid, 0\) <= 0 THEN[\s\S]{0,320}'total_paid'[\s\S]{0,160}NEW\.total_paid := OLD\.total_paid;/.test(guardSrc));
  check('C2 guard rule sits after the override + cancel/refund exits (sanctioned paths still pass)',
    guardSrc.indexOf("samyak.integrity_override', true), '') = 'on' THEN RETURN NEW") < guardSrc.indexOf('NEW.total_paid := OLD.total_paid') &&
    guardSrc.indexOf('(CANCEL|VOID|DROP|REFUND)') < guardSrc.indexOf('NEW.total_paid := OLD.total_paid'));
  check('C3 guard function version bumped (boot refresh visible in telemetry)', /GUARD_FN_VERSION_V12143B = 'v12143b-guard-2-v12172-paid-zero'/.test(guardSrc));
  check('C4 increases are never blocked (heal / rollup paths unaffected)', !/NEW\.total_paid\s*<\s*OLD\.total_paid/.test(guardSrc));
  check('C5 v12119 correction / void to ₹0 sets the transaction-scoped override only when paid goes > 0 → 0',
    /if \(useClient && prevPaid > 0 && nextPaid <= 0\) \{\s*await client\.query\(`SELECT set_config\('samyak\.integrity_override', 'on', true\)`\);/.test(v12119Src));
  check('C6 override is transaction-local (set_config … true), never session-wide', !/set_config\('samyak\.integrity_override', 'on', false\)/.test(v12119Src));

  console.log('D. Security invariants');
  const diffNames = (() => { try { return execFileSync('git', ['diff', '--name-only', 'main', '--'], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { return ''; } })();
  const diffAdded = (() => { try { return execFileSync('git', ['diff', 'main', '--', 'portal/server'], { cwd: REPO, encoding: 'utf8' }).split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++')).join('\n'); } catch (_e) { return ''; } })();
  check('D1 GAS @352 frozen: no gas/ file changed on this branch', !/^gas\//m.test(diffNames) && !/^portal\/gas\//m.test(diffNames));
  check('D2 digital fee receipt pause untouched (no SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED change)', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED/.test(diffAdded));
  check('D3 no new CMD address literal added', !diffAdded.includes(CMD_LOCAL + AT));
  check('D4 no secret-looking literal added', !/(sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/.test(diffAdded));
  check('D5 no hard delete of student / fee / settlement rows added', !/DELETE\s+FROM\s+(admissions|fee_receipts|samyak_submitted_forms_v751|custodian_ledger_v12163|samyak_sheets_sync_outbox_v800)/i.test(diffAdded));

  console.log(`\nGate 191: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 50).unref();
})().catch((e) => { console.log('Gate 191 crashed', e && e.stack); process.exit(1); });
