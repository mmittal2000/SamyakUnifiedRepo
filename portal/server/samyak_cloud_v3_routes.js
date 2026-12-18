/**
 * SAMYAK ONE PORTAL — MUMBAI CLOUD RUN v3 HIGH-CONCURRENCY ENGINE (500+ USERS)
 * Region: asia-south1 (Mumbai) | Database: samyak-postgres-mumbai | Vault: gs://samyak-vault-mumbai
 * Mount inside your existing Cloud Run Express app:
 *   app.use(require('./samyak_cloud_v3_routes')({ pool }));
 */
'use strict';

const express = require('express');
const path = require('path');
const crypto = require('crypto');

const DUMMY_RECEIPT_RE = /^(0+|1+|2+|9+|123|1234|12345|123456|1234567890|test|dummy|sample|na|nil)$/i;
const ADMIN_ROLES = new Set(['SUPERADMIN', 'SUB-ADMIN', 'SUBADMIN', 'ADMIN', 'CMD', 'HQ']);
const ACCOUNTS_VIEW_ROLES = new Set(['SUPERADMIN', 'SUB-ADMIN', 'SUBADMIN', 'ADMIN', 'CMD', 'HQ', 'ACCOUNTS', 'AUDIT']);

function maskMobileForClient(rawMob) {
  const digits = String(rawMob || '').replace(/\D/g, '');
  if (digits.length < 4) return '••••••';
  return '••••••' + digits.slice(-4);
}

function signSessionJwt(payload, secret) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

function verifySessionJwt(token, secret) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const expected = crypto.createHmac('sha256', secret).update(`${parts[0]}.${parts[1]}`).digest('base64url');
  if (parts[2] !== expected) return null;
  const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  if (payload.exp && Date.now() > payload.exp) return null;
  return payload;
}

module.exports = function createSamyakV3Router({ pool, storageBucket = null }) {
  const router = express.Router();
  const jwtSecret = process.env.PORTAL_JWT_SECRET || process.env.MIGRATION_SECRET || 'change-in-secret-manager';

  // 1. Immutable Static Portal UI CDN (/portal-cdn/v256/*) — drops Apps Script shell load by 98%
  router.use('/portal-cdn', (req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    next();
  }, express.static(path.join(__dirname, '..', 'public', 'portal-cdn')), (req, res, next) => {
    // v12.1.74c (P0 18-Dec-2026): the file is NOT in this build. Never let a "not found" for a versioned file be cached.
    // During a staged rollout a new page's new bundle name reached the old revision, its 404 went out as
    // "public, max-age=31536000, immutable", Cloudflare kept it, and at 100% everyone got an unstyled page.
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('CDN-Cache-Control', 'no-store');
    res.setHeader('Cloudflare-CDN-Cache-Control', 'no-store');
    next();
  });

  // 2. Fixed Delta Export Endpoint (Strictly PORTAL_LIVE — prevents 356-row CLOUD_SYNC echo!)
  router.get('/api/admin/export-delta', async (req, res) => {
    try {
      const migSecret = req.headers['x-migration-secret'];
      if (!migSecret || migSecret !== process.env.MIGRATION_SECRET) {
        return res.status(401).json({ ok: false, error: 'Unauthorized' });
      }
      const mins = Math.min(Math.max(parseInt(req.query.minutes || '30', 10), 1), 1440);
      const q = await pool.query(
        `SELECT receipt_no, enrollment_id, branch AS branch_code, receipt_type, payment_mode,
                amount, utr_number, collected_by, receipt_date, entry_source AS source, created_at
           FROM fee_receipts
          WHERE entry_source = 'PORTAL_LIVE'
            AND created_at >= NOW() - ($1::int * INTERVAL '1 minute')
          ORDER BY created_at ASC
          LIMIT 500`,
        [mins]
      );
      return res.json({ ok: true, fee_receipts: q.rows });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  // 3. Batch Migrator Endpoint for All 18 Samyak Domains
  router.post('/api/admin/migrate-domain-v3', express.json({ limit: '15mb' }), async (req, res) => {
    const migSecret = req.headers['x-migration-secret'];
    if (!migSecret || migSecret !== process.env.MIGRATION_SECRET) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }
    const { domain, rows } = req.body || {};
    if (!domain || !Array.isArray(rows)) {
      return res.status(400).json({ ok: false, error: 'Missing domain or rows array' });
    }
    const client = await pool.connect();
    let upserted = 0;
    try {
      await client.query('BEGIN');
      for (const r of rows) {
        if (domain === 'hq_projects_tasks' && r.task_id) {
          await client.query(
            `INSERT INTO hq_projects_tasks (task_id, project_name, task_title, owner_email, priority, status, due_date, latest_update)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
             ON CONFLICT (task_id) DO UPDATE SET status = EXCLUDED.status, latest_update = EXCLUDED.latest_update, due_date = COALESCE(EXCLUDED.due_date, hq_projects_tasks.due_date), updated_at = NOW()`,
            [r.task_id, r.project_name || 'General HQ', r.task_title || 'Task', r.owner_email || '', r.priority || 'NORMAL', r.status || 'OPEN', r.due_date || null, r.latest_update || '']
          );
          upserted++;
        } else if (domain === 'hiring_talentos' && r.candidate_id) {
          await client.query(
            `INSERT INTO hiring_talentos (candidate_id, candidate_name, mobile_e164, email, role_applied, target_branch, pipeline_stage, escrow_utr, escrow_amount, notes)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
             ON CONFLICT (candidate_id) DO UPDATE SET pipeline_stage = EXCLUDED.pipeline_stage, notes = EXCLUDED.notes, updated_at = NOW()`,
            [r.candidate_id, r.candidate_name || 'Candidate', r.mobile_e164 || '0000000000', r.email || '', r.role_applied || 'Faculty', r.target_branch || 'HQ', r.pipeline_stage || 'APPLIED', r.escrow_utr || null, Number(r.escrow_amount || 0), r.notes || '']
          );
          upserted++;
        } else if (domain === 'leads_crm' && r.external_lead_id) {
          await client.query(
            `INSERT INTO leads_crm (external_lead_id, source_channel, student_name, mobile_e164, email, branch_code, course_interest, counselor_email, lead_stage, notes)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
             ON CONFLICT (external_lead_id) DO UPDATE SET lead_stage = EXCLUDED.lead_stage, counselor_email = EXCLUDED.counselor_email, notes = COALESCE(EXCLUDED.notes, leads_crm.notes), updated_at = NOW()`,
            [r.external_lead_id, r.source_channel || 'MERITTO', r.student_name || 'Lead', r.mobile_e164 || '0000000000', r.email || '', r.branch_code || 'HQ', r.course_interest || '', r.counselor_email || '', r.lead_stage || 'NEW', r.notes || '']
          );
          upserted++;
        } else if (domain === 'faculty_directory_ratings' && r.faculty_code) {
          await client.query(
            `INSERT INTO faculty_directory_ratings (faculty_code, faculty_name, email, home_branch, employment_type, skills_courses)
             VALUES ($1,$2,$3,$4,$5,$6)
             ON CONFLICT (faculty_code) DO UPDATE SET faculty_name = EXCLUDED.faculty_name, home_branch = EXCLUDED.home_branch, updated_at = NOW()`,
            [r.faculty_code, r.faculty_name || r.faculty_code, r.email || '', r.home_branch || 'HQ', r.employment_type || 'INTERNAL', Array.isArray(r.skills_courses) ? r.skills_courses : []]
          );
          upserted++;
        } else if (domain === 'partner_support_tickets' && r.ticket_id) {
          await client.query(
            `INSERT INTO partner_support_tickets (ticket_id, partner_branch, category, subject, status, mom_notes, raised_by)
             VALUES ($1,$2,$3,$4,$5,$6,$7)
             ON CONFLICT (ticket_id) DO UPDATE SET status = EXCLUDED.status, mom_notes = EXCLUDED.mom_notes, updated_at = NOW()`,
            [r.ticket_id, r.partner_branch || 'Partner', r.category || 'Support', r.subject || 'Ticket', r.status || 'OPEN', r.mom_notes || '', r.raised_by || 'partner@samyak']
          );
          upserted++;
        } else if (domain === 'udaan_academy_progress' && r.staff_email && r.topic_code) {
          await client.query(
            `INSERT INTO udaan_academy_progress (staff_email, topic_code, completed, quiz_score, reflection_note)
             VALUES ($1,$2,$3,$4,$5)
             ON CONFLICT (staff_email, topic_code) DO UPDATE SET completed = EXCLUDED.completed, quiz_score = EXCLUDED.quiz_score, reflection_note = EXCLUDED.reflection_note, completed_at = NOW()`,
            [r.staff_email, r.topic_code, Boolean(r.completed), Number(r.quiz_score || 0), r.reflection_note || '']
          );
          upserted++;
        } else if (domain === 'foulplay_security_alerts' && r.alert_id) {
          await client.query(
            `INSERT INTO foulplay_security_alerts (alert_id, severity, score, signal_code, staff_email, staff_name, role_name, branch_code, ip_address, summary)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
             ON CONFLICT (alert_id) DO NOTHING`,
            [r.alert_id, r.severity || 'HIGH', Number(r.score || 80), r.signal_code || 'SIGNAL', r.staff_email || 'unknown@samyak', r.staff_name || '', r.role_name || '', r.branch_code || '', r.ip_address || '', r.summary || 'Security Alert']
          );
          upserted++;
        } else if (domain === 'branch_inventory_books' && r.branch_code && r.book_title) {
          await client.query(
            `INSERT INTO branch_inventory_books (branch_code, book_title, stock_on_hand)
             VALUES ($1,$2,$3)
             ON CONFLICT (branch_code, book_title) DO UPDATE SET stock_on_hand = EXCLUDED.stock_on_hand, updated_at = NOW()`,
            [r.branch_code, r.book_title, Number(r.stock_on_hand || 0)]
          );
          upserted++;
        } else if (domain === 'accounts_issue_reviews' && r.issue_id) {
          await client.query(
            `INSERT INTO accounts_issue_reviews (issue_id, category_tab, enrollment_id, student_name, branch_code, amount, plain_english_issue, review_status)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
             ON CONFLICT (issue_id) DO UPDATE SET review_status = EXCLUDED.review_status, amount = EXCLUDED.amount, updated_at = NOW()`,
            [r.issue_id, r.category_tab || 'BRANCH_CASH', r.enrollment_id || '', r.student_name || '', r.branch_code || 'HQ', Number(r.amount || 0), r.plain_english_issue || 'Review item', r.review_status || 'OPEN']
          );
          upserted++;
        } else if (domain === 'loan_reconciliations' && r.loan_case_id) {
          await client.query(
            `INSERT INTO loan_reconciliations (loan_case_id, enrollment_id, student_name, branch_code, nbfc_partner, sanctioned_amount, disbursed_net_amount, subvention_bank_charges, utr_reference, recon_status, remarks)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
             ON CONFLICT (loan_case_id) DO UPDATE SET recon_status = EXCLUDED.recon_status, disbursed_net_amount = EXCLUDED.disbursed_net_amount, updated_at = NOW()`,
            [r.loan_case_id, r.enrollment_id || '', r.student_name || 'Student', r.branch_code || 'HQ', r.nbfc_partner || 'NBFC', Number(r.sanctioned_amount || 0), Number(r.disbursed_net_amount || 0), Number(r.subvention_bank_charges || 0), r.utr_reference || null, r.recon_status || 'PENDING', r.remarks || '']
          );
          upserted++;
        } else if (domain === 'portal_audit_log' && r.actor_email) {
          await client.query(
            `INSERT INTO portal_audit_log (actor_email, actor_role, branch_code, action_type, target_entity, target_id, detail)
             VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)`,
            [r.actor_email, r.actor_role || '', r.branch_code || '', r.action_type || 'ACTION', r.target_entity || '', r.target_id || '', JSON.stringify(r.detail || {})]
          );
          upserted++;
        }
      }
            await client.query('COMMIT');
      try { await client.query('REFRESH MATERIALIZED VIEW mv_dashboard_branch_kpis'); } catch (_eMv) {}
      return res.json({ ok: true, domain, upserted });
    } catch (err) {
      await client.query('ROLLBACK');
      return res.status(500).json({ ok: false, error: err.message });
    } finally {
      client.release();
    }
  });

  // 4. Private Google Cloud Storage Mumbai Vault (Write-Only Counselor Upload + 15-Min Accounts/CMD View)
  router.post('/api/vault/sign-upload', express.json(), async (req, res) => {
    try {
      const auth = verifySessionJwt(req.headers.authorization?.replace(/^Bearer\s+/i, ''), jwtSecret);
      if (!auth) return res.status(401).json({ ok: false, error: 'Please sign in again.' });
      if (!storageBucket) return res.status(503).json({ ok: false, error: 'GCS bucket binding not configured yet.' });

      const { category = 'proof', enrollmentId = 'GEN', contentType = 'image/jpeg' } = req.body || {};
      const safeId = String(enrollmentId).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32) || 'GEN';
      const objectPath = `${category}/${new Date().toISOString().slice(0, 10)}/${safeId}_${Date.now()}.jpg`;
      const [uploadUrl] = await storageBucket.file(objectPath).getSignedUrl({
        version: 'v4',
        action: 'write',
        expires: Date.now() + 60 * 1000,
        contentType
      });
      return res.json({ ok: true, objectPath, uploadUrl, badgeLabel: 'Attached ✓' });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  router.post('/api/vault/sign-view', express.json(), async (req, res) => {
    try {
      const auth = verifySessionJwt(req.headers.authorization?.replace(/^Bearer\s+/i, ''), jwtSecret);
      if (!auth) return res.status(401).json({ ok: false, error: 'Please sign in again.' });
      const roleUp = String(auth.role || '').toUpperCase();
      const allowed = [...ACCOUNTS_VIEW_ROLES].some(r => roleUp.includes(r));
      if (!allowed) {
        return res.status(403).json({ ok: false, error: 'Attachment viewing is restricted to Accounts and Management.' });
      }
      if (!storageBucket) return res.status(503).json({ ok: false, error: 'GCS bucket binding not configured yet.' });
      const { objectPath } = req.body || {};
      const [viewUrl] = await storageBucket.file(String(objectPath || '')).getSignedUrl({
        version: 'v4',
        action: 'read',
        expires: Date.now() + 15 * 60 * 1000
      });
      return res.json({ ok: true, viewUrl });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  // 5. High-Concurrency Portal RPC Bridge (/api/rpc/:method) — 15-28ms Mumbai SQL Execution
  const unmaskRateMap = new Map();
  router.post('/api/rpc/:method', express.json({ limit: '6mb' }), async (req, res) => {
    const method = String(req.params.method || '');
    const args = Array.isArray(req.body?.args) ? req.body.args : [];
    const auth = verifySessionJwt(req.headers.authorization?.replace(/^Bearer\s+/i, ''), jwtSecret);

    try {
      if (method === 'getDashboardBranchKpisFast') {
        if (!auth) return res.status(401).json({ ok: false, error: 'Session expired.' });
        const rows = await pool.query('SELECT * FROM mv_dashboard_branch_kpis ORDER BY total_collected DESC');
        return res.json({ ok: true, result: rows.rows });
      }

      if (method === 'searchAdmissionsFast') {
        if (!auth) return res.status(401).json({ ok: false, error: 'Session expired.' });
        const qStr = String(args[0]?.query || '').trim();
        const isAll = ADMIN_ROLES.has(String(auth.role || '').toUpperCase()) || auth.allowedBranches === 'ALL';
        const branchFilter = isAll ? null : (Array.isArray(auth.branches) ? auth.branches : []);
        const digits = qStr.replace(/\D/g, '');
        const sql = `
          SELECT enrollment_id, student_name, branch, course_name, counselor_name, faculty_name,
                 gross_booked_fee, discount_amount, total_paid, mobile_raw
            FROM admissions
           WHERE ($1::text[] IS NULL OR branch = ANY($1))
             AND ($2 = '' OR enrollment_id ILIKE '%' || $2 || '%' OR student_name ILIKE '%' || $2 || '%'
                  OR ($3 <> '' AND regexp_replace(coalesce(mobile_raw,''), '\D', '', 'g') LIKE '%' || $3 || '%'))
           ORDER BY updated_at DESC
           LIMIT 50`;
        const r = await pool.query(sql, [branchFilter, qStr, digits]);
        const safeRows = r.rows.map(row => ({
          ...row,
          mobile_masked: maskMobileForClient(row.mobile_raw),
          mobile_raw: undefined
        }));
        return res.json({ ok: true, result: safeRows });
      }

      if (method === 'unmaskSingleStudentMobile') {
        if (!auth) return res.status(401).json({ ok: false, error: 'Session expired.' });
        const nowMin = Math.floor(Date.now() / 60000);
        const rk = `${auth.email}:${nowMin}`;
        const used = (unmaskRateMap.get(rk) || 0) + 1;
        if (used > 20) {
          return res.status(429).json({ ok: false, error: 'Please wait a minute before viewing more numbers.' });
        }
        unmaskRateMap.set(rk, used);
        const enrolId = String(args[0] || '').trim();
        const r = await pool.query('SELECT mobile_raw, branch FROM admissions WHERE enrollment_id = $1 LIMIT 1', [enrolId]);
        if (!r.rows.length) return res.status(404).json({ ok: false, error: 'Student record not found.' });
        await pool.query(
          'INSERT INTO portal_audit_log (actor_email, actor_role, branch_code, action_type, target_entity, target_id) VALUES ($1,$2,$3,$4,$5,$6)',
          [auth.email, auth.role, r.rows[0].branch, 'MOBILE_UNMASK_SINGLE', 'admissions', enrolId]
        );
        return res.json({ ok: true, result: { mobile: r.rows[0].mobile_raw, autoRemaskSeconds: 45 } });
      }

      if (method === 'submitLiveFeeReceipt') {
        if (!auth) return res.status(401).json({ ok: false, error: 'Session expired.' });
        const p = args[0] || {};
        const rcptNo = String(p.receiptNo || '').trim();
        const utrNo = String(p.utr || '').trim();
        if (!rcptNo || DUMMY_RECEIPT_RE.test(rcptNo.replace(/[^A-Za-z0-9]/g, ''))) {
          return res.status(400).json({ ok: false, error: 'Please enter the actual printed Receipt Number from the receipt book.' });
        }
        if (utrNo && DUMMY_RECEIPT_RE.test(utrNo.replace(/[^A-Za-z0-9]/g, ''))) {
          return res.status(400).json({ ok: false, error: 'Please enter the genuine bank or UPI Reference Number.' });
        }
        const ins = await pool.query(
          `INSERT INTO fee_receipts (receipt_no, enrollment_id, student_name, branch, receipt_type, payment_mode, amount, utr_number, collected_by, receipt_date, entry_source, proof_gcs_path)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,(NOW() AT TIME ZONE 'Asia/Kolkata')::date,'PORTAL_LIVE',$10)
           ON CONFLICT (receipt_no) DO NOTHING
           RETURNING receipt_no`,
          [rcptNo, p.enrollmentId, p.studentName, p.branch, p.receiptType || 'DUE', p.paymentMode || 'UPI', Number(p.amount || 0), utrNo || null, auth.email, p.proofGcsPath || null]
        );
        if (!ins.rows.length) {
          return res.status(409).json({ ok: false, error: 'This Receipt Number is already saved.' });
        }
        return res.json({ ok: true, result: { receiptNo: rcptNo, saved: true } });
      }

      return res.status(404).json({ ok: false, error: `Unmapped RPC method: ${method}` });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  return router;
};
