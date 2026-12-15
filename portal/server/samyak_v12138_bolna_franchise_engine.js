/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.38 — BOLNA AI FRANCHISE CALLING & 74138.10777 WEBHOOK
 * Step 2:
 *   - Admin-only config (inside Unified 5-Tab Admin Hub Rules tab)
 *   - 1-Click "AI Call" on Franchise Leads (Dev/Komal/Karan/Gautam/Shilpa/CMD/Admin -> 200; others -> 403)
 *   - Secure Webhook (/api/v12138/bolna/webhook) writing status/duration/summary/transcript/recording
 *     directly into samyak_v12138_bolna_calls + franchise_b2b_leads_v854 timeline
 * ============================================================================ */
'use strict';

const https = require('https');
const crypto = require('crypto');
const truthLockV12136 = require('./samyak_v12136_global_truth_lock_engine');

const CMD_EMAIL_BOLNA = 'mmittal2000@gmail.com';
const FRANCHISE_BDM_EMAILS_V12138 = new Set([
  CMD_EMAIL_BOLNA,
  'monikasain223@gmail.com',
  'meghna@samyakinfotech.com',
  'meghnagupta@samyakinfotech.com',
  'meghna.samyak@gmail.com',
  'rathoredev136@gmail.com',
  'dev@samyakinfotech.com',
  'kanishkakanwar1122@gmail.com',
  'komal@samyakinfotech.com',
  'komalkumawat96728@gmail.com',
  'karansin6563@gmail.com',
  'speedwapen@gmail.com',
  'shilpagoyal511@gmail.com'
]);

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

function nowIstStamp() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}

function bolnaHttpPostJson(urlStr, token, bodyObj) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const body = JSON.stringify(bodyObj);
    const req = https.request(
      {
        hostname: u.hostname,
        port: u.port || 443,
        path: u.pathname + u.search,
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body)
        },
        timeout: 9000
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const raw = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try { json = JSON.parse(raw); } catch (_e) {}
          resolve({ status: res.statusCode || 0, json, raw });
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('BOLNA_API_TIMEOUT')));
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

let tablesReadyPromiseV12138Bolna = null;
async function ensureBolnaTablesV12138(pool) {
  if (!pool || typeof pool.query !== 'function') return;
  if (!tablesReadyPromiseV12138Bolna) {
    tablesReadyPromiseV12138Bolna = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS samyak_v12138_bolna_config (
          cfg_key VARCHAR(64) PRIMARY KEY,
          enabled BOOLEAN DEFAULT FALSE,
          agent_id VARCHAR(128) DEFAULT '',
          caller_id VARCHAR(32) DEFAULT '7413810777',
          working_start_ist VARCHAR(10) DEFAULT '10:00',
          working_end_ist VARCHAR(10) DEFAULT '19:30',
          webhook_secret VARCHAR(128) DEFAULT '',
          updated_by VARCHAR(160) DEFAULT '',
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS samyak_v12138_bolna_calls (
          call_id VARCHAR(80) PRIMARY KEY,
          lead_id VARCHAR(80) DEFAULT '',
          mobile_10 VARCHAR(20) DEFAULT '',
          investor_name VARCHAR(200) DEFAULT '',
          city VARCHAR(120) DEFAULT '',
          caller_id VARCHAR(32) DEFAULT '7413810777',
          agent_id VARCHAR(128) DEFAULT '',
          initiated_by VARCHAR(160) DEFAULT '',
          status VARCHAR(40) DEFAULT 'QUEUED',
          duration_sec INT DEFAULT 0,
          summary TEXT DEFAULT '',
          transcript TEXT DEFAULT '',
          recording_url TEXT DEFAULT '',
          bolna_execution_id VARCHAR(120) DEFAULT '',
          raw_payload_json JSONB DEFAULT '{}'::jsonb,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_v12138_bolna_calls_lead ON samyak_v12138_bolna_calls (lead_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_v12138_bolna_calls_mob ON samyak_v12138_bolna_calls (mobile_10, created_at DESC);
      `).catch(() => {});
    })();
  }
  return tablesReadyPromiseV12138Bolna;
}

function mountSamyakV12138BolnaRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : (() => null);
  const samyakV700 = deps.samyakV700 || null;

  function resolveActor(req) {
    const email = cleanLow((req && (req.samyakActorEmail || req.samyakVerifiedEmail)) || (req.query && req.query.email) || (req.headers && req.headers['x-samyak-user']) || '');
    const realEmail = cleanLow((req && req.samyakVerifiedEmail) || (req.query && req.query.realEmail) || (req.headers && req.headers['x-samyak-real-user']) || email);
    const viewAsRole = cleanStr((req.query && req.query.viewAsRole) || (req.body && req.body.viewAsRole) || '');
    let v = null;
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function' && email) {
      try { v = samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail); } catch (_e) {}
    }
    const isPartner = Boolean(v && v.isPartner);
    const isCmd = Boolean((v && v.isEffectiveCmd) || (realEmail === CMD_EMAIL_BOLNA && (!email || email === CMD_EMAIL_BOLNA)));
    const isAdmin = Boolean(isCmd || (v && (v.isAdmin || v.isSubAdmin)));
    const canFranchiseCall = Boolean(
      !isPartner &&
      !(v && v.isFranchiseSupportOnly) &&
      (isCmd || isAdmin || (v && v.canSeeFranchiseB2bLeads) || FRANCHISE_BDM_EMAILS_V12138.has(email))
    );
    return { email, realEmail, displayName: cleanStr((v && v.displayName) || email), isCmd, isAdmin, isPartner, canFranchiseCall };
  }

  async function loadBolnaCfg(pool) {
    await ensureBolnaTablesV12138(pool);
    const r = pool ? await pool.query(`SELECT * FROM samyak_v12138_bolna_config WHERE cfg_key = 'DEFAULT' LIMIT 1`).catch(() => ({ rows: [] })) : { rows: [] };
    const row = (r.rows && r.rows[0]) || {};
    return {
      enabled: Boolean(row.enabled),
      agentId: cleanStr(row.agent_id || process.env.BOLNA_AGENT_ID || ''),
      callerId: cleanStr(row.caller_id || '7413810777'),
      workingStartIst: cleanStr(row.working_start_ist || '10:00'),
      workingEndIst: cleanStr(row.working_end_ist || '19:30'),
      webhookSecretRaw: cleanStr(process.env.BOLNA_WEBHOOK_SECRET || row.webhook_secret || ''),
      webhookSecretConfigured: Boolean(cleanStr(process.env.BOLNA_WEBHOOK_SECRET || row.webhook_secret || '')),
      bolnaApiKeyConfigured: Boolean(cleanStr(process.env.BOLNA_API_KEY || '')),
      updatedBy: cleanStr(row.updated_by || ''),
      updatedAt: row.updated_at || null
    };
  }

  // 1. Admin Config (strictly Admin / CMD; 403 for everyone else)
  app.get('/api/v12138/bolna/config', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const a = resolveActor(req);
    if (!a.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!a.isAdmin) return res.status(403).json({ ok: false, error: 'Bolna AI settings are restricted to CMD & Admins.' });
    const cfg = await loadBolnaCfg(getPool());
    const safeCfg = Object.assign({}, cfg);
    delete safeCfg.webhookSecretRaw;
    return res.json({ ok: true, config: safeCfg });
  });

  app.post('/api/v12138/bolna/config', async (req, res) => {
    const a = resolveActor(req);
    if (!a.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!a.isAdmin) return res.status(403).json({ ok: false, error: 'Bolna AI settings are restricted to CMD & Admins.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    await ensureBolnaTablesV12138(pool);
    const b = req.body || {};
    const prev = await loadBolnaCfg(pool);
    const enabled = b.enabled !== undefined ? Boolean(b.enabled) : prev.enabled;
    const agentId = b.agentId !== undefined ? cleanStr(b.agentId).slice(0, 120) : prev.agentId;
    const callerId = cleanStr(b.callerId || prev.callerId || '7413810777').slice(0, 24) || '7413810777';
    const workingStartIst = cleanStr(b.workingStartIst || prev.workingStartIst || '10:00').slice(0, 10);
    const workingEndIst = cleanStr(b.workingEndIst || prev.workingEndIst || '19:30').slice(0, 10);
    const webhookSecret = cleanStr(b.webhookSecret) ? cleanStr(b.webhookSecret).slice(0, 120) : prev.webhookSecretRaw;

    await pool.query(
      `INSERT INTO samyak_v12138_bolna_config
         (cfg_key, enabled, agent_id, caller_id, working_start_ist, working_end_ist, webhook_secret, updated_by, updated_at)
       VALUES ('DEFAULT',$1,$2,$3,$4,$5,$6,$7,NOW())
       ON CONFLICT (cfg_key) DO UPDATE SET
         enabled = EXCLUDED.enabled,
         agent_id = EXCLUDED.agent_id,
         caller_id = EXCLUDED.caller_id,
         working_start_ist = EXCLUDED.working_start_ist,
         working_end_ist = EXCLUDED.working_end_ist,
         webhook_secret = CASE WHEN EXCLUDED.webhook_secret <> '' THEN EXCLUDED.webhook_secret ELSE samyak_v12138_bolna_config.webhook_secret END,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()`,
      [enabled, agentId, callerId, workingStartIst, workingEndIst, webhookSecret, a.email]
    );
    await truthLockV12136.bumpGlobalMutationEpochV12136(pool, 'GLOBAL', 'v12138_bolna_config', a.email).catch(() => {});
    const saved = await loadBolnaCfg(pool);
    delete saved.webhookSecretRaw;
    return res.json({ ok: true, config: saved });
  });

  // 2. List Bolna Call History (Franchise BDM / CMD / Admin ONLY; others 403)
  app.get('/api/v12138/bolna/calls', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const a = resolveActor(req);
    if (!a.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!a.canFranchiseCall) return res.status(403).json({ ok: false, error: 'Bolna Franchise call logs are restricted to Franchise BDM Team, Admins & CMD.' });
    const pool = getPool();
    await ensureBolnaTablesV12138(pool);
    const leadId = cleanStr(req.query.leadId || '');
    const lim = Math.min(100, Math.max(5, parseInt(req.query.limit || '40', 10) || 40));
    const q = pool
      ? await pool.query(
          leadId
            ? `SELECT * FROM samyak_v12138_bolna_calls WHERE lead_id = $1 ORDER BY created_at DESC LIMIT $2`
            : `SELECT * FROM samyak_v12138_bolna_calls ORDER BY created_at DESC LIMIT $1`,
          leadId ? [leadId, lim] : [lim]
        ).catch(() => ({ rows: [] }))
      : { rows: [] };
    return res.json({ ok: true, count: (q.rows || []).length, calls: q.rows || [] });
  });

  // 3. Trigger 1-Click Bolna AI Call on Franchise Lead
  app.post('/api/v12138/bolna/call-lead', async (req, res) => {
    const a = resolveActor(req);
    if (!a.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!a.canFranchiseCall) {
      return res.status(403).json({ ok: false, error: 'Bolna AI calling is strictly restricted to Franchise BDM Team, Admins & CMD.' });
    }
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    await ensureBolnaTablesV12138(pool);

    const b = req.body || {};
    const leadId = cleanStr(b.leadId || '');
    let leadRow = null;
    if (leadId) {
      const lr = await pool.query(`SELECT lead_id, investor_name, mobile_10, city, timeline_json, call_count FROM franchise_b2b_leads_v854 WHERE lead_id = $1 LIMIT 1`, [leadId]).catch(() => ({ rows: [] }));
      leadRow = (lr.rows && lr.rows[0]) || null;
    }
    const mobile10 = cleanStr((leadRow && leadRow.mobile_10) || b.mobile || b.phone).replace(/\D/g, '').slice(-10);
    if (mobile10.length !== 10) {
      return res.status(400).json({ ok: false, error: 'Valid 10-digit Franchise lead mobile number is required.' });
    }
    const investorName = cleanStr((leadRow && leadRow.investor_name) || b.investorName || 'Franchise Investor');
    const city = cleanStr((leadRow && leadRow.city) || b.city || '');
    const cfg = await loadBolnaCfg(pool);
    const bolnaApiKey = cleanStr(process.env.BOLNA_API_KEY || '');
    const dryRun = Boolean(b.dryRun || b.sanityDryRun);
    const callId = `BLN-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    let status = 'CONFIG_REQUIRED';
    let executionId = '';
    let summary = 'Bolna AI call queued in Portal (configure BOLNA_API_KEY & Agent ID in Admin -> Rules for live dialing from 74138.10777).';

    if (dryRun) {
      status = 'DRY_RUN_VALIDATED';
      summary = 'Dry-run validated Franchise B2B Bolna call trigger on 74138.10777.';
    } else if (cfg.enabled && bolnaApiKey && cfg.agentId) {
      try {
        const resp = await bolnaHttpPostJson('https://api.bolna.ai/call', bolnaApiKey, {
          agent_id: cfg.agentId,
          recipient_phone_number: `+91${mobile10}`,
          from_phone_number: `+91${cfg.callerId.replace(/\D/g, '').slice(-10)}`,
          user_data: { lead_id: leadId || '', investor_name: investorName, city }
        });
        if (resp.status >= 200 && resp.status < 300) {
          status = 'INITIATED';
          executionId = cleanStr((resp.json && (resp.json.execution_id || resp.json.call_id || resp.json.id)) || '');
          summary = `Bolna AI outbound call initiated from 74138.10777 (${executionId || callId}).`;
        } else {
          status = 'API_ERROR';
          summary = `Bolna API returned HTTP ${resp.status}: ${cleanStr(resp.raw).slice(0, 140)}`;
        }
      } catch (errB) {
        status = 'API_ERROR';
        summary = cleanStr(errB && errB.message || 'Bolna call request failed');
      }
    }

    if (!dryRun) {
      await pool.query(
        `INSERT INTO samyak_v12138_bolna_calls
           (call_id, lead_id, mobile_10, investor_name, city, caller_id, agent_id, initiated_by, status, summary, bolna_execution_id, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NOW(),NOW())`,
        [callId, leadId, mobile10, investorName, city, cfg.callerId, cfg.agentId, a.email, status, summary, executionId]
      );
      if (leadRow && leadRow.lead_id) {
        const prevTl = Array.isArray(leadRow.timeline_json) ? leadRow.timeline_json : [];
        const nextTl = [{
          ts: nowIstStamp(),
          type: 'BOLNA_AI_CALL',
          actor: a.displayName || a.email,
          stage: 'AI Call',
          callId,
          status,
          note: summary
        }].concat(prevTl).slice(0, 120);
        await pool.query(
          `UPDATE franchise_b2b_leads_v854 SET timeline_json = $2::jsonb, updated_at = NOW(), last_activity_at = NOW() WHERE lead_id = $1`,
          [leadRow.lead_id, JSON.stringify(nextTl)]
        ).catch(() => {});
      }
      await truthLockV12136.bumpGlobalMutationEpochV12136(pool, 'GLOBAL', 'v12138_bolna_call', a.email).catch(() => {});
    }

    return res.json({
      ok: true,
      dryRun,
      callId,
      leadId: leadRow ? leadRow.lead_id : leadId,
      callerId: cfg.callerId,
      status,
      executionId,
      bolnaConfigured: Boolean(cfg.enabled && bolnaApiKey && cfg.agentId),
      summary
    });
  });

  // 4. Bolna Webhook — logs completion status, duration, summary, transcript & recording URL into PG + Franchise lead timeline
  app.post('/api/v12138/bolna/webhook', async (req, res) => {
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    await ensureBolnaTablesV12138(pool);
    const cfg = await loadBolnaCfg(pool);
    const expectedSec = cfg.webhookSecretRaw;
    if (expectedSec) {
      const provided = cleanStr(
        req.headers['x-bolna-webhook-secret'] ||
        req.headers['x-webhook-secret'] ||
        (req.query && req.query.secret) ||
        String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')
      );
      if (provided !== expectedSec) {
        return res.status(401).json({ ok: false, error: 'Invalid Bolna webhook secret (401).' });
      }
    }

    const b = req.body || {};
    const execId = cleanStr(b.execution_id || b.id || b.call_id || b.callId || '');
    const callId = execId ? `BLN-${execId.slice(0, 64)}` : `BLN-WH-${Date.now()}`;
    const userData = (b.context_details && b.context_details.recipient_data) || b.user_data || {};
    let leadId = cleanStr(b.leadId || b.lead_id || userData.lead_id || '');
    const mobile10 = cleanStr(b.recipient_phone_number || b.user_number || b.mobile || b.phone || userData.mobile).replace(/\D/g, '').slice(-10);
    const status = cleanStr(b.status || b.call_status || 'COMPLETED').toUpperCase();
    const durationSec = Math.max(0, Math.round(Number(b.conversation_duration || b.duration_sec || b.duration || 0)));
    const summary = cleanStr(b.summary || (b.extracted_data && b.extracted_data.summary) || b.notes || `Bolna AI call ${status} (${durationSec}s)`).slice(0, 2000);
    const transcript = cleanStr(typeof b.transcript === 'string' ? b.transcript : JSON.stringify(b.transcript || '')).slice(0, 12000);
    const recordingUrl = cleanStr(b.recording_url || b.telephony_data && b.telephony_data.recording_url || '').slice(0, 500);
    const dryRun = Boolean(b.sanityDryRun || b.dryRun);

    let matchedLead = null;
    if (leadId) {
      const lr = await pool.query(`SELECT lead_id, investor_name, city, mobile_10, timeline_json, call_count FROM franchise_b2b_leads_v854 WHERE lead_id = $1 LIMIT 1`, [leadId]).catch(() => ({ rows: [] }));
      matchedLead = (lr.rows && lr.rows[0]) || null;
    } else if (mobile10.length === 10) {
      const mr = await pool.query(`SELECT lead_id, investor_name, city, mobile_10, timeline_json, call_count FROM franchise_b2b_leads_v854 WHERE mobile_10 = $1 ORDER BY updated_at DESC LIMIT 1`, [mobile10]).catch(() => ({ rows: [] }));
      matchedLead = (mr.rows && mr.rows[0]) || null;
      if (matchedLead) leadId = matchedLead.lead_id;
    }

    if (!dryRun) {
      await pool.query(
        `INSERT INTO samyak_v12138_bolna_calls
           (call_id, lead_id, mobile_10, investor_name, city, caller_id, agent_id, initiated_by, status, duration_sec, summary, transcript, recording_url, bolna_execution_id, raw_payload_json, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,'BOLNA_WEBHOOK',$8,$9,$10,$11,$12,$13,$14::jsonb,NOW(),NOW())
         ON CONFLICT (call_id) DO UPDATE SET
           status = EXCLUDED.status,
           duration_sec = EXCLUDED.duration_sec,
           summary = CASE WHEN EXCLUDED.summary <> '' THEN EXCLUDED.summary ELSE samyak_v12138_bolna_calls.summary END,
           transcript = CASE WHEN EXCLUDED.transcript <> '' THEN EXCLUDED.transcript ELSE samyak_v12138_bolna_calls.transcript END,
           recording_url = CASE WHEN EXCLUDED.recording_url <> '' THEN EXCLUDED.recording_url ELSE samyak_v12138_bolna_calls.recording_url END,
           raw_payload_json = EXCLUDED.raw_payload_json,
           updated_at = NOW()`,
        [
          callId, leadId, mobile10 || (matchedLead ? matchedLead.mobile_10 : ''),
          cleanStr((matchedLead && matchedLead.investor_name) || userData.investor_name || ''),
          cleanStr((matchedLead && matchedLead.city) || userData.city || ''),
          cfg.callerId, cleanStr(b.agent_id || cfg.agentId),
          status, durationSec, summary, transcript, recordingUrl, execId, JSON.stringify(b || {})
        ]
      );

      if (matchedLead && matchedLead.lead_id) {
        const prevTl = Array.isArray(matchedLead.timeline_json) ? matchedLead.timeline_json : [];
        const ev = {
          ts: nowIstStamp(),
          type: 'BOLNA_AI_CALL',
          actor: 'Bolna AI (74138.10777)',
          stage: status,
          callId,
          durationSec,
          recordingUrl,
          note: `${summary}${durationSec ? ` · Duration: ${durationSec}s` : ''}${recordingUrl ? ` · Recording: ${recordingUrl}` : ''}${transcript ? ` · Transcript captured (${transcript.length} chars)` : ''}`
        };
        const nextTl = [ev].concat(prevTl).slice(0, 120);
        await pool.query(
          `UPDATE franchise_b2b_leads_v854
              SET timeline_json = $2::jsonb,
                  call_count = COALESCE(call_count, 0) + 1,
                  last_called = $3,
                  updated_at = NOW(),
                  last_activity_at = NOW()
            WHERE lead_id = $1`,
          [matchedLead.lead_id, JSON.stringify(nextTl), nowIstStamp().slice(0, 10)]
        ).catch(() => {});
      }
      await truthLockV12136.bumpGlobalMutationEpochV12136(pool, 'GLOBAL', 'v12138_bolna_webhook', 'bolna_webhook').catch(() => {});
    }

    return res.json({
      ok: true,
      dryRun,
      callId,
      leadId,
      status,
      durationSec,
      recordingStored: Boolean(recordingUrl),
      transcriptStored: Boolean(transcript),
      timelineUpdated: Boolean(matchedLead && matchedLead.lead_id && !dryRun)
    });
  });
}

module.exports = {
  ensureBolnaTablesV12138,
  mountSamyakV12138BolnaRoutes
};
