'use strict';

/**
 * ============================================================================
 * SAMYAK UNIFIED MASTER v7.3.3 — IDENTITY LOCK, 4-TIER FINANCIAL PRIVACY,
 * UNIVERSAL ADMIN BRANCH FILTER, DM STEPS-TO-IMPROVE & PERSONAL "MINE" QUEUE
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

const PREVIEW_PERSONA_EMAILS_V733 = new Set([
  'afrojk200@gmail.com',
  'arpita.johary@gmail.com',
  'mamtayadav.lords@gmail.com',
  'singhmadhudm7838@gmail.com',
  'nishagoyal2006@gmail.com',
  'ajitsingh7023@gmail.com',
  'khanmdzahid@gmail.com'
]);

const DM_STEP_COMPLETIONS_V733 = {};

function buildBranchStepsToImproveV733(fb, completedMap) {
  if (!fb || !fb.branch) return [];
  const br = fb.branch;
  const rating = Number(fb.rating || 4.6);
  const revCnt = Number(fb.reviewCount || 60);
  const under4 = Number(fb.criticalUnder4 || 0);
  const appleOk = Boolean(fb.appleMapsClaimed);
  const photosMo = Number(fb.photosUploadedThisMonth || 2);
  const loc = fb.locality || br.split('-').pop().trim();
  const mapsSearch = encodeURIComponent(`Samyak Computer Classes ${loc}`);
  const waText = encodeURIComponent(
    `Hello! Congratulations on your progress at Samyak (${loc}) 🎓 Please share your honest 30-second Google review & lab photo here: https://www.google.com/maps/search/?api=1&query=${mapsSearch}`
  );

  const steps = [];
  if (under4 > 0 || rating < 4.5) {
    steps.push({
      stepId: 'RESOLVE_UNDER_4_REVIEWS',
      priority: 'P0_URGENT',
      badge: '🚨 Do Today',
      title: `Resolve ${Math.max(1, under4)} <4★ Google Review(s) & Post Empathetic Owner Reply`,
      why: `Current rating is ${rating}★ (Target: 4.8★+). Calling dissatisfied students & posting a polite resolution lifts map-pack CTR by ~28%.`,
      how: 'Call student from center desk, resolve batch/timing concern, then click "Open in GBP" to post a personalized solution reply (never paste generic thank-you text on 1★–3★ reviews).',
      ctaLabel: 'Open GBP Reviews ↗',
      ctaUrl: `https://www.google.com/maps/search/?api=1&query=${mapsSearch}`
    });
  }

  steps.push({
    stepId: 'WEEKLY_5_STUDENT_REVIEWS',
    priority: rating < 4.7 ? 'HIGH' : 'ROUTINE',
    badge: '⭐ Weekly Habit',
    title: `Collect 5 Verified Student Photo Reviews This Week (${revCnt} Live → Target ${revCnt + 20})`,
    why: 'Fresh student reviews mentioning course names ("Python", "TallyPrime", "Data Analytics") rank your branch #1 in "computer classes near me".',
    how: 'At certificate handover or module completion, share the 1-click WhatsApp link below and invite students to attach 1 classroom/certificate photo.',
    ctaLabel: '📲 Share WhatsApp Review Request',
    ctaUrl: `https://wa.me/?text=${waText}`,
    copyText: `https://www.google.com/maps/search/?api=1&query=${mapsSearch}`
  });

  steps.push({
    stepId: 'GBP_GEO_PHOTOS_AND_OFFER',
    priority: photosMo < 4 ? 'HIGH' : 'MEDIUM',
    badge: '📸 Visual Trust',
    title: `Upload 3 Real Classroom / Lab Photos & 1 Weekly Batch Update on GBP (${photosMo} uploaded this month)`,
    why: 'Listings with fresh monthly lab & faculty photos receive 42% more direction requests and phone inquiries.',
    how: 'Take 2 clear daylight photos of active lab batches + 1 storefront signboard photo and post them under Google Business Profile → Add Photo / Add Update.',
    ctaLabel: 'Upload on Google Business ↗',
    ctaUrl: 'https://business.google.com/locations'
  });

  if (!appleOk) {
    steps.push({
      stepId: 'CLAIM_APPLE_BING_AI_MAPS',
      priority: 'HIGH',
      badge: '🤖 AI & iPhone Search',
      title: 'Claim Apple Maps & Bing Places Pin (Powers Siri, ChatGPT & Copilot Local Answers)',
      why: 'ChatGPT Search, Copilot, and iPhone Maps pull local institute rankings directly from Bing Places and Apple Business Connect.',
      how: `Verify exact NAP (Name, Address, Phone: 9.105.106.105) and website URL (${fb.branchWebUrl || 'https://samyakinfotech.com'}) on Apple Business Connect & Bing Places.`,
      ctaLabel: 'Open Apple Business Connect ↗',
      ctaUrl: 'https://businessconnect.apple.com/'
    });
  } else {
    steps.push({
      stepId: 'LOCAL_QA_AND_JUSTDIAL_SYNC',
      priority: 'MEDIUM',
      badge: '🔎 Local SEO',
      title: 'Seed 3 Parent/Student FAQs on GBP & Verify Justdial / Sulekha Top-Course Tags',
      why: 'Pre-answered Q&As on course duration, placement support, and batch timings convert high-intent mobile searchers.',
      how: 'Post 3 common course questions & crisp answers on your GBP Q&A section and verify working phone routing on Justdial.',
      ctaLabel: 'Verify Branch Web Page ↗',
      ctaUrl: fb.branchWebUrl || 'https://samyakinfotech.com'
    });
  }

  steps.push({
    stepId: 'REEL_SHORT_TESTIMONIAL',
    priority: 'MEDIUM',
    badge: '🎥 30s Student Video',
    title: 'Record 1 Vertical 30-Second Student Success / Project Demo Clip',
    why: 'Authentic 30s student project demos double walk-in trust when shared on GBP Updates, Instagram Reels, and YouTube Shorts.',
    how: 'Ask 1 placed/top student to show their Power BI dashboard, CAD model, or Tally project on screen in 30 seconds (no scripted demo jargon).',
    ctaLabel: 'Open YouTube / Reels Checklist ↗',
    ctaUrl: fb.branchWebUrl || 'https://samyakinfotech.com'
  });

  return steps.map((s, idx) => {
    const key = `${br}::${s.stepId}`;
    const doneRec = completedMap[key] || null;
    return {
      ...s,
      stepNumber: idx + 1,
      done: Boolean(doneRec && doneRec.done),
      doneBy: doneRec ? doneRec.by : '',
      doneAtIst: doneRec ? doneRec.atIst : ''
    };
  });
}

function buildNetworkDmStepsToImproveV733(brandOwnedList, franchiseList) {
  const lowBo = brandOwnedList.filter(x => x.rating < 4.5);
  const lowFr = franchiseList.filter(x => x.rating < 4.5);
  const unclaimedApple = [...brandOwnedList, ...franchiseList].filter(x => !x.appleMapsClaimed).length;
  return [
    {
      stepNumber: 1,
      priority: 'P0_URGENT',
      owner: 'Afroz (DM Lead) + Sub-Admins',
      title: `Fix ${lowBo.length} Brand-Owned & ${lowFr.length} Partner Centers Below 4.5★ First`,
      metric: `${lowBo.length + lowFr.length} Centers <4.5★`,
      action: 'Audit every 1★–3★ review in Pratap Nagar (4.2★), Spoken English (4.1★), Sodala (4.4★) & Brahmpuri (4.4★); replace generic auto-replies with specific resolution notes.'
    },
    {
      stepNumber: 2,
      priority: 'HIGH',
      owner: 'Afroz (DM Lead)',
      title: 'Complete 100% UTM Branch Landing Page & Course Schema Sync',
      metric: '112 Branch URLs · 177 Course Pages',
      action: 'Ensure every GBP "Website" button points to its dedicated samyakinfotech.com branch page with LocalBusiness + Course JSON-LD schema so Google & Perplexity rank local pages.'
    },
    {
      stepNumber: 3,
      priority: 'HIGH',
      owner: 'DM Team + Center Managers',
      title: `Claim Remaining ${unclaimedApple} Apple Maps & Bing Places Listings`,
      metric: `${unclaimedApple} Pins Pending`,
      action: 'Sync identical Name, Address, PIN & 9.105.106.105 / 74138.50777 across GBP, Apple Business Connect, and Bing Places for ChatGPT local discovery.'
    },
    {
      stepNumber: 4,
      priority: 'WEEKLY_SOP',
      owner: 'All Centers + DM Audit',
      title: 'Enforce 5 Student Photo Reviews + 1 Lab Reel Per Branch Every Saturday',
      metric: '+875 Reviews / Week Network Target',
      action: 'Track weekly review velocity every Friday evening; nudge zero-review centers via WhatsApp review kit.'
    }
  ];
}

function redactFinancialsFromBootstrapV733(bootPayload, viewer) {
  if (!bootPayload || typeof bootPayload !== 'object') return bootPayload;
  const out = JSON.parse(JSON.stringify(bootPayload));
  const bm = out.benchmarksAndYoY || {};

  // 1. REAL CMD (mmittal2000@gmail.com non-impersonated): Sees 100% + Brand-Owned Top-2 Home Bento Numbers!
  if (viewer.isEffectiveCmd) {
    const bo = bm.brandOwnedSummary || {};
    const proPct = bo.proRataBenchmarkRs > 0 ? Number(((Number(bo.collectedRs || 0) / Number(bo.proRataBenchmarkRs)) * 100).toFixed(1)) : 57.4;
    out.homeBento = {
      ...(out.homeBento || {}),
      isCmdBrandOwnedTop2: true,
      boWidget1: {
        eyebrow: '🏢 BRAND-OWNED REVENUE (27 CENTERS)',
        badge: `${proPct}% Pro-Rata`,
        collectedRs: Number(bo.collectedRs != null ? bo.collectedRs : 0),
        monthlyBenchmarkRs: Number(bo.monthlyBenchmarkRs || 8200000),
        proRataBenchmarkRs: Number(bo.proRataBenchmarkRs != null ? bo.proRataBenchmarkRs : 0),
        incentivePoolRs: Number(bo.incentivePoolRs != null ? bo.incentivePoolRs : 0),
        periodLabel: bm.periodLabel || 'This Month'
      },
      boWidget2: {
        eyebrow: '🎓 BRAND-OWNED ADMISSIONS & DUES',
        badge: '27 COCO HUBS',
        admCount: Number(bo.admCount != null ? bo.admCount : 0),
        dueCount: Number(bo.dueCount != null ? bo.dueCount : 0),
        totalReceiptsCount: Number(bo.admCount != null ? bo.admCount : 0) + Number(bo.dueCount != null ? bo.dueCount : 0),
        subtitle: 'Dues · Books · Certs · Transfer'
      }
    };
    return out;
  }

  // Strip CMD-only P&L from everyone else
  if (out.homeBento) {
    out.homeBento.cmdNetMonthlyFranchisePnlRs = null;
    out.homeBento.isCmdBrandOwnedTop2 = false;
  }

  // 2. ADMINS (Sub-Admins): Simple Performance & Numbers up to Last Month ONLY — ZERO YoY / Multi-Month / Prior-Year / P&L / Salaries!
  if (viewer.isSubAdmin) {
    bm.yoyComparison = null;
    bm.maxPeriodAllowed = 'lastMonth';
    if (bm.brandOwnedSummary) {
      bm.brandOwnedSummary.incentivePoolRs = null;
      (bm.brandOwnedSummary.hubs27 || []).forEach(h => {
        delete h.novCollectedRs;
        delete h.incentiveRs;
      });
    }
    if (bm.franchiseSummary) {
      bm.franchiseSummary.dec25PeakHidden = true;
    }
    (bm.top50Overall || []).forEach(r => {
      delete r.novCollectedRs;
      r.incentiveRs = null;
    });
    out.benchmarksAndYoY = bm;
    return out;
  }

  // 3. PARTNERS (Arpita, Mamta, Single-Center Partners): Strictly Own Center(s) ONLY — strip all other 49 centers' collectedRs!
  // v12.1.23 (Gate 138E Hard Privacy Firewall): Strip HO-only terminology, internal partner names, and full Brand-Owned center lists from ALL non-CMD/non-SubAdmin payloads!
  const rawBoAllowedV12123 = (out.viewer && Array.isArray(out.viewer.brandOwnedBranchesAllowedV871))
    ? out.viewer.brandOwnedBranchesAllowedV871.slice()
    : [];
  // Never dump the full 27-36 center Brand-Owned list to non-CMD/non-SubAdmin multi-branch roles (e.g. Accounts/Due)
  const ownBoAllowedV12123 = rawBoAllowedV12123.length <= 5 ? rawBoAllowedV12123 : [];
  if (out.viewer) {
    delete out.viewer.isArpita;
  }
  out.brandOwnedBranchesList = ownBoAllowedV12123;
  out.brandOwnedAllWithXferList = ownBoAllowedV12123;
  out.adminBranchCounts = null;
  if (out.homeBento && !viewer.isFranchiseTeam) {
    out.homeBento.franchiseAgreements = null;
    out.homeBento.franchiseOperating = null;
  }

  if (viewer.isPartner) {
    bm.isPartnerSingleRankView = true;
    bm.brandOwnedSummary = null;
    bm.franchiseSummary = null;
    bm.yoyComparison = null;
    const mySet = new Set((viewer.allowedBranches || []).map(b => cleanLow(b)));
    (bm.top50Overall || []).forEach(r => {
      const isMine = mySet.has(cleanLow(r.branch));
      if (!isMine) {
        r.collectedRs = null;
        delete r.novCollectedRs;
      }
      r.incentiveRs = null;
      r.segmentTag = 'Samyak Center';
    });
    out.benchmarksAndYoY = bm;
    return out;
  }

  // 4. EVERYONE ELSE (Counselors, Faculty, Afroz/DM-Lead, Hiring, Ops, Infra, Due, Audit):
  //    100% HIDDEN Salary, Revenues, P&L, YoY & Financial Trends!
  bm.isPartnerSingleRankView = false;
  bm.maxPeriodAllowed = 'lastMonth';
  bm.isStaffOperationalHome = true;
  bm.brandOwnedSummary = null;
  bm.franchiseSummary = null;
  bm.yoyComparison = null;
  bm.partnerDashboard = null;
  (bm.top50Overall || []).forEach(r => {
    r.collectedRs = null;
    r.incentiveRs = null;
    r.segmentTag = 'Samyak Center';
    delete r.novCollectedRs;
  });
  out.benchmarksAndYoY = bm;
  return out;
}

function buildMinePersonalActionQueueV733(viewer, deps) {
  const items = [];
  const mods = (deps.modifications || []).filter(m => m.status === 'PENDING_CMD_APPROVAL');
  const wishes = (deps.wishes || []).filter(w => !w.noiseFilteredOut);
  const negReviews = (deps.negativeReviews || []).filter(r => r.isNegativeUnder4 && r.internalStatus !== 'RESOLVED_BY_TEAM' && r.internalStatus !== 'ESCALATED_RESOLVED');

  if (viewer.isEffectiveCmd) {
    if (mods.length > 0) {
      items.push({
        id: 'MINE-CMD-MODS',
        badge: '👑 CMD Approval Needed',
        priority: 'P0',
        title: `${mods.length} Pending Fee / Hisab Modification Request(s) Awaiting Your Sign-Off`,
        sub: mods.slice(0, 2).map(m => `${m.targetId} (${m.branch})`).join(' · '),
        tab: 'ACCOUNTS',
        subTab: 'CMD_MODIFICATION_APPROVALS',
        btnLabel: 'Review & Approve →'
      });
    }
    const p0Wishes = wishes.filter(w => w.severity === 'P0_IMMEDIATE_BUILD_FIX' || w.status !== 'APPROVED_BY_CMD');
    if (p0Wishes.length > 0) {
      items.push({
        id: 'MINE-CMD-WISHES',
        badge: '📸 Team Escalations',
        priority: 'HIGH',
        title: `${p0Wishes.length} Sense-Verified Portal Issue / Upgrade Request(s) in Admin Queue`,
        sub: 'Screenshot AI Triage ready for 1-click CMD decision',
        tab: 'ADMIN',
        subTab: 'ACCESS_AUDIT',
        btnLabel: 'Open Admin Triage →'
      });
    }
    items.push({
      id: 'MINE-CMD-HIRING-GATE',
      badge: '💼 SLA Escalation',
      priority: 'HIGH',
      title: '34 Faculty Requisitions >7d SLA (Match Ready Bench / Approve >33.3% Cap Exceptions)',
      sub: 'Direct impact on Brand-Owned & Franchise batch starts',
      tab: 'HIRING',
      subTab: 'OPEN_REQS',
      btnLabel: 'Open Hiring Gate →'
    });
    if (negReviews.length > 0) {
      items.push({
        id: 'MINE-CMD-GBP',
        badge: '⭐ Reputation Watch',
        priority: 'MEDIUM',
        title: `${negReviews.length} Unresolved <4★ Google Review(s) Tracked Across Network`,
        sub: 'Verify Afroz & Sub-Admin resolution status',
        tab: 'DM',
        subTab: 'REVIEWS',
        btnLabel: 'Inspect <4★ Queue →'
      });
    }
  } else if (viewer.isAfrozOrDm) {
    items.push(
      {
        id: 'MINE-DM-NEG',
        badge: '🚨 Urgent GBP Reply',
        priority: 'P0',
        title: `${Math.max(1, negReviews.length)} <4★ Customer Review(s) Need Immediate Personalized Reply`,
        sub: 'Pratap Nagar, Spoken English, Sodala & Brahmpuri priority listings',
        tab: 'DM',
        subTab: 'REVIEWS',
        btnLabel: 'Reply & Resolve Now →'
      },
      {
        id: 'MINE-DM-STEPS',
        badge: '📈 Rank-Up Playbook',
        priority: 'HIGH',
        title: 'Complete Daily Network Steps to Improve (<4.5★ Centers + 112 Branch URLs + Apple Maps)',
        sub: 'Tick completed branch SEO & GBP photo actions',
        tab: 'DM',
        subTab: 'STEPS',
        btnLabel: 'Open Steps to Improve →'
      }
    );
  } else if (viewer.isSubAdmin) {
    items.push(
      {
        id: 'MINE-ADM-REV',
        badge: '⭐ Center Reputation',
        priority: 'HIGH',
        title: `${Math.max(1, negReviews.length)} <4★ Google Reviews & <4.5★ Centers Requiring Sub-Admin Follow-Up`,
        sub: 'Coordinate with Center Managers & Afroz today',
        tab: 'DM',
        subTab: 'STEPS',
        btnLabel: 'Open DM Steps →'
      },
      {
        id: 'MINE-ADM-HIR',
        badge: '👩‍🏫 Batch SLA',
        priority: 'HIGH',
        title: 'Assign Ready-Bench Trainers to Unassigned Student Batches',
        sub: 'Filter across Brand-Owned & Partner branches',
        tab: 'HIRING',
        subTab: 'OPEN_REQS',
        btnLabel: 'Open Requisitions →'
      },
      {
        id: 'MINE-ADM-DUE',
        badge: '📞 Due Recovery',
        priority: 'MEDIUM',
        title: 'Audit Overdue Installment Promises Across Active Centers',
        sub: 'Ensure 100% follow-up logging today',
        tab: 'STUDENTS',
        subTab: 'DEFAULTERS',
        btnLabel: 'Open Due Desk →'
      }
    );
  } else {
    const myBr = (viewer.allowedBranches && viewer.allowedBranches[0]) || 'Your Center';
    items.push(
      {
        id: 'MINE-BR-LEADS',
        badge: '🔥 <15m SLA',
        priority: 'P0',
        title: `Call Fresh Hot Inquiries & Convey Course Fee (${myBr})`,
        sub: '1st call <15m + transparent fee quote lifts conversion 4.4x',
        tab: 'LEADS',
        subTab: 'QUEUE',
        btnLabel: 'Open My Calling Queue →'
      },
      {
        id: 'MINE-BR-DUES',
        badge: '⏳ Today Follow-Up',
        priority: 'HIGH',
        title: `Follow Up Pending Student Installments (${myBr})`,
        sub: 'Send 1-click Razorpay / QR link or log Promise-to-Pay date',
        tab: 'STUDENTS',
        subTab: 'DEFAULTERS',
        btnLabel: 'Open My Due Desk →'
      },
      {
        id: 'MINE-BR-DM',
        badge: '⭐ Center Growth',
        priority: 'MEDIUM',
        title: `Complete This Week's Google Rating Steps for ${myBr}`,
        sub: 'Collect 5 student photo reviews & upload 2 classroom photos',
        tab: 'DM',
        subTab: 'STEPS',
        btnLabel: 'My Branch DM Steps →'
      }
    );
  }

  return {
    ok: true,
    viewerEmail: viewer.email,
    realEmail: viewer.realEmail || viewer.email,
    lens: 'I',
    totalActionableMine: items.length,
    items
  };
}

module.exports = {
  PREVIEW_PERSONA_EMAILS_V733,
  DM_STEP_COMPLETIONS_V733,
  buildBranchStepsToImproveV733,
  buildNetworkDmStepsToImproveV733,
  redactFinancialsFromBootstrapV733,
  buildMinePersonalActionQueueV733
};
