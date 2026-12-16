'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.28 — HARDENED VERTICALS, TWO-GATE ONBOARDING,
 * PARTNER AUDIENCE COMMS & RAKESH VARIABLE-ONLY HR LETTERS PDF ENGINE
 * ============================================================================
 * - Workstream 1: Partner Broadcast/Notice/WA/Email/Meeting Composer with
 *                 mandatory Status Audience Selector (Active/Hold/Closed/Deal Done/All)
 * - Workstream 4: Two-Gate Brand-Owned Onboarding Approval:
 *                 Gate 1 (Portal-Only Access): Monika Sain + CMD
 *                 Gate 2 (HR & Payroll): Rakesh Kumar (SMYK00288) + CMD (Monika 403)
 *                 Hard Payroll Lock: BOTH gates required before Salary/Payroll
 * - Workstream 7: Variable-Only 1-Click Offer & Appointment Letter PDF Generator
 *                 (pdf-lib real binary PDF, Samyak IT Solutions Pvt. Ltd. letterhead,
 *                 Samyak Pulse ref, Auto Annexure-A, revised minimum-liability clauses,
 *                 master templates locked to CMD/Admin [403 for Rakesh], PG log)
 * ============================================================================
 */

const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');

const CMD_EMAILS = new Set([
  'mmittal2000@gmail.com',
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'cmd@samyakinfotech.com'
]);
const ADMIN_EMAILS = new Set([
  'monikasain223@gmail.com',
  'smilewithmahak@gmail.com',
  'smilewithmahk@gmail.com',
  'meghnagupta@samyakinfotech.com',
  'meghna@samyakinfotech.com'
]);
const MONIKA_EMAILS = new Set([
  'monikasain223@gmail.com',
  'monikasain.samyak@gmail.com',
  'monika@samyakinfotech.com'
]);
const RAKESH_HR_EMAILS = new Set([
  'rklodi95@gmail.com',
  'hr@samyakinfotech.com',
  'rakesh@samyakinfotech.com'
]);
const PARTNER_VERTICAL_EMAILS = new Set([
  'priyankajoshi.samyak@gmail.com', 'priyanka@samyakinfotech.com', 'priyanka.joshi@samyakinfotech.com', 'pkg70431@gmail.com', 'jpriyanka8561@gmail.com',
  'ggoyal75top@gmail.com', 'girish.goyal@samyakinfotech.com',
  'rathoredev136@gmail.com', 'dev@samyakinfotech.com', 'partner@samyakinfotech.com',
  'kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'komalkumawat96728@gmail.com'
]);

const COMPANY_NAME = 'SAMYAK IT SOLUTIONS PRIVATE LIMITED';
const COMPANY_ADDRESS = 'C-23, Swej Farm, Sodala, Jaipur - 302019, Rajasthan, India';
const COMPANY_CONTACT = 'Web: www.samyakinfotech.com  |  HR Desk: hr@samyakinfotech.com  |  Portal: Samyak Pulse (Samyak One Portal)';

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function nowIstStr() { return new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 19) + ' IST'; }
function todayYmdIst() { return new Date(Date.now() + 19800000).toISOString().slice(0, 10); }
function fmtInr(n) { return 'Rs. ' + Math.round(Number(n || 0)).toLocaleString('en-IN'); }

// Safe ASCII sanitizer for StandardFonts (WinAnsi)
function pdfSafe(s) {
  return String(s == null ? '' : s)
    .replace(/₹/g, 'Rs. ')
    .replace(/[–—]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/•/g, '*')
    .replace(/[^\x20-\x7E\n]/g, ' ');
}

function computeAnnexureACtcV12128(annualCtcRs, pfEsicEnabled) {
  const annualCtc = Math.max(0, Math.round(Number(annualCtcRs || 0)));
  const monthlyCtc = Math.round(annualCtc / 12);
  const basicMonthly = Math.round(monthlyCtc * 0.40);
  const hraMonthly = Math.round(monthlyCtc * 0.20);
  const employerPfMonthly = pfEsicEnabled ? Math.min(1800, Math.round(basicMonthly * 0.12)) : 0;
  const employerEsicMonthly = (pfEsicEnabled && monthlyCtc <= 21000) ? Math.round(monthlyCtc * 0.0325) : 0;
  const specialAllowanceMonthly = Math.max(0, monthlyCtc - basicMonthly - hraMonthly - employerPfMonthly - employerEsicMonthly);
  const grossMonthly = basicMonthly + hraMonthly + specialAllowanceMonthly;
  const employeePfMonthly = pfEsicEnabled ? Math.min(1800, Math.round(basicMonthly * 0.12)) : 0;
  const employeeEsicMonthly = (pfEsicEnabled && monthlyCtc <= 21000) ? Math.round(grossMonthly * 0.0075) : 0;
  const netInHandMonthly = Math.max(0, grossMonthly - employeePfMonthly - employeeEsicMonthly);

  return {
    annualCtcRs: annualCtc,
    monthlyCtcRs: monthlyCtc,
    pfEsicEnabled: Boolean(pfEsicEnabled),
    rows: [
      { component: 'Basic Salary (40% of CTC)', monthlyRs: basicMonthly, annualRs: basicMonthly * 12 },
      { component: 'House Rent Allowance (HRA - 20%)', monthlyRs: hraMonthly, annualRs: hraMonthly * 12 },
      { component: 'Special & Conveyance Allowance', monthlyRs: specialAllowanceMonthly, annualRs: specialAllowanceMonthly * 12 },
      { component: 'Monthly Gross Salary (A)', monthlyRs: grossMonthly, annualRs: grossMonthly * 12, isSubtotal: true },
      { component: 'Employer PF Contribution (Statutory)', monthlyRs: employerPfMonthly, annualRs: employerPfMonthly * 12 },
      { component: 'Employer ESIC Contribution (if <= Rs. 21,000)', monthlyRs: employerEsicMonthly, annualRs: employerEsicMonthly * 12 },
      { component: 'Total Cost to Company (CTC = A + Statutory)', monthlyRs: monthlyCtc, annualRs: annualCtc, isTotal: true },
      { component: 'Less: Employee PF Deduction', monthlyRs: employeePfMonthly, annualRs: employeePfMonthly * 12 },
      { component: 'Less: Employee ESIC Deduction', monthlyRs: employeeEsicMonthly, annualRs: employeeEsicMonthly * 12 },
      { component: 'Estimated Monthly Net Take-Home (Before TDS/PT)', monthlyRs: netInHandMonthly, annualRs: netInHandMonthly * 12, isSubtotal: true }
    ]
  };
}

// Locked Master Templates (CMD / Admin editable only; Rakesh strictly 403 on edit!)
const MASTER_TEMPLATES_V12128 = {
  OFFER_LETTER: {
    templateKey: 'OFFER_LETTER',
    version: 'v12.1.28-MIN-LIABILITY',
    title: 'Offer of Employment (1-Page Minimum-Liability)',
    lockedForHr: true,
    updatedBy: 'mmittal2000@gmail.com',
    updatedAtIst: '2026-12-14 14:45:00 IST'
  },
  APPOINTMENT_LETTER: {
    templateKey: 'APPOINTMENT_LETTER',
    version: 'v12.1.28-MIN-LIABILITY',
    title: 'Appointment Letter + Auto Annexure-A CTC Breakup',
    lockedForHr: true,
    updatedBy: 'mmittal2000@gmail.com',
    updatedAtIst: '2026-12-14 14:45:00 IST'
  }
};

function wrapLines(text, maxChars) {
  const out = [];
  for (const para of pdfSafe(text).split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) { out.push(''); continue; }
    let cur = '';
    for (const w of words) {
      if ((cur + (cur ? ' ' : '') + w).length > maxChars) {
        if (cur) out.push(cur);
        cur = w;
      } else {
        cur = cur ? (cur + ' ' + w) : w;
      }
    }
    if (cur) out.push(cur);
  }
  return out;
}

async function generateHrLetterPdfBufferV12128(rec) {
  const pdfDoc = await PDFDocument.create();
  const fontReg = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const PAGE_W = 595.28; // A4
  const PAGE_H = 841.89;
  const M = 46;
  const BOTTOM_SAFE = 62;

  const pages = [];
  let page = null;
  let y = 0;

  function addPage(isFirst) {
    page = pdfDoc.addPage([PAGE_W, PAGE_H]);
    pages.push(page);
    // Letterhead banner
    page.drawRectangle({ x: 0, y: PAGE_H - 74, width: PAGE_W, height: 74, color: rgb(0.06, 0.14, 0.32) });
    page.drawRectangle({ x: 0, y: PAGE_H - 78, width: PAGE_W, height: 4, color: rgb(0.05, 0.59, 0.41) });
    page.drawText(COMPANY_NAME, { x: M, y: PAGE_H - 30, size: 14, font: fontBold, color: rgb(1, 1, 1) });
    page.drawText(COMPANY_ADDRESS, { x: M, y: PAGE_H - 46, size: 8.8, font: fontReg, color: rgb(0.84, 0.90, 0.98) });
    page.drawText(COMPANY_CONTACT, { x: M, y: PAGE_H - 60, size: 8.2, font: fontReg, color: rgb(0.70, 0.82, 0.95) });
    y = isFirst ? (PAGE_H - 102) : (PAGE_H - 96);
  }

  function ensureSpace(hNeeded) {
    if (!page || y - hNeeded < BOTTOM_SAFE) addPage(false);
  }

  function drawHeading(txt) {
    ensureSpace(26);
    page.drawText(pdfSafe(txt), { x: M, y, size: 11.5, font: fontBold, color: rgb(0.06, 0.14, 0.32) });
    y -= 16;
  }

  function drawPara(txt, opts = {}) {
    const size = opts.size || 9.4;
    const lh = opts.lineHeight || 13.2;
    const font = opts.bold ? fontBold : fontReg;
    const maxChars = opts.maxChars || 92;
    const lines = wrapLines(txt, maxChars);
    for (const ln of lines) {
      ensureSpace(lh + 4);
      if (ln) page.drawText(ln, { x: M + (opts.indent || 0), y, size, font, color: opts.color || rgb(0.11, 0.15, 0.22) });
      y -= lh;
    }
    y -= (opts.after != null ? opts.after : 4);
  }

  const annex = rec.annexureA || computeAnnexureACtcV12128(rec.annualCtcRs, rec.pfEsicEnabled);
  const letterType = String(rec.letterType || 'OFFER_LETTER').toUpperCase();

  addPage(true);

  // Ref / Date header line
  page.drawText(pdfSafe(`Ref No: ${rec.letterId}`), { x: M, y, size: 9.2, font: fontBold, color: rgb(0.15, 0.20, 0.30) });
  page.drawText(pdfSafe(`Date: ${rec.letterDate}`), { x: PAGE_W - M - 135, y, size: 9.2, font: fontBold, color: rgb(0.15, 0.20, 0.30) });
  y -= 20;

  if (letterType === 'OFFER_LETTER') {
    // 1-PAGE REVISED MINIMUM-LIABILITY OFFER LETTER
    page.drawText('OFFER OF EMPLOYMENT (CONDITIONAL)', { x: M, y, size: 13.5, font: fontBold, color: rgb(0.05, 0.45, 0.32) });
    y -= 20;

    drawPara(`To,\n${rec.candidateName}${rec.employeeId ? ' (Ref/Emp ID: ' + rec.employeeId + ')' : ''}\nDesignation Offered: ${rec.designation}  |  Department: ${rec.department}\nAssigned Branch / Location: ${rec.branch}  |  Reporting Manager: ${rec.reportingManager}`, { bold: true, size: 9.3, lineHeight: 13, after: 8 });

    drawPara(`Dear ${rec.candidateName},`, { bold: true, after: 6 });

    drawPara(
      `We are pleased to extend this conditional Offer of Employment to you for the position of ${rec.designation} in the ${rec.department} department at ${COMPANY_NAME}, posted at ${rec.branch}, reporting to ${rec.reportingManager}. Your expected Date of Joining is ${rec.joiningDate}.`,
      { after: 6 }
    );

    drawPara(
      `1. Compensation & Payroll Cycle: Your proposed Total Annual Cost to Company (CTC) shall be ${fmtInr(rec.annualCtcRs)} per annum (${fmtInr(annex.monthlyCtcRs)} per month; statutory PF/ESIC ${rec.pfEsicEnabled ? 'Applicable per statute' : 'Not Applicable / Exempt'}), detailed in your Appointment Letter Annexure-A upon joining. Salary shall be disbursed strictly as per the Company payroll cycle in accordance with applicable law.`,
      { after: 5 }
    );

    drawPara(
      `2. Onboarding via Samyak Pulse (Samyak One Portal): All pre-joining KYC, mandatory document submission, daily selfie+GPS attendance, shift roster, and leave approvals shall be managed exclusively through Samyak Pulse (Samyak One Portal). Both Portal Access approval and HR/Payroll verification on Samyak Pulse are mandatory prerequisites for payroll activation.`,
      { after: 5 }
    );

    drawPara(
      `3. Probation & Notice Terms: Your appointment shall be subject to a probationary period of ${rec.probationMonths} month(s) (extendable at Company discretion) and a post-confirmation notice period of ${rec.noticePeriodDays} days (or salary in lieu of notice at Company discretion), governed by the detailed Appointment Letter issued upon joining.`,
      { after: 5 }
    );

    drawPara(
      `4. Conditional Nature, Background Verification & Right to Withdraw Without Liability: This offer is strictly conditional upon (a) satisfactory verification of your educational, identity, address, and prior employment credentials, (b) medical/operational fitness, and (c) execution of the formal Appointment Letter and confidentiality undertakings. ${COMPANY_NAME} reserves the absolute right to modify or withdraw this offer at any time prior to your actual joining without any financial, legal, or equitable liability whatsoever.`,
      { after: 5 }
    );

    drawPara(
      `5. Offer Expiry & Acceptance: This Offer Letter remains valid until ${rec.offerExpiryDate}. If signed acceptance is not received on or before ${rec.offerExpiryDate}, this offer shall automatically lapse and stand null and void. Any dispute shall be subject to the exclusive jurisdiction of competent courts at Jaipur, Rajasthan.`,
      { after: 12 }
    );

    // Signature block on same page 1
    ensureSpace(95);
    page.drawLine({ start: { x: M, y }, end: { x: PAGE_W - M, y }, thickness: 0.7, color: rgb(0.75, 0.80, 0.88) });
    y -= 16;
    page.drawText(pdfSafe(`For ${COMPANY_NAME}`), { x: M, y, size: 9.5, font: fontBold, color: rgb(0.06, 0.14, 0.32) });
    page.drawText('Candidate Acceptance & Confirmation', { x: PAGE_W / 2 + 20, y, size: 9.5, font: fontBold, color: rgb(0.06, 0.14, 0.32) });
    y -= 34;
    page.drawText(pdfSafe(rec.signatory || 'Authorized Signatory — HR & Management'), { x: M, y, size: 9, font: fontBold, color: rgb(0.15, 0.20, 0.30) });
    page.drawText(pdfSafe(`Signed: ${rec.candidateName}  |  Date: ______________`), { x: PAGE_W / 2 + 20, y, size: 9, font: fontReg, color: rgb(0.15, 0.20, 0.30) });
    y -= 13;
    page.drawText('Jaipur Head Office (Samyak Pulse Verified)', { x: M, y, size: 8.2, font: fontReg, color: rgb(0.42, 0.48, 0.56) });
    page.drawText('I accept the above conditional terms before expiry.', { x: PAGE_W / 2 + 20, y, size: 8.2, font: fontReg, color: rgb(0.42, 0.48, 0.56) });
  } else {
    // REVISED MINIMUM-LIABILITY APPOINTMENT LETTER + AUTO ANNEXURE-A
    page.drawText('LETTER OF APPOINTMENT & TERMS OF EMPLOYMENT', { x: M, y, size: 13.5, font: fontBold, color: rgb(0.06, 0.14, 0.32) });
    y -= 20;

    drawPara(`To,\n${rec.candidateName}${rec.employeeId ? ' (Employee ID: ' + rec.employeeId + ')' : ''}\nDesignation: ${rec.designation}  |  Department: ${rec.department}\nBranch / Hub: ${rec.branch}  |  Reporting Manager: ${rec.reportingManager}\nEffective / Joining Date: ${rec.joiningDate}`, { bold: true, size: 9.3, lineHeight: 13, after: 8 });

    drawPara(`Dear ${rec.candidateName},`, { bold: true, after: 5 });
    drawPara(
      `With reference to your acceptance of our offer and onboarding via Samyak Pulse (Samyak One Portal), ${COMPANY_NAME} is pleased to appoint you as ${rec.designation} (${rec.department}) effective ${rec.joiningDate}, on the following terms and conditions:`,
      { after: 6 }
    );

    drawHeading('1. Appointment, Posting & Transferability');
    drawPara(
      `Your initial posting is at ${rec.branch}, reporting to ${rec.reportingManager}. The Company reserves the right to transfer or assign you to any existing or future Samyak branch, department, shift, or affiliate entity across India based on business requirements.`,
      { after: 5 }
    );

    drawHeading('2. Compensation, Payroll Cycle & Statutory Enactments');
    drawPara(
      `Your Total Annual CTC is ${fmtInr(rec.annualCtcRs)} (${fmtInr(annex.monthlyCtcRs)}/month), structured as set out in Annexure-A attached hereto. Remuneration shall be paid in accordance with the Company payroll cycle in accordance with applicable law, subject to statutory deductions under applicable labour and tax enactments. Attendance logged and verified on Samyak Pulse (Samyak One Portal) shall form the sole basis for payable days.`,
      { after: 5 }
    );

    drawHeading('3. Probation Period & Confirmation');
    drawPara(
      `You shall serve an initial probationary period of ${rec.probationMonths} month(s) from your joining date. The Company may extend probation in writing if performance, attendance, or compliance benchmarks require further review. Confirmation shall take effect only upon written confirmation issued via Samyak Pulse/HR.`,
      { after: 5 }
    );

    drawHeading('4. Notice Period, Separation & Full-and-Final Settlement');
    drawPara(
      `Post-confirmation, either party may terminate employment by serving ${rec.noticePeriodDays} days prior written notice, or by payment of basic/gross salary in lieu of notice solely at the written discretion of the Company. Upon separation, pro-rata earned pay shall be processed subject to complete handover of Company assets, student/lead records, portal credentials, formal No-Dues clearance, and lawful notice-pay set-off. Abandonment of duty or material misconduct may result in immediate termination without notice or pay in lieu of notice.`,
      { after: 5 }
    );

    drawHeading('5. Documented Actual Training & Onboarding Cost Recovery (Section 74)');
    drawPara(
      `Where the Company incurs documented, verifiable third-party certification, specialized technical training, or onboarding expenditure on your behalf, and you resign before completing 12 months from such training, the Company may lawfully recover solely the reasonable, documented actual expenditure incurred (strictly in compliance with Section 74 of the Indian Contract Act, 1872), without any arbitrary penalty.`,
      { after: 5 }
    );

    drawHeading('6. Code of Conduct, Equal Opportunity & Clause 15.3(IX)');
    drawPara(
      `You shall faithfully adhere to all Samyak One Portal SOPs, including the strict Zero-Demo Expert Counselling Policy, verified receipt discipline, and workplace dignity standards. Clause 15.3(IX): Every employee shall strictly "Not unlawfully engage in discriminatory behavior" or harassment of any kind toward students, colleagues, franchise partners, or visitors, and shall maintain the highest ethical effects in all official dealings.`,
      { after: 5 }
    );

    drawHeading('7. Non-Solicitation (12-24 Months) & CRM / WhatsApp / Portal Data Protection');
    drawPara(
      `All student records, enquiry leads, Meritto/CRM databases, official WhatsApp 10777/50777/student chats, franchisee contacts, fee ledgers, syllabi, and Samyak One Portal data constitute strictly confidential proprietary property of ${COMPANY_NAME}. Exporting, screenshotting, copying, or sharing any student/lead/partner contact outside authorized portal workflows is strictly prohibited and actionable. During employment and for 12 to 24 months post-separation, you shall not directly or indirectly solicit, divert, or poach any Samyak student, active enquiry lead, franchise partner, or employee.`,
      { after: 5 }
    );

    drawHeading('8. Severability & Exclusive Jaipur Jurisdiction');
    drawPara(
      `Severability: If any provision or sub-clause of this Appointment Letter is held invalid or unenforceable by a court of law, the remaining provisions shall continue in full force and effect. Exclusive Jurisdiction: This Agreement shall be governed by the laws of India, and any dispute arising hereunder shall be subject to the exclusive jurisdiction of the competent courts at Jaipur, Rajasthan alone.`,
      { after: 10 }
    );

    // ANNEXURE-A ON CLEAN NEW PAGE
    addPage(false);
    page.drawText('ANNEXURE-A: COMPENSATION & CTC BREAKUP', { x: M, y, size: 13, font: fontBold, color: rgb(0.05, 0.45, 0.32) });
    y -= 18;
    drawPara(
      `Employee: ${rec.candidateName}${rec.employeeId ? ' (' + rec.employeeId + ')' : ''}  |  Designation: ${rec.designation}  |  Branch: ${rec.branch}  |  PF/ESIC: ${rec.pfEsicEnabled ? 'Enabled (Statutory)' : 'Not Applicable'}`,
      { bold: true, size: 9, after: 10 }
    );

    // Draw CTC Table
    const colX = [M, M + 280, M + 395];
    const rowH = 20;
    page.drawRectangle({ x: M, y: y - 4, width: PAGE_W - 2 * M, height: rowH, color: rgb(0.06, 0.14, 0.32) });
    page.drawText('Salary Component', { x: colX[0] + 6, y: y + 2, size: 9, font: fontBold, color: rgb(1, 1, 1) });
    page.drawText('Monthly (INR)', { x: colX[1] + 6, y: y + 2, size: 9, font: fontBold, color: rgb(1, 1, 1) });
    page.drawText('Annual (INR)', { x: colX[2] + 6, y: y + 2, size: 9, font: fontBold, color: rgb(1, 1, 1) });
    y -= rowH;

    for (let i = 0; i < annex.rows.length; i++) {
      const r = annex.rows[i];
      const bg = r.isTotal ? rgb(0.90, 0.96, 0.93) : (r.isSubtotal ? rgb(0.94, 0.96, 0.99) : (i % 2 === 0 ? rgb(0.99, 0.99, 1) : rgb(1, 1, 1)));
      page.drawRectangle({ x: M, y: y - 4, width: PAGE_W - 2 * M, height: rowH, color: bg });
      page.drawRectangle({ x: M, y: y - 4, width: PAGE_W - 2 * M, height: rowH, borderColor: rgb(0.84, 0.88, 0.93), borderWidth: 0.5 });
      const f = (r.isTotal || r.isSubtotal) ? fontBold : fontReg;
      page.drawText(pdfSafe(r.component), { x: colX[0] + 6, y: y + 2, size: 8.8, font: f, color: rgb(0.10, 0.14, 0.22) });
      page.drawText(fmtInr(r.monthlyRs), { x: colX[1] + 6, y: y + 2, size: 8.8, font: f, color: rgb(0.10, 0.14, 0.22) });
      page.drawText(fmtInr(r.annualRs), { x: colX[2] + 6, y: y + 2, size: 8.8, font: f, color: rgb(0.10, 0.14, 0.22) });
      y -= rowH;
    }

    y -= 14;
    drawPara(
      `Note: Statutory taxes (TDS / Professional Tax, if applicable) shall be deducted as per prevailing Indian enactments. Payroll activation requires both Portal Access Approval and HR/Payroll Verification inside Samyak Pulse (Samyak One Portal).`,
      { size: 8.5, color: rgb(0.35, 0.42, 0.50), after: 18 }
    );

    // Acceptance & Signature Block
    ensureSpace(105);
    page.drawLine({ start: { x: M, y }, end: { x: PAGE_W - M, y }, thickness: 0.8, color: rgb(0.75, 0.80, 0.88) });
    y -= 18;
    page.drawText(pdfSafe(`For ${COMPANY_NAME}`), { x: M, y, size: 9.5, font: fontBold, color: rgb(0.06, 0.14, 0.32) });
    page.drawText('Employee Declaration & Acceptance', { x: PAGE_W / 2 + 15, y, size: 9.5, font: fontBold, color: rgb(0.06, 0.14, 0.32) });
    y -= 36;
    page.drawText(pdfSafe(rec.signatory || 'Authorized Signatory — HR & Management'), { x: M, y, size: 9, font: fontBold, color: rgb(0.15, 0.20, 0.30) });
    page.drawText(pdfSafe(`Signature: _______________________`), { x: PAGE_W / 2 + 15, y, size: 9, font: fontReg, color: rgb(0.15, 0.20, 0.30) });
    y -= 14;
    page.drawText(pdfSafe(`Ref: ${rec.letterId} | Samyak Pulse Verified`), { x: M, y, size: 8.2, font: fontReg, color: rgb(0.42, 0.48, 0.56) });
    page.drawText(pdfSafe(`Name: ${rec.candidateName}  |  Date: ____________`), { x: PAGE_W / 2 + 15, y, size: 8.4, font: fontReg, color: rgb(0.42, 0.48, 0.56) });
  }

  // Stamp page numbers on every page
  const totalPages = pages.length;
  for (let idx = 0; idx < totalPages; idx++) {
    const p = pages[idx];
    p.drawLine({ start: { x: M, y: 42 }, end: { x: PAGE_W - M, y: 42 }, thickness: 0.5, color: rgb(0.84, 0.88, 0.93) });
    p.drawText(pdfSafe(`${COMPANY_NAME} — Confidential HR Document (${rec.letterId})`), { x: M, y: 28, size: 7.8, font: fontReg, color: rgb(0.45, 0.50, 0.58) });
    p.drawText(`Page ${idx + 1} of ${totalPages}`, { x: PAGE_W - M - 58, y: 28, size: 8.2, font: fontBold, color: rgb(0.30, 0.36, 0.46) });
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

const MEM_HARDENED_V12128 = {
  tablesReady: false,
  brandOnboardingGates: [
    {
      onbId: 'ONB-BO-2612-01',
      employeeName: 'Aarav Sharma',
      employeeEmail: 'aarav.sharma.samyak@gmail.com',
      empCode: 'SMYK00941',
      branch: 'RJ - Jaipur - Vaishali Nagar',
      role: 'Branch Counselor',
      department: 'Admissions & Counselling',
      proposedCtcMonthlyRs: 22000,
      shiftLabel: '09:30 AM - 06:30 PM',
      portalAccessApproved: false,
      portalApprovedBy: '',
      portalApprovedAtIst: '',
      addedToBrandOwnedStaff: false,
      hrPayrollApproved: false,
      hrApprovedBy: '',
      hrApprovedAtIst: '',
      payrollEligible: false,
      updatedAtIst: '2026-12-14 10:15:00 IST'
    },
    {
      onbId: 'ONB-BO-2612-02',
      employeeName: 'Neha Verma',
      employeeEmail: 'neha.verma.samyak@gmail.com',
      empCode: 'SMYK00942',
      branch: 'RJ - Jaipur - Gopalpura',
      role: 'Technical Trainer',
      department: 'Academics & Training',
      proposedCtcMonthlyRs: 28000,
      shiftLabel: '09:00 AM - 06:00 PM',
      portalAccessApproved: true,
      portalApprovedBy: 'monikasain223@gmail.com',
      portalApprovedAtIst: '2026-12-13 16:40:00 IST',
      addedToBrandOwnedStaff: true,
      hrPayrollApproved: false,
      hrApprovedBy: '',
      hrApprovedAtIst: '',
      payrollEligible: false,
      updatedAtIst: '2026-12-13 16:40:00 IST'
    }
  ],
  generatedLetters: [],
  partnerComms: [
    {
      commId: 'PCOM-2612-01',
      channel: 'WhatsApp + Portal Notice',
      audienceStatus: 'Active',
      recipientCount: 118,
      subject: 'December Early-Royalty 11% Window & Zero-Demo SOP Reminder',
      message: 'All Active Samyak Franchise Partners: submit monthly reconciliation on time to retain 11% early royalty benefit.',
      sentBy: 'priyankajoshi.samyak@gmail.com',
      sentAtIst: '2026-12-13 12:10:00 IST'
    }
  ]
};

async function ensureHardenedV12128Tables(pool) {
  if (MEM_HARDENED_V12128.tablesReady || !pool || typeof pool.query !== 'function') return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_v12128_brand_onboarding_gates (
        onb_id VARCHAR(64) PRIMARY KEY,
        employee_name VARCHAR(160) NOT NULL,
        employee_email VARCHAR(180) NOT NULL,
        emp_code VARCHAR(48) DEFAULT '',
        branch VARCHAR(160) NOT NULL,
        role VARCHAR(120) DEFAULT '',
        department VARCHAR(120) DEFAULT '',
        proposed_ctc_monthly_rs NUMERIC(12,2) DEFAULT 0,
        shift_label VARCHAR(80) DEFAULT '09:30 AM - 06:30 PM',
        portal_access_approved BOOLEAN NOT NULL DEFAULT FALSE,
        portal_approved_by VARCHAR(160) DEFAULT '',
        portal_approved_at TIMESTAMPTZ,
        added_to_brand_owned_staff BOOLEAN NOT NULL DEFAULT FALSE,
        hr_payroll_approved BOOLEAN NOT NULL DEFAULT FALSE,
        hr_approved_by VARCHAR(160) DEFAULT '',
        hr_approved_at TIMESTAMPTZ,
        payroll_eligible BOOLEAN GENERATED ALWAYS AS (portal_access_approved AND hr_payroll_approved) STORED,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS hr_letter_templates_v12128 (
        template_key VARCHAR(48) PRIMARY KEY,
        version VARCHAR(48) NOT NULL,
        title VARCHAR(200) NOT NULL,
        locked_for_hr BOOLEAN NOT NULL DEFAULT TRUE,
        meta_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_by VARCHAR(160) DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS hr_generated_letters (
        letter_id VARCHAR(64) PRIMARY KEY,
        letter_type VARCHAR(32) NOT NULL,
        candidate_name VARCHAR(180) NOT NULL,
        employee_id VARCHAR(48) DEFAULT '',
        designation VARCHAR(140) NOT NULL,
        department VARCHAR(140) DEFAULT '',
        branch VARCHAR(160) NOT NULL,
        reporting_manager VARCHAR(140) DEFAULT '',
        letter_date VARCHAR(24) NOT NULL,
        joining_date VARCHAR(24) NOT NULL,
        offer_expiry_date VARCHAR(24) DEFAULT '',
        annual_ctc_rs NUMERIC(12,2) NOT NULL DEFAULT 0,
        pf_esic_enabled BOOLEAN NOT NULL DEFAULT TRUE,
        probation_months INT NOT NULL DEFAULT 3,
        notice_period_days INT NOT NULL DEFAULT 45,
        signatory VARCHAR(160) DEFAULT '',
        email_recipient VARCHAR(180) DEFAULT '',
        email_sent BOOLEAN NOT NULL DEFAULT FALSE,
        variables_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        annexure_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        generated_by VARCHAR(160) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_v12128_partner_communications (
        comm_id VARCHAR(64) PRIMARY KEY,
        channel VARCHAR(64) NOT NULL,
        audience_status VARCHAR(32) NOT NULL DEFAULT 'Active',
        recipient_count INT NOT NULL DEFAULT 0,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        sent_by VARCHAR(160) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    for (const row of MEM_HARDENED_V12128.brandOnboardingGates) {
      await pool.query(
        `INSERT INTO samyak_v12128_brand_onboarding_gates
           (onb_id, employee_name, employee_email, emp_code, branch, role, department, proposed_ctc_monthly_rs, shift_label,
            portal_access_approved, portal_approved_by, added_to_brand_owned_staff, hr_payroll_approved, hr_approved_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) ON CONFLICT (onb_id) DO NOTHING`,
        [row.onbId, row.employeeName, row.employeeEmail, row.empCode, row.branch, row.role, row.department, row.proposedCtcMonthlyRs, row.shiftLabel,
          row.portalAccessApproved, row.portalApprovedBy, row.addedToBrandOwnedStaff, row.hrPayrollApproved, row.hrApprovedBy]
      ).catch(() => {});
    }
    for (const t of Object.values(MASTER_TEMPLATES_V12128)) {
      await pool.query(
        `INSERT INTO hr_letter_templates_v12128 (template_key, version, title, locked_for_hr, updated_by)
         VALUES ($1,$2,$3,TRUE,$4) ON CONFLICT (template_key) DO NOTHING`,
        [t.templateKey, t.version, t.title, t.updatedBy]
      ).catch(() => {});
    }
    MEM_HARDENED_V12128.tablesReady = true;
  } catch (_e) {}
}

function mountV12128HardenedRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const samyakV700 = deps.samyakV700 || null;
  const speedCache = deps.samyakV12112Speed || null;

  function resolveViewer(req, bodyOverride) {
    const q = (req && req.query) || {};
    const b = bodyOverride || (req && req.body) || {};
    const h = (req && req.headers) || {};
    const email = cleanLow(q.email || b.email || h['x-samyak-user'] || h['x-samyak-user-email'] || '');
    const realEmail = cleanLow(q.realEmail || b.realEmail || h['x-samyak-real-user'] || email);
    const viewAsRole = cleanStr(q.viewAsRole || q.viewAs || b.viewAsRole || b.viewAs || '');
    let v = null;
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function' && email) {
      try { v = samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail); } catch (_e) {}
    }
    const base = Object.assign({ email, realEmail, viewAsRole, role: viewAsRole || '' }, v || {});
    const isViewAs = Boolean((viewAsRole && !/^(cmd|owner|superadmin)$/i.test(viewAsRole)) || (email && realEmail && email !== realEmail));
    base.email = email || cleanLow(base.email);
    base.realEmail = realEmail || base.email;
    base.isViewAs = isViewAs;
    base.isStrictCmd = Boolean(!isViewAs && CMD_EMAILS.has(base.realEmail) && (!base.email || CMD_EMAILS.has(base.email)));
    base.isMonika = Boolean(MONIKA_EMAILS.has(base.email));
    base.isRakeshHr = Boolean(RAKESH_HR_EMAILS.has(base.email) || cleanStr(base.empCode).toUpperCase() === 'SMYK00288');
    base.isAdmin = Boolean(base.isStrictCmd || ADMIN_EMAILS.has(base.email) || base.isMonika || base.isSubAdmin);
    base.isPartnerVerticalAllowed = Boolean(base.isStrictCmd || base.isAdmin || PARTNER_VERTICAL_EMAILS.has(base.email) || base.isPartner);
    base.isDryRun = Boolean(b.sanityDryRun === true || q.sanityDryRun === '1' || q.sanityDryRun === 'true');
    return base;
  }

  async function bumpCache(pool, reason, email, isDryRun) {
    if (isDryRun) return;
    if (speedCache && typeof speedCache.bumpPgMutationEpochV12127 === 'function') {
      await speedCache.bumpPgMutationEpochV12127(pool, reason, email).catch(() => {});
    }
  }

  // ==========================================================================
  // 1. TWO-GATE BRAND-OWNED ONBOARDING APPROVAL (MONIKA PORTAL + RAKESH HR)
  // ==========================================================================
  app.get('/api/v12128/onboarding/brand-owned/two-gate', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!viewer.isStrictCmd && !viewer.isAdmin && !viewer.isRakeshHr) {
      return res.status(403).json({ ok: false, error: 'Brand-Owned Two-Gate Onboarding is restricted to Monika Sain, Rakesh (HR), Admins & CMD.' });
    }
    const pool = getPool();
    await ensureHardenedV12128Tables(pool);
    let rows = MEM_HARDENED_V12128.brandOnboardingGates;
    if (pool && typeof pool.query === 'function') {
      const q = await pool.query(`SELECT * FROM samyak_v12128_brand_onboarding_gates ORDER BY updated_at DESC LIMIT 200`).catch(() => ({ rows: [] }));
      if (q.rows && q.rows.length) {
        rows = q.rows.map(r => ({
          onbId: r.onb_id,
          employeeName: r.employee_name,
          employeeEmail: r.employee_email,
          empCode: r.emp_code || '',
          branch: r.branch,
          role: r.role || '',
          department: r.department || '',
          proposedCtcMonthlyRs: Number(r.proposed_ctc_monthly_rs || 0),
          shiftLabel: r.shift_label || '09:30 AM - 06:30 PM',
          portalAccessApproved: Boolean(r.portal_access_approved),
          portalApprovedBy: r.portal_approved_by || '',
          addedToBrandOwnedStaff: Boolean(r.added_to_brand_owned_staff),
          hrPayrollApproved: Boolean(r.hr_payroll_approved),
          hrApprovedBy: r.hr_approved_by || '',
          payrollEligible: Boolean(r.portal_access_approved && r.hr_payroll_approved),
          badges: {
            portalBadge: r.portal_access_approved ? 'Portal: ✅' : 'Portal: ⏳',
            hrSalaryBadge: r.hr_payroll_approved ? 'HR/Salary: ✅' : 'HR/Salary: ⏳',
            payrollGate: (r.portal_access_approved && r.hr_payroll_approved) ? 'PAYROLL_UNLOCKED' : 'PAYROLL_LOCKED_PENDING_BOTH_GATES'
          }
        }));
      }
    } else {
      rows = rows.map(r => Object.assign({}, r, {
        payrollEligible: Boolean(r.portalAccessApproved && r.hrPayrollApproved),
        badges: {
          portalBadge: r.portalAccessApproved ? 'Portal: ✅' : 'Portal: ⏳',
          hrSalaryBadge: r.hrPayrollApproved ? 'HR/Salary: ✅' : 'HR/Salary: ⏳',
          payrollGate: (r.portalAccessApproved && r.hrPayrollApproved) ? 'PAYROLL_UNLOCKED' : 'PAYROLL_LOCKED_PENDING_BOTH_GATES'
        }
      }));
    }
    return res.json({
      ok: true,
      hardPayrollLockActive: true,
      gate1Rule: 'Portal-Only Access: Monika Sain + CMD (activates login & Brand-Owned Staff; does NOT unlock Payroll)',
      gate2Rule: 'HR & Payroll Approval: Rakesh Kumar (SMYK00288) + CMD (Monika/Admins 403 blocked)',
      viewerPermissions: {
        canApprovePortalGate1: Boolean(viewer.isStrictCmd || viewer.isMonika || (ADMIN_EMAILS.has(viewer.email) && process.env.SAMYAK_V12157_SUBADMIN_FINAL !== '0')),
        canApproveHrPayrollGate2: Boolean(viewer.isStrictCmd || viewer.isRakeshHr)
      },
      items: rows
    });
  });

  // GATE 1: Portal-Only Access Approval (Monika Sain + CMD)
  app.post('/api/v12128/onboarding/brand-owned/approve-portal', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.isStrictCmd && !viewer.isMonika && !(ADMIN_EMAILS.has(viewer.email) && process.env.SAMYAK_V12157_SUBADMIN_FINAL !== '0')) { // v12.1.57 Sub-Admin parity (Meghna = Monika)
      return res.status(403).json({
        ok: false,
        code: 'BRAND_ONB_GATE1_MONIKA_CMD_ONLY',
        error: 'Gate 1 (Brand-Owned Portal-Only Access) can ONLY be approved by Monika Sain (monikasain223@gmail.com) or CMD.'
      });
    }
    const onbId = cleanStr(b.onbId || 'ONB-BO-2612-01');
    const pool = getPool();
    await ensureHardenedV12128Tables(pool);
    const hit = MEM_HARDENED_V12128.brandOnboardingGates.find(x => x.onbId === onbId) || MEM_HARDENED_V12128.brandOnboardingGates[0];
    let hrApproved = Boolean(hit && hit.hrPayrollApproved);

    if (!viewer.isDryRun) {
      if (hit) {
        hit.portalAccessApproved = true;
        hit.portalApprovedBy = viewer.email;
        hit.portalApprovedAtIst = nowIstStr();
        hit.addedToBrandOwnedStaff = true;
        hit.payrollEligible = Boolean(hit.portalAccessApproved && hit.hrPayrollApproved);
      }
      if (pool && typeof pool.query === 'function') {
        const q = await pool.query(
          `UPDATE samyak_v12128_brand_onboarding_gates
              SET portal_access_approved = TRUE,
                  portal_approved_by = $2,
                  portal_approved_at = NOW(),
                  added_to_brand_owned_staff = TRUE,
                  updated_at = NOW()
            WHERE onb_id = $1
            RETURNING hr_payroll_approved`,
          [onbId, viewer.email]
        ).catch(() => ({ rows: [] }));
        if (q.rows && q.rows[0]) hrApproved = Boolean(q.rows[0].hr_payroll_approved);
      }
      await bumpCache(pool, 'POST /api/v12128/onboarding/brand-owned/approve-portal', viewer.email, false);
    }

    return res.json({
      ok: true,
      sanityDryRun: viewer.isDryRun,
      onbId,
      portal_access_approved: true,
      added_to_brand_owned_staff: true,
      hr_payroll_approved: hrApproved,
      payroll_eligible: Boolean(true && hrApproved),
      payrollLockStatus: hrApproved ? 'UNLOCKED_BOTH_GATES_APPROVED' : 'LOCKED_AWAITING_RAKESH_HR_GATE2',
      approvedBy: viewer.email
    });
  });

  // GATE 2: HR & Payroll Approval (Rakesh SMYK00288 + CMD — Monika/Admins STRICTLY 403!)
  app.post('/api/v12128/onboarding/brand-owned/approve-hr-payroll', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.isStrictCmd && !viewer.isRakeshHr) {
      return res.status(403).json({
        ok: false,
        code: 'BRAND_ONB_GATE2_RAKESH_CMD_ONLY',
        error: 'Gate 2 (Brand-Owned HR, Salary, Shift & Payroll Approval) is strictly restricted to Rakesh Kumar (SMYK00288) or CMD. Admins/Monika are 403 blocked.'
      });
    }
    const onbId = cleanStr(b.onbId || 'ONB-BO-2612-01');
    const pool = getPool();
    await ensureHardenedV12128Tables(pool);
    const hit = MEM_HARDENED_V12128.brandOnboardingGates.find(x => x.onbId === onbId) || MEM_HARDENED_V12128.brandOnboardingGates[0];
    let portalApproved = Boolean(hit && hit.portalAccessApproved);

    if (!viewer.isDryRun) {
      if (hit) {
        hit.hrPayrollApproved = true;
        hit.hrApprovedBy = viewer.email;
        hit.hrApprovedAtIst = nowIstStr();
        if (b.proposedCtcMonthlyRs != null) hit.proposedCtcMonthlyRs = Number(b.proposedCtcMonthlyRs);
        if (b.shiftLabel) hit.shiftLabel = cleanStr(b.shiftLabel);
        hit.payrollEligible = Boolean(hit.portalAccessApproved && hit.hrPayrollApproved);
      }
      if (pool && typeof pool.query === 'function') {
        const q = await pool.query(
          `UPDATE samyak_v12128_brand_onboarding_gates
              SET hr_payroll_approved = TRUE,
                  hr_approved_by = $2,
                  hr_approved_at = NOW(),
                  updated_at = NOW()
            WHERE onb_id = $1
            RETURNING portal_access_approved`,
          [onbId, viewer.email]
        ).catch(() => ({ rows: [] }));
        if (q.rows && q.rows[0]) portalApproved = Boolean(q.rows[0].portal_access_approved);
      }
      await bumpCache(pool, 'POST /api/v12128/onboarding/brand-owned/approve-hr-payroll', viewer.email, false);
    }

    return res.json({
      ok: true,
      sanityDryRun: viewer.isDryRun,
      onbId,
      portal_access_approved: portalApproved,
      hr_payroll_approved: true,
      payroll_eligible: Boolean(portalApproved && true),
      payrollLockStatus: portalApproved ? 'UNLOCKED_BOTH_GATES_APPROVED' : 'LOCKED_AWAITING_MONIKA_PORTAL_GATE1',
      approvedBy: viewer.email
    });
  });

  // Payroll Finalization Hard Lock Verification Endpoint
  app.get('/api/v12128/onboarding/brand-owned/payroll-eligibility/:onbId', async (req, res) => {
    const onbId = cleanStr(req.params.onbId);
    const pool = getPool();
    await ensureHardenedV12128Tables(pool);
    let rec = MEM_HARDENED_V12128.brandOnboardingGates.find(x => x.onbId === onbId);
    if (pool && typeof pool.query === 'function') {
      const q = await pool.query(`SELECT * FROM samyak_v12128_brand_onboarding_gates WHERE onb_id = $1 LIMIT 1`, [onbId]).catch(() => ({ rows: [] }));
      if (q.rows && q.rows[0]) {
        const r = q.rows[0];
        rec = {
          onbId: r.onb_id,
          portalAccessApproved: Boolean(r.portal_access_approved),
          hrPayrollApproved: Boolean(r.hr_payroll_approved),
          payrollEligible: Boolean(r.portal_access_approved && r.hr_payroll_approved)
        };
      }
    }
    if (!rec) return res.status(404).json({ ok: false, error: 'Onboarding record not found.' });
    const eligible = Boolean(rec.portalAccessApproved && rec.hrPayrollApproved);
    return res.json({
      ok: true,
      onbId,
      portal_access_approved: Boolean(rec.portalAccessApproved),
      hr_payroll_approved: Boolean(rec.hrPayrollApproved),
      payroll_eligible: eligible,
      salary2026Lock: eligible ? 'ELIGIBLE' : 'BLOCKED_REQUIRES_BOTH_PORTAL_AND_HR_GATES'
    });
  });

  // ==========================================================================
  // 2. PARTNER COMMUNICATION COMPOSER (MANDATORY STATUS AUDIENCE SELECTOR)
  // ==========================================================================
  app.get('/api/v12128/partners/communications', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!viewer.isPartnerVerticalAllowed) return res.status(403).json({ ok: false, error: 'Partner vertical access required.' });
    const pool = getPool();
    await ensureHardenedV12128Tables(pool);
    let items = MEM_HARDENED_V12128.partnerComms;
    if (pool && typeof pool.query === 'function') {
      const q = await pool.query(`SELECT * FROM samyak_v12128_partner_communications ORDER BY created_at DESC LIMIT 50`).catch(() => ({ rows: [] }));
      if (q.rows && q.rows.length) {
        items = q.rows.map(r => ({
          commId: r.comm_id, channel: r.channel, audienceStatus: r.audience_status,
          recipientCount: Number(r.recipient_count || 0), subject: r.subject, message: r.message,
          sentBy: r.sent_by, sentAtIst: new Date(new Date(r.created_at).getTime() + 19800000).toISOString().replace('T', ' ').slice(0, 19) + ' IST'
        }));
      }
    }
    return res.json({
      ok: true,
      defaultAudienceStatus: 'Active',
      allowedAudienceStatuses: ['Active', 'Hold', 'Closed', 'Deal Done', 'All'],
      items
    });
  });

  app.post('/api/v12128/partners/communications', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!viewer.isPartnerVerticalAllowed) return res.status(403).json({ ok: false, error: 'Partner vertical access required.' });
    const allowedAudiences = new Set(['Active', 'Hold', 'Closed', 'Deal Done', 'All']);
    const audienceStatus = allowedAudiences.has(cleanStr(b.audienceStatus)) ? cleanStr(b.audienceStatus) : 'Active';
    const channel = cleanStr(b.channel || 'WhatsApp + Portal Notice');
    const subject = cleanStr(b.subject || `Partner Notice (${audienceStatus})`);
    const message = cleanStr(b.message || '');
    if (!message) return res.status(400).json({ ok: false, error: 'Message body is required.' });
    const recipientCount = Math.max(0, Number(b.recipientCount || 0));
    const comm = {
      commId: 'PCOM-' + todayYmdIst().slice(2, 7).replace('-', '') + '-' + String(Date.now()).slice(-4),
      channel, audienceStatus, recipientCount, subject, message,
      sentBy: viewer.email, sentAtIst: nowIstStr()
    };
    const pool = getPool();
    await ensureHardenedV12128Tables(pool);
    if (!viewer.isDryRun) {
      MEM_HARDENED_V12128.partnerComms.unshift(comm);
      if (pool && typeof pool.query === 'function') {
        await pool.query(
          `INSERT INTO samyak_v12128_partner_communications (comm_id, channel, audience_status, recipient_count, subject, message, sent_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [comm.commId, comm.channel, comm.audienceStatus, comm.recipientCount, comm.subject, comm.message, comm.sentBy]
        ).catch(() => {});
      }
      await bumpCache(pool, 'POST /api/v12128/partners/communications', viewer.email, false);
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, communication: comm });
  });

  // ==========================================================================
  // 3. RAKESH VARIABLE-ONLY 1-CLICK OFFER & APPOINTMENT LETTER PDF GENERATOR
  // ==========================================================================
  app.get('/api/v12128/hr-letters/bootstrap', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!viewer.isStrictCmd && !viewer.isAdmin && !viewer.isRakeshHr) {
      return res.status(403).json({ ok: false, error: '📄 HR Letters is strictly restricted to Rakesh (HR SMYK00288), Admins & CMD.' });
    }
    const pool = getPool();
    await ensureHardenedV12128Tables(pool);

    let issuedLetters = MEM_HARDENED_V12128.generatedLetters;
    let staffPrefill = [];
    if (pool && typeof pool.query === 'function') {
      const [lQ, sQ] = await Promise.all([
        pool.query(`SELECT letter_id, letter_type, candidate_name, employee_id, designation, department, branch, reporting_manager, letter_date, joining_date, offer_expiry_date, annual_ctc_rs, pf_esic_enabled, probation_months, notice_period_days, signatory, email_recipient, email_sent, generated_by, created_at FROM hr_generated_letters ORDER BY created_at DESC LIMIT 100`).catch(() => ({ rows: [] })),
        pool.query(`SELECT staff_name, email, role, allowed_branches FROM samyak_staff_users_v734 WHERE COALESCE(active, TRUE) = TRUE ORDER BY staff_name ASC LIMIT 250`).catch(() => ({ rows: [] }))
      ]);
      if (lQ.rows && lQ.rows.length) {
        issuedLetters = lQ.rows.map(r => ({
          letterId: r.letter_id,
          letterType: r.letter_type,
          candidateName: r.candidate_name,
          employeeId: r.employee_id || '',
          designation: r.designation,
          department: r.department || '',
          branch: r.branch,
          reportingManager: r.reporting_manager || '',
          letterDate: r.letter_date,
          joiningDate: r.joining_date,
          offerExpiryDate: r.offer_expiry_date || '',
          annualCtcRs: Number(r.annual_ctc_rs || 0),
          pfEsicEnabled: Boolean(r.pf_esic_enabled),
          probationMonths: Number(r.probation_months || 3),
          noticePeriodDays: Number(r.notice_period_days || 45),
          signatory: r.signatory || '',
          emailRecipient: r.email_recipient || '',
          emailSent: Boolean(r.email_sent),
          generatedBy: r.generated_by,
          pdfUrl: `/api/v12128/hr-letters/${encodeURIComponent(r.letter_id)}/pdf`,
          createdAtIst: new Date(new Date(r.created_at).getTime() + 19800000).toISOString().replace('T', ' ').slice(0, 19) + ' IST'
        }));
      }
      if (sQ.rows && sQ.rows.length) {
        staffPrefill = sQ.rows.map(s => ({
          name: cleanStr(s.staff_name),
          email: cleanLow(s.email),
          role: cleanStr(s.role),
          branch: Array.isArray(s.allowed_branches) ? cleanStr(s.allowed_branches[0] || '') : cleanStr(s.allowed_branches)
        }));
      }
    }

    return res.json({
      ok: true,
      company: { name: COMPANY_NAME, address: COMPANY_ADDRESS },
      templatesLockedForHr: true,
      canEditMasterTemplates: Boolean(viewer.isStrictCmd || viewer.isAdmin),
      templates: Object.values(MASTER_TEMPLATES_V12128),
      defaults: { probationMonths: 3, probationChoices: [1, 3, 6], noticePeriodDays: 45, noticeChoices: [30, 45, 60], signatory: 'Authorized Signatory — HR & Management' },
      staffPrefill,
      issuedLetters
    });
  });

  // Master Template Edit — STRICTLY CMD & Admins ONLY (Rakesh strictly 403!)
  app.post('/api/v12128/hr-letters/templates', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.isStrictCmd && !viewer.isAdmin) {
      return res.status(403).json({
        ok: false,
        code: 'HR_LETTER_MASTER_TEMPLATE_LOCKED_CMD_ADMIN_ONLY',
        error: 'Legal master templates are strictly locked to CMD & Admins. HR (Rakesh) enters variables only and cannot alter legal clauses.'
      });
    }
    const key = cleanStr(b.templateKey || 'OFFER_LETTER').toUpperCase();
    if (!MASTER_TEMPLATES_V12128[key]) return res.status(400).json({ ok: false, error: 'Invalid templateKey.' });
    if (!viewer.isDryRun) {
      MASTER_TEMPLATES_V12128[key].updatedBy = viewer.email;
      MASTER_TEMPLATES_V12128[key].updatedAtIst = nowIstStr();
      const pool = getPool();
      await ensureHardenedV12128Tables(pool);
      if (pool && typeof pool.query === 'function') {
        await pool.query(
          `UPDATE hr_letter_templates_v12128 SET updated_by = $2, updated_at = NOW() WHERE template_key = $1`,
          [key, viewer.email]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, template: MASTER_TEMPLATES_V12128[key] });
  });

  // Generate Variable-Only Offer / Appointment Letter + Log to PG `hr_generated_letters`
  app.post('/api/v12128/hr-letters/generate', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!viewer.isStrictCmd && !viewer.isAdmin && !viewer.isRakeshHr) {
      return res.status(403).json({ ok: false, error: '📄 HR Letters generation is restricted to Rakesh (SMYK00288), Admins & CMD.' });
    }
    // Block HR from injecting custom legal clauses
    if (!viewer.isStrictCmd && !viewer.isAdmin && (b.customClauses || b.customBody || b.overrideTemplate)) {
      return res.status(403).json({
        ok: false,
        code: 'HR_LETTER_VARIABLE_ONLY_ENFORCED',
        error: 'HR can enter candidate/salary variables only — legal template clauses are locked to CMD/Admin.'
      });
    }

    const letterType = String(b.letterType || 'OFFER_LETTER').toUpperCase() === 'APPOINTMENT_LETTER' ? 'APPOINTMENT_LETTER' : 'OFFER_LETTER';
    const candidateName = cleanStr(b.candidateName);
    const designation = cleanStr(b.designation);
    const branch = cleanStr(b.branch);
    const annualCtcRs = Math.max(0, Math.round(Number(b.annualCtcRs || 0)));
    if (!candidateName || !designation || !branch || annualCtcRs <= 0) {
      return res.status(400).json({ ok: false, error: 'candidateName, designation, branch, and positive annualCtcRs are required.' });
    }

    const probationMonths = [1, 3, 6].includes(Number(b.probationMonths)) ? Number(b.probationMonths) : 3;
    const noticePeriodDays = [30, 45, 60].includes(Number(b.noticePeriodDays)) ? Number(b.noticePeriodDays) : 45;
    const pfEsicEnabled = b.pfEsicEnabled !== false && b.pfEsicEnabled !== 'false';
    const letterDate = cleanStr(b.letterDate || todayYmdIst());
    const joiningDate = cleanStr(b.joiningDate || todayYmdIst());
    const offerExpiryDate = cleanStr(b.offerExpiryDate || new Date(Date.now() + 7 * 86400000 + 19800000).toISOString().slice(0, 10));
    const letterId = (letterType === 'OFFER_LETTER' ? 'SMYK-OFR-' : 'SMYK-APT-') + todayYmdIst().replace(/-/g, '') + '-' + String(Date.now()).slice(-4);
    const annexureA = computeAnnexureACtcV12128(annualCtcRs, pfEsicEnabled);

    const rec = {
      letterId,
      letterType,
      candidateName,
      employeeId: cleanStr(b.employeeId || ''),
      designation,
      department: cleanStr(b.department || 'Operations'),
      branch,
      reportingManager: cleanStr(b.reportingManager || 'Branch / Department Head'),
      letterDate,
      joiningDate,
      offerExpiryDate,
      annualCtcRs,
      pfEsicEnabled,
      probationMonths,
      noticePeriodDays,
      signatory: cleanStr(b.signatory || 'Authorized Signatory — HR & Management'),
      emailRecipient: cleanLow(b.emailRecipient || ''),
      emailSent: Boolean(b.sendEmail && b.emailRecipient),
      annexureA,
      generatedBy: viewer.email,
      createdAtIst: nowIstStr()
    };

    const pdfBuf = await generateHrLetterPdfBufferV12128(rec);
    const pool = getPool();
    await ensureHardenedV12128Tables(pool);

    if (!viewer.isDryRun) {
      MEM_HARDENED_V12128.generatedLetters.unshift(Object.assign({}, rec, { pdfBuffer: pdfBuf }));
      if (MEM_HARDENED_V12128.generatedLetters.length > 60) MEM_HARDENED_V12128.generatedLetters.length = 60;
      if (pool && typeof pool.query === 'function') {
        await pool.query(
          `INSERT INTO hr_generated_letters
             (letter_id, letter_type, candidate_name, employee_id, designation, department, branch, reporting_manager,
              letter_date, joining_date, offer_expiry_date, annual_ctc_rs, pf_esic_enabled, probation_months, notice_period_days,
              signatory, email_recipient, email_sent, variables_json, annexure_json, generated_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19::jsonb,$20::jsonb,$21)`,
          [rec.letterId, rec.letterType, rec.candidateName, rec.employeeId, rec.designation, rec.department, rec.branch,
            rec.reportingManager, rec.letterDate, rec.joiningDate, rec.offerExpiryDate, rec.annualCtcRs, rec.pfEsicEnabled,
            rec.probationMonths, rec.noticePeriodDays, rec.signatory, rec.emailRecipient, rec.emailSent,
            JSON.stringify(rec), JSON.stringify(annexureA), viewer.email]
        ).catch(() => {});
        await pool.query(
          `INSERT INTO samyak_v12128_sheet_outbox (module_key, target_sheet, operation, payload_json, status, actor_email)
           VALUES ('HR_LETTERS','HR_Generated_Letters','INSERT',$1::jsonb,'QUEUED',$2)`,
          [JSON.stringify({ letterId: rec.letterId, letterType, candidateName, branch, annualCtcRs }), viewer.email]
        ).catch(() => {});
      }
      await bumpCache(pool, 'POST /api/v12128/hr-letters/generate', viewer.email, false);
    }

    return res.json({
      ok: true,
      sanityDryRun: viewer.isDryRun,
      letter: Object.assign({}, rec, {
        pdfBytesLength: pdfBuf.length,
        pdfHeader: pdfBuf.slice(0, 8).toString('utf8'),
        pdfUrl: `/api/v12128/hr-letters/${encodeURIComponent(rec.letterId)}/pdf`,
        pdfBase64Preview: viewer.isDryRun ? pdfBuf.toString('base64').slice(0, 64) : undefined
      })
    });
  });

  // Stream real binary PDF for any logged letter (regenerates deterministically from PG row across instances!)
  app.get('/api/v12128/hr-letters/:letterId/pdf', async (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!viewer.isStrictCmd && !viewer.isAdmin && !viewer.isRakeshHr) {
      return res.status(403).json({ ok: false, error: 'Restricted to Rakesh (HR), Admins & CMD.' });
    }
    const letterId = cleanStr(req.params.letterId);
    const memHit = MEM_HARDENED_V12128.generatedLetters.find(x => x.letterId === letterId);
    let rec = memHit || null;
    if (!rec) {
      const pool = getPool();
      if (pool && typeof pool.query === 'function') {
        const q = await pool.query(`SELECT * FROM hr_generated_letters WHERE letter_id = $1 LIMIT 1`, [letterId]).catch(() => ({ rows: [] }));
        if (q.rows && q.rows[0]) {
          const r = q.rows[0];
          rec = {
            letterId: r.letter_id, letterType: r.letter_type, candidateName: r.candidate_name, employeeId: r.employee_id,
            designation: r.designation, department: r.department, branch: r.branch, reportingManager: r.reporting_manager,
            letterDate: r.letter_date, joiningDate: r.joining_date, offerExpiryDate: r.offer_expiry_date,
            annualCtcRs: Number(r.annual_ctc_rs || 0), pfEsicEnabled: Boolean(r.pf_esic_enabled),
            probationMonths: Number(r.probation_months || 3), noticePeriodDays: Number(r.notice_period_days || 45),
            signatory: r.signatory, annexureA: r.annexure_json || computeAnnexureACtcV12128(r.annual_ctc_rs, r.pf_esic_enabled)
          };
        }
      }
    }
    if (!rec) return res.status(404).json({ ok: false, error: `Letter ${letterId} not found.` });
    const buf = (memHit && memHit.pdfBuffer) ? memHit.pdfBuffer : await generateHrLetterPdfBufferV12128(rec);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${letterId}.pdf"`);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(buf);
  });
}

module.exports = {
  COMPANY_NAME,
  COMPANY_ADDRESS,
  computeAnnexureACtcV12128,
  generateHrLetterPdfBufferV12128,
  mountV12128HardenedRoutes
};
