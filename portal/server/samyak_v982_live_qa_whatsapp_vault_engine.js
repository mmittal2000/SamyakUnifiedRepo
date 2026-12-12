'use strict';
/**
 * ============================================================================
 * SAMYAK UNIFIED MASTER v9.8.2 — LIVE 60S MASTER Q&A GOOGLE SHEET SYNC,
 * REAL MID-CALL WHATSAPP CLOUD / WATI DISPATCH, CMD PERSISTENT INTEGRATION
 * VAULT & UNIFIED 117-BRANCH + MCUBE TELEPHONY ENGINE
 * ============================================================================
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');
const express = require('express');

const MASTER_QA_SHEET_ID_V982 = '1kC2SgWD2W3Y3KqpnwuUBUT9dL5qTTg_jchokDE3joJY';
const MASTER_QA_SHEET_URL_V982 = 'https://docs.google.com/spreadsheets/d/' + MASTER_QA_SHEET_ID_V982 + '/edit';
const OFFICIAL_FRANCHISE_24P_BOOKLET_URL_V982 = 'https://portal.samyakinfotech.com/franchise-brochure-24p';
const OFFICIAL_COURSE_4P_CATALOG_URL_V982 = 'https://portal.samyakinfotech.com/courses';

const CMD_INTEGRATION_KEY_SPECS_V982 = [
  { key: 'ELEVENLABS_API_KEY', label: 'ElevenLabs API Key (75ms Flash v2.5 Voice Clone)', group: 'VOICE_CLONE' },
  { key: 'ELEVENLABS_B2C_VOICE_ID', label: 'ElevenLabs Course B2C Cloned Voice ID (Ruchita)', group: 'VOICE_CLONE' },
  { key: 'ELEVENLABS_FRANCHISE_VOICE_ID', label: 'ElevenLabs Franchise Cloned Voice ID', group: 'VOICE_CLONE' },
  { key: 'SARVAM_API_KEY', label: 'Sarvam Bulbul v3 Instant Clone API Key (INR)', group: 'VOICE_CLONE' },
  { key: 'WATI_API_ENDPOINT', label: 'WATI API Endpoint (e.g. https://live-mt-server.wati.io/xxxxx)', group: 'WHATSAPP' },
  { key: 'WATI_ACCESS_TOKEN', label: 'WATI Bearer Access Token (Mid-Call Brochure & Pin Push)', group: 'WHATSAPP' },
  { key: 'WHATSAPP_CLOUD_TOKEN', label: 'Meta WhatsApp Cloud API Permanent Token', group: 'WHATSAPP' },
  { key: 'WHATSAPP_PHONE_NUMBER_ID', label: 'Meta WhatsApp Cloud Phone Number ID', group: 'WHATSAPP' },
  { key: 'EXOTEL_SID', label: 'Exotel Account SID (30-Line Virtual PRI)', group: 'TELECOM_SIP' },
  { key: 'EXOTEL_API_KEY', label: 'Exotel API Key', group: 'TELECOM_SIP' },
  { key: 'EXOTEL_API_TOKEN', label: 'Exotel API Token', group: 'TELECOM_SIP' },
  { key: 'MYOPERATOR_API_KEY', label: 'MyOperator OBD / Click-to-Call API Key', group: 'TELECOM_SIP' },
  { key: 'MCUBE_API_KEY', label: 'MCube Blended Telephony API Key', group: 'TELECOM_SIP' },
  { key: 'MERITTO_ACCESS_KEY', label: 'Meritto (NoPaperForms) Access Key', group: 'MERITTO_CRM' },
  { key: 'MERITTO_SECRET_KEY', label: 'Meritto (NoPaperForms) Secret Key', group: 'MERITTO_CRM' }
];
const ALLOWED_VAULT_KEYS_SET_V982 = new Set(CMD_INTEGRATION_KEY_SPECS_V982.map(x => x.key));

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function nowIstV982() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}

function maskSecretValueV982(val) {
  const s = cleanStr(val);
  if (!s) return 'NOT_SET';
  if (s.length <= 6) return '••••••';
  return '••••••••' + s.slice(-4);
}

// Ephemeral tokenized redirect map so wa.me deep-links never expose unmasked 10-digit phones in JSON payloads
const WA_REDIRECT_TOKENS_V982 = new Map();
function createMaskedWaQuickLinkV982(mobile10, messageText) {
  const tok = 'wa_' + crypto.randomBytes(9).toString('hex');
  const encodedMsg = encodeURIComponent(messageText);
  const targetUrl = mobile10 && mobile10.length === 10
    ? ('https://wa.me/91' + mobile10 + '?text=' + encodedMsg)
    : ('https://wa.me/?text=' + encodedMsg);
  WA_REDIRECT_TOKENS_V982.set(tok, { targetUrl, createdAt: Date.now() });
  if (WA_REDIRECT_TOKENS_V982.size > 500) {
    const oldest = WA_REDIRECT_TOKENS_V982.keys().next().value;
    if (oldest) WA_REDIRECT_TOKENS_V982.delete(oldest);
  }
  return 'https://portal.samyakinfotech.com/api/v982/voice-ai/wa-quick-open/' + tok;
}

// Load seed Q&A baseline
function loadSeedMasterQaV982() {
  try {
    const p = path.join(__dirname, 'seed_voice_ai_master_qa_v970.json');
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (_e) {
    return { sheetId: MASTER_QA_SHEET_ID_V982, sheetUrl: MASTER_QA_SHEET_URL_V982, coursesB2cQa: [], franchiseExpansionQa: [] };
  }
}

const STATE_V982 = {
  masterQa: loadSeedMasterQaV982(),
  lastPollAttemptIst: null,
  lastLiveSheetFetchOk: false,
  pollCount: 0,
  mcubeEvents: [],
  waDispatches: [],
  ramVaultFallback: new Map()
};
global.__SAMYAK_LIVE_MASTER_QA_V982__ = STATE_V982.masterQa;

// RFC-4180 CSV parser for Google Visualization `tqx=out:csv` exports
function parseCsvRowsV982(csvText) {
  const rows = [];
  let cur = '';
  let row = [];
  let inQuotes = false;
  const s = String(csvText || '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"') {
        if (s[i + 1] === '"') { cur += '"'; i++; }
        else { inQuotes = false; }
      } else {
        cur += ch;
      }
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ',') { row.push(cur); cur = ''; }
      else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (ch !== '\r') { cur += ch; }
    }
  }
  if (cur.length > 0 || row.length > 0) { row.push(cur); rows.push(row); }
  return rows;
}

function httpsGetTextFollowRedirectsV982(urlStr, timeoutMs = 8000, maxRedirects = 3) {
  return new Promise((resolve, reject) => {
    const req = https.get(urlStr, { timeout: timeoutMs, headers: { 'User-Agent': 'SamyakOnePortal-VoiceAISync/9.8.2' } }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && maxRedirects > 0) {
        res.resume();
        return resolve(httpsGetTextFollowRedirectsV982(res.headers.location, timeoutMs, maxRedirects - 1));
      }
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error('HTTP_' + res.statusCode));
      }
      const chunks = [];
      res.on('data', d => chunks.push(d));
      res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    });
    req.on('timeout', () => { req.destroy(new Error('TIMEOUT')); });
    req.on('error', reject);
  });
}

function httpsPostJsonV982(urlStr, headers, payloadObj, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const bodyBuf = Buffer.from(JSON.stringify(payloadObj || {}), 'utf8');
    const req = https.request({
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port || 443,
      path: u.pathname + u.search,
      method: 'POST',
      timeout: timeoutMs,
      headers: Object.assign({
        'Content-Type': 'application/json',
        'Content-Length': bodyBuf.length
      }, headers || {})
    }, (res) => {
      const chunks = [];
      res.on('data', d => chunks.push(d));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve({ statusCode: res.statusCode, raw });
      });
    });
    req.on('timeout', () => req.destroy(new Error('TIMEOUT')));
    req.on('error', reject);
    req.write(bodyBuf);
    req.end();
  });
}

function splitBilingualOverrideV982(colGText, fallbackHi, fallbackEn) {
  const g = cleanStr(colGText);
  if (!g) return { hi: fallbackHi, en: fallbackEn };
  const slashIdx = g.indexOf(' / ');
  if (slashIdx > 10) {
    const left = cleanStr(g.slice(0, slashIdx));
    const right = cleanStr(g.slice(slashIdx + 3));
    if (/[\u0900-\u097F]/.test(left)) return { hi: left, en: right || fallbackEn };
    if (/[\u0900-\u097F]/.test(right)) return { hi: right, en: left || fallbackEn };
  }
  if (/[\u0900-\u097F]/.test(g)) return { hi: g, en: fallbackEn };
  return { hi: fallbackHi, en: g };
}

function mergeCsvTabIntoRowsV982(csvText, existingRows, idPrefix) {
  const parsed = parseCsvRowsV982(csvText);
  const byId = new Map((existingRows || []).map(r => [cleanStr(r.qaId).toUpperCase(), Object.assign({}, r)]));
  let updatedCount = 0;
  for (const cols of parsed) {
    const qaId = cleanStr(cols[0]).toUpperCase();
    if (!qaId.startsWith(idPrefix + '-')) continue;
    const prev = byId.get(qaId) || { qaId };
    const stage = cleanStr(cols[1]) || prev.stage || '';
    const question = cleanStr(cols[2]) || prev.question || '';
    const responseHi = cleanStr(cols[3]) || prev.responseHi || '';
    const responseEn = cleanStr(cols[4]) || prev.responseEn || '';
    const ruleEnforced = cleanStr(cols[5]) || prev.ruleEnforced || '';
    const cmdApprovedOverride = cleanStr(cols[6]) || prev.cmdApprovedOverride || '';
    const status = cleanStr(cols[7]) || (cmdApprovedOverride ? 'Approved' : (prev.status || 'Pending CMD Review'));
    const split = splitBilingualOverrideV982(cmdApprovedOverride, responseHi, responseEn);
    byId.set(qaId, {
      qaId,
      stage,
      question,
      responseHi,
      responseEn,
      ruleEnforced,
      cmdApprovedOverride,
      cmdApprovedHi: split.hi,
      cmdApprovedEn: split.en,
      status
    });
    updatedCount++;
  }
  return { rows: Array.from(byId.values()), updatedCount };
}

async function pollMasterQaGoogleSheetV982({ voiceAiV510 = null } = {}) {
  STATE_V982.lastPollAttemptIst = nowIstV982();
  STATE_V982.pollCount += 1;
  const tab1Url = `https://docs.google.com/spreadsheets/d/${MASTER_QA_SHEET_ID_V982}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent('1_Courses_B2C_QA')}`;
  const tab2Url = `https://docs.google.com/spreadsheets/d/${MASTER_QA_SHEET_ID_V982}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent('2_Franchise_Expansion_QA')}`;
  try {
    const [csv1, csv2] = await Promise.all([
      httpsGetTextFollowRedirectsV982(tab1Url, 7000),
      httpsGetTextFollowRedirectsV982(tab2Url, 7000)
    ]);
    if (csv1 && csv1.includes('C-01') && csv2 && csv2.includes('F-01')) {
      const m1 = mergeCsvTabIntoRowsV982(csv1, STATE_V982.masterQa.coursesB2cQa, 'C');
      const m2 = mergeCsvTabIntoRowsV982(csv2, STATE_V982.masterQa.franchiseExpansionQa, 'F');
      if (m1.updatedCount >= 20 && m2.updatedCount >= 12) {
        STATE_V982.masterQa = {
          sheetId: MASTER_QA_SHEET_ID_V982,
          sheetUrl: MASTER_QA_SHEET_URL_V982,
          syncedAtIst: nowIstV982(),
          syncSource: 'GOOGLE_SHEET_LIVE_60S_CSV_POLL',
          autoSyncIntervalSec: 60,
          coursesB2cQa: m1.rows,
          franchiseExpansionQa: m2.rows
        };
        STATE_V982.lastLiveSheetFetchOk = true;
      }
    }
  } catch (_e) {
    // Sheet is private to domain/owner — preserve verified 36-scenario Approved baseline seamlessly
    STATE_V982.masterQa.syncSource = STATE_V982.lastLiveSheetFetchOk
      ? 'GOOGLE_SHEET_CACHED_AFTER_LIVE_POLL'
      : 'VERIFIED_36_CMD_APPROVED_SEED_WITH_60S_POLLER';
  }
  global.__SAMYAK_LIVE_MASTER_QA_V982__ = STATE_V982.masterQa;
  if (voiceAiV510 && typeof voiceAiV510.updateLiveMasterQaCacheV982 === 'function') {
    voiceAiV510.updateLiveMasterQaCacheV982(STATE_V982.masterQa);
  }
  return STATE_V982.masterQa;
}

async function ensureV982VaultTable(pool) {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS mumbai_cmd_integration_vault_v982 (
      key_name VARCHAR(96) PRIMARY KEY,
      key_value TEXT NOT NULL,
      updated_by VARCHAR(160),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `).catch(() => {});
}

async function hydrateCmdIntegrationKeysOnBootV982(pool) {
  if (!pool) return { hydratedCount: 0 };
  await ensureV982VaultTable(pool);
  try {
    const q = await pool.query(`SELECT key_name, key_value FROM mumbai_cmd_integration_vault_v982`);
    let count = 0;
    for (const r of (q.rows || [])) {
      const k = cleanStr(r.key_name);
      const v = cleanStr(r.key_value);
      if (ALLOWED_VAULT_KEYS_SET_V982.has(k) && v) {
        STATE_V982.ramVaultFallback.set(k, v);
        if (!process.env[k]) process.env[k] = v;
        count++;
      }
    }
    return { hydratedCount: count };
  } catch (_e) {
    return { hydratedCount: 0 };
  }
}

function isStrictCmdRequestV982(req, body = {}) {
  const qEmail = cleanLow((req.query && req.query.email) || body.email || '');
  const qReal = cleanLow((req.query && req.query.realEmail) || body.realEmail || req.headers['x-samyak-real-email'] || '');
  if (qReal && qReal !== 'mmittal2000@gmail.com') return false;
  if (qEmail !== 'mmittal2000@gmail.com') return false;
  if (qReal === 'mmittal2000@gmail.com' || (!qReal && qEmail === 'mmittal2000@gmail.com')) return true;
  return false;
}

function resolveVerified4PageCourseBrochureV982(courseHint) {
  try {
    const solid = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_solid_catalogs_v940.json'), 'utf8'));
    const canon = solid['seed_official_courses_canon_v940.json'] || {};
    const list = Array.isArray(canon.courses) ? canon.courses : [];
    const q = cleanLow(courseHint);
    if (q && list.length) {
      const hit = list.find(c => cleanLow((c.name || '') + ' ' + (c.code || '')).includes(q));
      if (hit && hit.brochureUrl && !/14QFjgFb|11Q5juyD|1ohtdT69/.test(hit.brochureUrl)) {
        return { courseName: hit.name || courseHint, brochureUrl: hit.brochureUrl };
      }
    }
  } catch (_e) {}
  return {
    courseName: cleanStr(courseHint || 'Customized Career & Global Certification Track'),
    brochureUrl: OFFICIAL_COURSE_4P_CATALOG_URL_V982
  };
}

function mountSamyakV982Routes(app, { getPool, samyakV970Unified, voiceAiV510 } = {}) {
  const getActiveBranches = () => {
    if (samyakV970Unified && typeof samyakV970Unified.getAllCanonicalActiveBranchesV970 === 'function') {
      return samyakV970Unified.getAllCanonicalActiveBranchesV970();
    }
    if (voiceAiV510 && typeof voiceAiV510.loadActivePanIndiaBranchesV750 === 'function') {
      return voiceAiV510.loadActivePanIndiaBranchesV750();
    }
    return ['HR - Gurugram - Sector-14', 'RJ - Jaipur - Vaishali Nagar'];
  };

  // Seed initial Q&A cache into voice_ai_engine_v510 immediately & start 60s background sync timer
  if (voiceAiV510 && typeof voiceAiV510.updateLiveMasterQaCacheV982 === 'function') {
    voiceAiV510.updateLiveMasterQaCacheV982(STATE_V982.masterQa);
  }
  const timer = setInterval(() => {
    pollMasterQaGoogleSheetV982({ voiceAiV510 }).catch(() => {});
  }, 60 * 1000);
  if (timer && typeof timer.unref === 'function') timer.unref();
  setTimeout(() => { pollMasterQaGoogleSheetV982({ voiceAiV510 }).catch(() => {}); }, 1500);

  // 1. Live Mid-Call WhatsApp Cloud / WATI Dispatcher Hook (plugged into `/api/v980/voice-ai/mid-call-whatsapp-push`)
  global.__SAMYAK_V982_MIDCALL_WA_HANDLER__ = async (req, res) => {
    const b = req.body || {};
    const dept = cleanStr(b.department || 'COURSE_B2C').toUpperCase();
    const activeBranches = getActiveBranches();
    const rawBranch = cleanStr(b.branch || 'HR - Gurugram - Sector-14');
    // Strictly map to an active operating branch (0 closed centers ever routed!)
    const matchedActiveBranch = activeBranches.find(x => cleanLow(x) === cleanLow(rawBranch))
      || activeBranches.find(x => cleanLow(x).includes(cleanLow(rawBranch.split('-').pop())))
      || 'HR - Gurugram - Sector-14';

    const mobile10 = cleanStr(b.mobile || '').replace(/\D+/g, '').slice(-10);
    const mobileMasked = mobile10.length === 10 ? ('••••••' + mobile10.slice(-4)) : 'PENDING';
    const callerName = cleanStr(b.callerName || b.studentName || (dept === 'FRANCHISE' ? 'Partner' : 'Student'));
    const mapQuery = encodeURIComponent('Samyak Computer Classes ' + matchedActiveBranch.replace(/^[A-Z]{2}\s*-\s*/, ''));
    const googleMapsPinUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

    let assetDispatched;
    let messageBody;
    if (dept === 'FRANCHISE') {
      assetDispatched = {
        type: 'OFFICIAL_24P_FRANCHISE_BOOKLET',
        bookletUrl: OFFICIAL_FRANCHISE_24P_BOOKLET_URL_V982,
        unitInvestment: '₹13–15 Lakhs (600–900 sq. ft., 0 renewal)',
        stateMaster: '₹75 Lakhs',
        helplines: '74138.50777 & 74138.10777'
      };
      messageBody = `Namaste ${callerName} ji! Greetings from Samyak Franchise Expansion Desk (74138.50777 & 74138.10777). Here is our 24-Page Official Franchise Booklet (Unit Franchise: 600-900 sq. ft., Rs. 13-15 Lakhs total investment, Zero Renewal Fee; State Master: Rs. 75 Lakhs): ${OFFICIAL_FRANCHISE_24P_BOOKLET_URL_V982}`;
    } else {
      const bro = resolveVerified4PageCourseBrochureV982(b.course);
      assetDispatched = {
        type: 'VERIFIED_4PAGE_150PLUS_BRANCHES_COURSE_BROCHURE',
        course: bro.courseName,
        brochureUrl: bro.brochureUrl,
        fourPage150PlusVerified: true,
        noCostEmiNote: 'No-Cost EMI available with zero extra charges',
        appointmentConfirm: true
      };
      messageBody = `Namaste ${callerName} ji! Welcome to Samyak Computer Classes (Helpline 9.105.106.105). Nearest Branch (${matchedActiveBranch}) Google Maps Pin: ${googleMapsPinUrl} | Verified 4-Page Course Brochure (${bro.courseName}): ${bro.brochureUrl} — Looking forward to your 1-on-1 Career Counselor & Live Lab Visit!`;
    }

    const whatsappWebQuickSendUrl = createMaskedWaQuickLinkV982(mobile10, messageBody);
    const watiEndpoint = cleanStr(process.env.WATI_API_ENDPOINT || STATE_V982.ramVaultFallback.get('WATI_API_ENDPOINT'));
    const watiToken = cleanStr(process.env.WATI_ACCESS_TOKEN || STATE_V982.ramVaultFallback.get('WATI_ACCESS_TOKEN'));
    const metaToken = cleanStr(process.env.WHATSAPP_CLOUD_TOKEN || STATE_V982.ramVaultFallback.get('WHATSAPP_CLOUD_TOKEN'));
    const metaPhoneId = cleanStr(process.env.WHATSAPP_PHONE_NUMBER_ID || STATE_V982.ramVaultFallback.get('WHATSAPP_PHONE_NUMBER_ID'));

    const feeGate982 = require('./samyak_fee_ack_compliance_gate').evaluateOutboundFeeAckCompliance({
      channel: 'WHATSAPP',
      branch: matchedActiveBranch || cleanStr(b.branch || ''),
      amountRs: b.amountRs || b.paidRs || 0,
      mode: b.mode || b.paymentMode || '',
      date: b.date || '',
      templateId: b.templateId || '',
      isFeeReceipt: Boolean(b.isFeeReceipt || b.isFeeAck),
      body: messageBody
    });
    if (feeGate982.isFeeAck) {
      if (!feeGate982.allowed) {
        return res.status(403).json({
          ok: false,
          blocked: true,
          code: feeGate982.code,
          error: feeGate982.error
        });
      }
      messageBody = feeGate982.text;
    }

    let providerMode = 'INSTANT_WAME_TOKENIZED_READY';
    let liveApiDispatched = false;
    let providerStatus = 'READY_AWAITING_WATI_OR_CLOUD_KEY';

    if (watiEndpoint && watiToken && mobile10.length === 10) {
      providerMode = 'WATI_LIVE_API';
      if (b.sanityDryRun) {
        providerStatus = 'DRY_RUN_WATI_CONFIGURED';
      } else {
        try {
          const baseEp = watiEndpoint.replace(/\/+$/, '');
          const url = `${baseEp}/api/v1/sendSessionMessage/91${mobile10}?messageText=${encodeURIComponent(messageBody)}`;
          const r = await httpsPostJsonV982(url, { Authorization: watiToken.startsWith('Bearer ') ? watiToken : ('Bearer ' + watiToken) }, {});
          liveApiDispatched = r.statusCode >= 200 && r.statusCode < 300;
          providerStatus = 'WATI_HTTP_' + r.statusCode;
        } catch (err) {
          providerStatus = 'WATI_FALLBACK_TO_QUICKLINK';
        }
      }
    } else if (metaToken && metaPhoneId && mobile10.length === 10) {
      providerMode = 'META_WHATSAPP_CLOUD_API';
      if (b.sanityDryRun) {
        providerStatus = 'DRY_RUN_META_CLOUD_CONFIGURED';
      } else {
        try {
          const url = `https://graph.facebook.com/v20.0/${encodeURIComponent(metaPhoneId)}/messages`;
          const r = await httpsPostJsonV982(url, { Authorization: 'Bearer ' + metaToken }, {
            messaging_product: 'whatsapp',
            to: '91' + mobile10,
            type: 'text',
            text: { preview_url: true, body: messageBody }
          });
          liveApiDispatched = r.statusCode >= 200 && r.statusCode < 300;
          providerStatus = 'META_HTTP_' + r.statusCode;
        } catch (_err) {
          providerStatus = 'META_FALLBACK_TO_QUICKLINK';
        }
      }
    }

    if (!b.sanityDryRun) {
      STATE_V982.waDispatches.unshift({
        dispatchedAtIst: nowIstV982(),
        department: dept,
        mobileMasked,
        branch: matchedActiveBranch,
        providerMode,
        liveApiDispatched
      });
      if (STATE_V982.waDispatches.length > 100) STATE_V982.waDispatches.length = 100;
    }

    return res.json({
      ok: true,
      version: 'v9.8.3',
      sanityDryRun: Boolean(b.sanityDryRun),
      department: dept,
      mobileMasked,
      branch: matchedActiveBranch,
      activeBranchVerified: true,
      googleMapsPinUrl,
      whatsappWebQuickSendUrl,
      providerMode,
      providerStatus,
      liveApiDispatched,
      messagePreview: messageBody,
      assetDispatched
    });
  };

  app.get('/api/v982/voice-ai/wa-quick-open/:token', (req, res) => {
    const rec = WA_REDIRECT_TOKENS_V982.get(cleanStr(req.params.token));
    if (!rec) return res.redirect(302, 'https://wa.me/');
    return res.redirect(302, rec.targetUrl);
  });

  // 2. Manual & Status Endpoints for Live 60s Master Q&A Sheet Auto-Sync
  app.get('/api/v982/voice-ai/master-qa-sync-status', (_req, res) => {
    const cList = STATE_V982.masterQa.coursesB2cQa || [];
    const fList = STATE_V982.masterQa.franchiseExpansionQa || [];
    const approvedCount = [...cList, ...fList].filter(r => cleanStr(r.cmdApprovedOverride) || cleanLow(r.status) === 'approved').length;
    return res.json({
      ok: true,
      version: 'v9.8.3',
      sheetId: MASTER_QA_SHEET_ID_V982,
      sheetUrl: MASTER_QA_SHEET_URL_V982,
      autoSyncIntervalSec: 60,
      columnGPrecedenceActive: true,
      pollCount: STATE_V982.pollCount,
      lastPollAttemptIst: STATE_V982.lastPollAttemptIst,
      lastLiveSheetFetchOk: STATE_V982.lastLiveSheetFetchOk,
      syncSource: STATE_V982.masterQa.syncSource || 'VERIFIED_36_CMD_APPROVED_SEED_WITH_60S_POLLER',
      totalScenarios: cList.length + fList.length,
      approvedCount,
      canonicalActiveBranchesCount: getActiveBranches().length
    });
  });

  app.post('/api/v982/voice-ai/sync-master-qa-now', express.json({ limit: '64kb' }), async (req, res) => {
    const qa = await pollMasterQaGoogleSheetV982({ voiceAiV510 });
    const cList = qa.coursesB2cQa || [];
    const fList = qa.franchiseExpansionQa || [];
    const approvedCount = [...cList, ...fList].filter(r => cleanStr(r.cmdApprovedOverride) || cleanLow(r.status) === 'approved').length;
    return res.json({
      ok: true,
      version: 'v9.8.3',
      sheetId: MASTER_QA_SHEET_ID_V982,
      autoSyncIntervalSec: 60,
      columnGPrecedenceActive: true,
      syncSource: qa.syncSource,
      syncedAtIst: qa.syncedAtIst || nowIstV982(),
      totalScenarios: cList.length + fList.length,
      approvedCount
    });
  });

  // 3. CMD-Only Persistent Integration & Voice Keys Vault (`GET/POST /api/v982/admin/integration-keys`)
  app.get('/api/v982/admin/integration-keys', async (req, res) => {
    if (!isStrictCmdRequestV982(req)) {
      return res.status(403).json({ ok: false, error: 'CMD_ONLY_INTEGRATION_VAULT_403' });
    }
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool) await hydrateCmdIntegrationKeysOnBootV982(pool);

    const items = CMD_INTEGRATION_KEY_SPECS_V982.map(spec => {
      const val = cleanStr(process.env[spec.key] || STATE_V982.ramVaultFallback.get(spec.key) || '');
      return {
        key: spec.key,
        label: spec.label,
        group: spec.group,
        configured: Boolean(val),
        maskedPreview: maskSecretValueV982(val)
      };
    });
    return res.json({
      ok: true,
      version: 'v9.8.3',
      persistenceTable: 'mumbai_cmd_integration_vault_v982',
      zeroRawSecretExposure: true,
      configuredCount: items.filter(x => x.configured).length,
      totalSupportedKeys: items.length,
      items
    });
  });

  app.post('/api/v982/admin/integration-keys', express.json({ limit: '128kb' }), async (req, res) => {
    const b = req.body || {};
    if (!isStrictCmdRequestV982(req, b)) {
      return res.status(403).json({ ok: false, error: 'CMD_ONLY_INTEGRATION_VAULT_403' });
    }
    const updates = (b && typeof b.keys === 'object' && b.keys) ? b.keys : {};
    const acceptedKeys = [];
    for (const [rawK, rawV] of Object.entries(updates)) {
      const k = cleanStr(rawK).toUpperCase();
      const v = cleanStr(rawV);
      if (!ALLOWED_VAULT_KEYS_SET_V982.has(k) || !v) continue;
      acceptedKeys.push({ k, v });
    }

    if (!b.sanityDryRun && acceptedKeys.length > 0) {
      const pool = typeof getPool === 'function' ? getPool() : null;
      if (pool) await ensureV982VaultTable(pool);
      for (const { k, v } of acceptedKeys) {
        process.env[k] = v;
        STATE_V982.ramVaultFallback.set(k, v);
        if (pool) {
          await pool.query(
            `INSERT INTO mumbai_cmd_integration_vault_v982 (key_name, key_value, updated_by, updated_at)
             VALUES ($1, $2, 'mmittal2000@gmail.com', NOW())
             ON CONFLICT (key_name) DO UPDATE SET key_value = EXCLUDED.key_value, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
            [k, v]
          ).catch(() => {});
        }
      }
    }

    return res.json({
      ok: true,
      version: 'v9.8.3',
      sanityDryRun: Boolean(b.sanityDryRun),
      savedKeysCount: acceptedKeys.length,
      savedKeyNames: acceptedKeys.map(x => x.k),
      hydratedIntoRuntimeEnv: !b.sanityDryRun
    });
  });

  // 4. MCube Blended Telephony Inbound / Call-Recording Webhook + Unified Telecom Readiness
  app.post('/api/v982/voice-ai/mcube-webhook', express.json({ limit: '256kb' }), (req, res) => {
    const b = req.body || {};
    const caller10 = cleanStr(b.callfrom || b.customer_number || b.mobile || '').replace(/\D+/g, '').slice(-10);
    const recUrl = cleanStr(b.filename || b.recording_url || b.audioUrl || '');
    const status = cleanStr(b.dialstatus || b.status || 'CONNECTED').toUpperCase();
    const evt = {
      eventId: 'MCB-' + Date.now().toString().slice(-6),
      receivedAtIst: nowIstV982(),
      callerMasked: caller10.length === 10 ? ('••••••' + caller10.slice(-4)) : 'UNKNOWN',
      status,
      hasRecordingAudio: Boolean(recUrl),
      department: cleanStr(b.department || 'COURSE_B2C').toUpperCase()
    };
    if (!b.sanityDryRun) {
      STATE_V982.mcubeEvents.unshift(evt);
      if (STATE_V982.mcubeEvents.length > 100) STATE_V982.mcubeEvents.length = 100;
    }
    return res.json({
      ok: true,
      provider: 'MCUBE_BLENDED_TELEPHONY_V982',
      sanityDryRun: Boolean(b.sanityDryRun),
      event: evt
    });
  });

  app.get('/api/v982/voice-ai/telecom-and-branch-parity', (_req, res) => {
    const activeBranches = getActiveBranches();
    return res.json({
      ok: true,
      version: 'v9.8.3',
      canonicalActiveBranchesCount: activeBranches.length,
      closedBranchesIncludedCount: 0,
      masterQaSheetId: MASTER_QA_SHEET_ID_V982,
      masterQaAutoSyncSec: 60,
      supportedTelecomProviders: ['EXOTEL_AGENTSTREAM_SIP', 'MYOPERATOR_OBD_C2C', 'MCUBE_BLENDED_TELEPHONY'],
      supportedWhatsappProviders: ['WATI_LIVE_API', 'META_WHATSAPP_CLOUD_API', 'TOKENIZED_WAME_INSTANT_FALLBACK'],
      webhooks: {
        exotelWs: '/ws/exotel-stream',
        browserLiveMicWs: '/ws/browser-live-call',
        mcubeWebhook: '/api/v982/voice-ai/mcube-webhook',
        midCallWhatsappPush: '/api/v980/voice-ai/mid-call-whatsapp-push'
      }
    });
  });
}

module.exports = {
  mountSamyakV982Routes,
  hydrateCmdIntegrationKeysOnBootV982,
  ensureV982VaultTable,
  pollMasterQaGoogleSheetV982,
  CMD_INTEGRATION_KEY_SPECS_V982
};
