'use strict';

/**
 * Samyak One Portal — v6.0.0 Role-Defined Project Workspaces, Navigation & Subtle Apple Themes
 * Zero COO, Zero Telecaller (IVR Team), strict Partner Zero-Leakage.
 */

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}

const ROLE_PROJECTS_V600 = {
  CMD_EXECUTIVE: {
    projectCode: 'CMD_EXECUTIVE',
    projectTitle: 'Executive Command',
    projectShort: 'CMD OS',
    projectIcon: '🏛️',
    tagline: 'Brand-Owned & Franchise Sales, Approvals & 360° Governance',
    defaultPillar: 'DASHBOARD',
    theme: {
      name: 'Obsidian Sapphire',
      accent: '#0071e3',
      accentDark: '#0051a8',
      accentSoft: 'rgba(0, 113, 227, 0.11)',
      headerBg: 'rgba(255, 255, 255, 0.92)',
      topStripe: 'linear-gradient(90deg, #0071e3 0%, #38bdf8 55%, #0f172a 100%)',
      dockBg: 'linear-gradient(180deg, rgba(244, 247, 252, 0.96) 0%, rgba(235, 240, 248, 0.96) 100%)',
      pillBg: '#eff6ff',
      pillInk: '#1d4ed8'
    },
    dockItems: [
      { key: 'ACTIONS', icon: '⚡', label: 'Actions', action: 'PILLAR_SMART_ACTIONS', badgeKey: 'smartActions' },
      { key: 'STUDENTS', icon: '🎓', label: 'Students', action: 'V660_STUDENTS_PAGE', badgeKey: '' },
      { key: 'PARTNERS_360', icon: '🤝', label: 'Franchise', action: 'MODULE_PARTNERS_360', badgeKey: '' },
      { key: 'TASKS_4D', icon: '✅', label: 'Tasks', action: 'PILLAR_TASKS_4D', badgeKey: 'tasksOpen' },
      { key: 'ADMIN_HUB', icon: '🛡️', label: 'Admin', action: 'V670_ADMIN_HUB', badgeKey: '' },
      { key: 'QUICK_FORMS', icon: '➕', label: 'Forms', iconOnly: true, action: 'MODULE_ADMISSION_FORM', badgeKey: '' },
      { key: 'UDAAN_ONB', icon: '🚀', label: 'Udaan Refresher & Counselor Onboarding', iconOnly: true, action: 'V670_UDAAN_ACADEMY', badgeKey: '' },
      { key: 'QUICK_VOICE', icon: '🎙️', label: 'Voice AI & Leads', iconOnly: true, action: 'V660_LEADS_PAGE', badgeKey: '' }
    ],
    menuGroups: [
      {
        title: 'Main Workspaces (1 Tab = 1 Domain + Sub-Tabs)',
        items: [
          { key: 'LEADS', icon: '📞', label: 'Leads (CRM · Callbacks · Live Voice AI)', action: 'V660_LEADS_PAGE' },
          { key: 'STUDENTS', icon: '🎓', label: 'Students (Directory · Student 360° · Courses/Fees · Certificates · Alumni)', action: 'V660_STUDENTS_PAGE' },
          { key: 'STUDENT_360', icon: '🧭', label: 'Student 360° Quick Jump (⌘K)', action: 'V660_STUDENT_360_PAGE' },
          { key: 'FRANCHISE', icon: '🤝', label: 'Franchise (Sales · 38-Step Journey · Support · CMD P&L)', action: 'MODULE_PARTNERS_360' },
          { key: 'TASKS_4D', icon: '🗂️', label: 'Tasks (Project Level)', action: 'PILLAR_TASKS_4D' }
        ]
      },
      {
        title: 'People & Finance Modules',
        items: [
          { key: 'HR', icon: '🪪', label: 'HR (307 Staff · Attendance · 100m GPS · Leaves)', action: 'V660_HR_PAGE' },
          { key: 'PAYROLL', icon: '💰', label: 'Payroll (Samyak Main vs NCR Pool · Payslips · NEFT)', action: 'V660_PAYROLL_PAGE' },
          { key: 'HIRING', icon: '💼', label: 'Hiring (72h Requisitions · 120 Candidate Bench)', action: 'V660_HIRING_PAGE' },
          { key: 'HISAB_KITAB', icon: '📒', label: 'Hisab (Custodian Cash Ledger Page)', action: 'V660_HISAB_PAGE' }
        ]
      },
      {
        title: 'Forms, Governance & Ask Buddy',
        items: [
          { key: 'ADMISSION_FORM', icon: '＋', label: 'Forms (Admission · Due · Expense · Student Add-Ons)', action: 'MODULE_ADMISSION_FORM' },
          { key: 'ECOSYSTEM_HUB', icon: '🏢', label: 'Operations Hub (Godown · Visiting Faculty · ByLoan)', action: 'V610_ECOSYSTEM_HUB' },
          { key: 'UDAAN_ONB', icon: '🚀', label: 'Udaan Refresher, Counselor Onboarding & Practice Simulators', action: 'V670_UDAAN_ACADEMY' },
          { key: 'ASK_BUDDY', icon: '🤖', label: 'Guide, Help & Ask Buddy (v6.6)', action: 'V660_GUIDE_BUDDY_PAGE' },
          { key: 'BENCHMARKS', icon: '🎯', label: 'Monthly Benchmark Planner (Dec!V:Y)', action: 'CMD_BENCHMARKS' },
          { key: 'CMD_CONTROL', icon: '⚙️', label: 'CMD System Control (35 Rules)', action: 'CMD_CONTROL' }
        ]
      }
    ]
  },

  FRANCHISE_PLACEMENTS: {
    projectCode: 'FRANCHISE_PLACEMENTS',
    projectTitle: 'Placements, Hiring & Franchise',
    projectShort: 'Growth & Hiring',
    projectIcon: '🚀',
    tagline: 'Placements, Talent Hiring & Pan-India Franchise Expansion',
    defaultPillar: 'DASHBOARD',
    theme: {
      name: 'Royal Indigo',
      accent: '#4f46e5',
      accentDark: '#3730a3',
      accentSoft: 'rgba(79, 70, 229, 0.11)',
      headerBg: 'rgba(248, 249, 255, 0.93)',
      topStripe: 'linear-gradient(90deg, #4f46e5 0%, #818cf8 55%, #10b981 100%)',
      dockBg: 'linear-gradient(180deg, rgba(244, 247, 252, 0.96) 0%, rgba(235, 240, 248, 0.96) 100%)',
      pillBg: '#eef2ff',
      pillInk: '#4338ca'
    },
    dockItems: [
      { key: 'PARTNERS_360', icon: '🤝', label: 'Franchise', action: 'MODULE_PARTNERS_360', badgeKey: '' },
      { key: 'FRANCHISE_INTEL', icon: '🏢', label: 'Franchise Sales', action: 'MODULE_FRANCHISE_INTEL', badgeKey: '' },
      { key: 'HIRING_FORM', icon: '💼', label: 'Hiring Desk', action: 'V660_HIRING_PAGE', badgeKey: '' },
      { key: 'VOICE_AI', icon: '🎙️', label: 'Voice AI', action: 'V660_LEADS_PAGE', badgeKey: '' },
      { key: 'TASKS_4D', icon: '✅', label: 'Tasks', action: 'PILLAR_TASKS_4D', badgeKey: 'tasksOpen' },
      { key: 'QUICK_FORMS', icon: '➕', label: 'Forms', iconOnly: true, action: 'MODULE_ADMISSION_FORM', badgeKey: '' },
      { key: 'UDAAN_ONB', icon: '🚀', label: 'Udaan Refresher & Counselor Onboarding', iconOnly: true, action: 'V670_UDAAN_ACADEMY', badgeKey: '' }
    ],
    menuGroups: [
      {
        title: 'Franchise & Partner Growth',
        items: [
          { key: 'PARTNERS_360', icon: '🤝', label: 'Partners 360 Directory & Support', action: 'MODULE_PARTNERS_360' },
          { key: 'FRANCHISE_INTEL', icon: '🏢', label: 'Franchise Sales Pipeline & Onboarding', action: 'MODULE_FRANCHISE_INTEL' },
          { key: 'VOICE_AI', icon: '🎙️', label: 'Franchise & Course Voice AI Leads', action: 'V660_LEADS_PAGE' }
        ]
      },
      {
        title: 'Placements & Hiring',
        items: [
          { key: 'HIRING_FORM', icon: '💼', label: 'Staff & Faculty Hiring Requisitions', action: 'V660_HIRING_PAGE' },
          { key: 'STAFF_ONBOARDING', icon: '🪪', label: 'Staff Onboarding Status', action: 'V660_HR_PAGE' },
          { key: 'MY_ACTIONS', icon: '⚡', label: 'My Pending Actions', action: 'PILLAR_MY_ACTIONS' },
          { key: 'TEAM_ACTIONS', icon: '👥', label: 'Team Escalations & Tasks', action: 'PILLAR_TEAM_ACTIONS' },
          { key: 'TASKS_4D', icon: '✅', label: 'Tasks (Project Level)', action: 'PILLAR_TASKS_4D' }
        ]
      },
      {
        title: 'Reference & Catalog',
        items: [
          { key: 'COURSES_132', icon: '📚', label: '132 Courses & 150+ Branches Brochures', action: 'MODULE_COURSES_132' },
          { key: 'CERTIFICATES', icon: '🎓', label: 'Partner Certificates Tracker', action: 'MODULE_CERTIFICATES' }
        ]
      }
    ]
  },

  FRANCHISE_DESK: {
    projectCode: 'FRANCHISE_DESK',
    projectTitle: 'Franchise & Partner Desk',
    projectShort: 'Franchise OS',
    projectIcon: '🤝',
    tagline: 'Partner Care, Franchise Onboarding & Network Support',
    defaultPillar: 'DASHBOARD',
    theme: {
      name: 'Indigo Emerald',
      accent: '#4338ca',
      accentDark: '#312e81',
      accentSoft: 'rgba(67, 56, 202, 0.11)',
      headerBg: 'rgba(246, 248, 255, 0.93)',
      topStripe: 'linear-gradient(90deg, #4338ca 0%, #6366f1 55%, #059669 100%)',
      dockBg: 'linear-gradient(180deg, rgba(244, 247, 252, 0.96) 0%, rgba(235, 240, 248, 0.96) 100%)',
      pillBg: '#e0e7ff',
      pillInk: '#3730a3'
    },
    dockItems: [
      { key: 'PARTNERS_360', icon: '🤝', label: 'Franchise', action: 'MODULE_PARTNERS_360', badgeKey: '' },
      { key: 'FRANCHISE_INTEL', icon: '🏢', label: 'Franchise Pipeline', action: 'MODULE_FRANCHISE_INTEL', badgeKey: '' },
      { key: 'VOICE_AI', icon: '🎙️', label: 'Voice AI', action: 'V660_LEADS_PAGE', badgeKey: '' },
      { key: 'COURSES_132', icon: '📚', label: '132 Brochures', action: 'MODULE_COURSES_132', badgeKey: '' },
      { key: 'TASKS_4D', icon: '✅', label: 'Tasks', action: 'PILLAR_TASKS_4D', badgeKey: 'tasksOpen' },
      { key: 'QUICK_FORMS', icon: '➕', label: 'Forms', iconOnly: true, action: 'MODULE_ADMISSION_FORM', badgeKey: '' },
      { key: 'UDAAN_ONB', icon: '🚀', label: 'Udaan Refresher & Counselor Onboarding', iconOnly: true, action: 'V670_UDAAN_ACADEMY', badgeKey: '' }
    ],
    menuGroups: [
      {
        title: 'Partner & Franchise Operations',
        items: [
          { key: 'PARTNERS_360', icon: '🤝', label: 'Partners 360 Tab (All 148 Partners)', action: 'MODULE_PARTNERS_360' },
          { key: 'FRANCHISE_INTEL', icon: '🏢', label: 'Franchise Deals & Launch Kits', action: 'MODULE_FRANCHISE_INTEL' },
          { key: 'VOICE_AI', icon: '🎙️', label: 'Franchise Voice AI Enquiries', action: 'V660_LEADS_PAGE' },
          { key: 'COURSES_132', icon: '📚', label: '132 Course 4-Page Brochures', action: 'MODULE_COURSES_132' }
        ]
      },
      {
        title: 'Daily Desk & Support',
        items: [
          { key: 'MY_ACTIONS', icon: '⚡', label: 'My Actions Queue', action: 'PILLAR_MY_ACTIONS' },
          { key: 'CERTIFICATES', icon: '🎓', label: 'Partner Certificate Support', action: 'MODULE_CERTIFICATES' },
          { key: 'TASKS_4D', icon: '✅', label: 'My Tasks', action: 'PILLAR_TASKS_4D' }
        ]
      }
    ]
  },

  PROJECT_PM: {
    projectCode: 'PROJECT_PM',
    projectTitle: 'Project Delivery & Partner Hub',
    projectShort: 'Project OS',
    projectIcon: '🗂️',
    tagline: 'Project Milestones, Partner Rollouts & Cross-Team Delivery',
    defaultPillar: 'TASKS_4D',
    theme: {
      name: 'Slate Teal',
      accent: '#0d9488',
      accentDark: '#0f766e',
      accentSoft: 'rgba(13, 148, 136, 0.11)',
      headerBg: 'rgba(244, 252, 251, 0.93)',
      topStripe: 'linear-gradient(90deg, #0d9488 0%, #2dd4bf 55%, #0f172a 100%)',
      dockBg: 'linear-gradient(180deg, rgba(244, 247, 252, 0.96) 0%, rgba(235, 240, 248, 0.96) 100%)',
      pillBg: '#ccfbf1',
      pillInk: '#0f766e'
    },
    dockItems: [
      { key: 'TASKS_4D', icon: '✅', label: 'Tasks (Project Level)', action: 'PILLAR_TASKS_4D', badgeKey: '' },
      { key: 'PARTNERS_360', icon: '🤝', label: 'Franchise', action: 'MODULE_PARTNERS_360', badgeKey: '' },
      { key: 'TEAM_ACTIONS', icon: '👥', label: "Team's", action: 'PILLAR_TEAM_ACTIONS', badgeKey: 'teamActions' },,
      { key: 'QUICK_FORMS', icon: '➕', label: 'Forms', iconOnly: true, action: 'MODULE_ADMISSION_FORM', badgeKey: '' },
      { key: 'UDAAN_ONB', icon: '🚀', label: 'Udaan Refresher & Counselor Onboarding', iconOnly: true, action: 'V670_UDAAN_ACADEMY', badgeKey: '' }
    ],
    menuGroups: [
      {
        title: 'Project Delivery',
        items: [
          { key: 'TASKS_4D', icon: '✅', label: '4D Projects & Tasks Studio', action: 'PILLAR_TASKS_4D' },
          { key: 'PARTNERS_360', icon: '🤝', label: 'Partner Details & 360 Workspace', action: 'MODULE_PARTNERS_360' },
          { key: 'FRANCHISE_INTEL', icon: '🏢', label: 'Franchise Onboarding Milestones', action: 'MODULE_FRANCHISE_INTEL' },
          { key: 'TEAM_ACTIONS', icon: '👥', label: 'Department-Wise Blockers', action: 'PILLAR_TEAM_ACTIONS' }
        ]
      },
      {
        title: 'Portal Ops & Audit',
        items: [
          { key: 'MY_ACTIONS', icon: '⚡', label: 'My Actions', action: 'PILLAR_MY_ACTIONS' },
          { key: 'COURSES_132', icon: '📚', label: '132 Courses Catalog', action: 'MODULE_COURSES_132' }
        ]
      }
    ]
  },

  ACCOUNTS_AUDIT: {
    projectCode: 'ACCOUNTS_AUDIT',
    projectTitle: 'Accounts, Audit & Ledger',
    projectShort: 'Finance OS',
    projectIcon: '🏦',
    tagline: 'UTR & ByLoan Reconciliation, Branch Cash Hisab & Data Corrections',
    defaultPillar: 'MY_ACTIONS',
    theme: {
      name: 'Warm Gold Ledger',
      accent: '#b45309',
      accentDark: '#92400e',
      accentSoft: 'rgba(180, 83, 9, 0.11)',
      headerBg: 'rgba(255, 252, 245, 0.94)',
      topStripe: 'linear-gradient(90deg, #b45309 0%, #f59e0b 55%, #065f46 100%)',
      dockBg: 'linear-gradient(180deg, rgba(244, 247, 252, 0.96) 0%, rgba(235, 240, 248, 0.96) 100%)',
      pillBg: '#fef3c7',
      pillInk: '#92400e'
    },
    dockItems: [
      { key: 'MY_ACTIONS', icon: '⚡', label: 'Audit Queue', action: 'PILLAR_MY_ACTIONS', badgeKey: 'myActions' },
      { key: 'HISAB_KITAB', icon: '🏦', label: 'Cash & Hisab', action: 'V660_HISAB_PAGE', badgeKey: '' },
      { key: 'PAYROLL', icon: '💰', label: 'Payroll', action: 'V660_PAYROLL_PAGE', badgeKey: '' },
      { key: 'STUDENTS', icon: '🎓', label: 'Students', action: 'V660_STUDENTS_PAGE', badgeKey: '' },,
      { key: 'TASKS_4D', icon: '✅', label: 'Tasks', action: 'PILLAR_TASKS_4D', badgeKey: 'tasksOpen' },
      { key: 'QUICK_FORMS', icon: '➕', label: 'Forms', iconOnly: true, action: 'MODULE_ADMISSION_FORM', badgeKey: '' },
      { key: 'UDAAN_ONB', icon: '🚀', label: 'Udaan Refresher & Counselor Onboarding', iconOnly: true, action: 'V670_UDAAN_ACADEMY', badgeKey: '' }
    ],
    menuGroups: [
      {
        title: 'Accounts & Reconciliation',
        items: [
          { key: 'MY_ACTIONS', icon: '⚡', label: 'Proof, UTR & ByLoan Workbench', action: 'PILLAR_MY_ACTIONS' },
          { key: 'HISAB_KITAB', icon: '🏦', label: 'Branch Cash & Custodian Hisab', action: 'V660_HISAB_PAGE' },
          { key: 'DATA_CORRECTION', icon: '✏️', label: 'Student Data Correction Approvals', action: 'MODULE_DATA_CORRECTION' },
          { key: 'SUBMITTED_FORMS', icon: '🧾', label: 'All Submitted Fee & Expense Forms', action: 'MODULE_SUBMITTED_FORMS' }
        ]
      },
      {
        title: 'Revenue, Certs & Controls',
        items: [
          { key: 'CERTIFICATES', icon: '🎓', label: 'Zero-Due Certificate Verification', action: 'MODULE_CERTIFICATES' },
          { key: 'TEAM_ACTIONS', icon: '👥', label: 'Department Summary', action: 'PILLAR_TEAM_ACTIONS' },
          { key: 'TASKS_4D', icon: '✅', label: 'My Tasks', action: 'PILLAR_TASKS_4D' }
        ]
      }
    ]
  },

  HR_TALENT: {
    projectCode: 'HR_TALENT',
    projectTitle: 'HR, Hiring & People',
    projectShort: 'People OS',
    projectIcon: '🪪',
    tagline: '72h Hiring Requisitions, Canonical Staff Roster & Daily Attendance',
    defaultPillar: 'DASHBOARD',
    theme: {
      name: 'Rose Berry',
      accent: '#be185d',
      accentDark: '#9d174d',
      accentSoft: 'rgba(190, 24, 93, 0.10)',
      headerBg: 'rgba(255, 247, 251, 0.94)',
      topStripe: 'linear-gradient(90deg, #be185d 0%, #f472b6 55%, #4f46e5 100%)',
      dockBg: 'linear-gradient(180deg, rgba(244, 247, 252, 0.96) 0%, rgba(235, 240, 248, 0.96) 100%)',
      pillBg: '#fce7f3',
      pillInk: '#9d174d'
    },
    dockItems: [
      { key: 'HIRING_FORM', icon: '🤝', label: 'Hiring Desk', action: 'V660_HIRING_PAGE', badgeKey: '' },
      { key: 'STAFF_ONBOARDING', icon: '🪪', label: 'Onboarding', action: 'V660_HR_PAGE', badgeKey: '' },
      { key: 'PAYROLL', icon: '💰', label: 'Payroll', action: 'V660_PAYROLL_PAGE', badgeKey: '' },
      { key: 'TASKS_4D', icon: '✅', label: 'HR Tasks', action: 'PILLAR_TASKS_4D', badgeKey: '' },
      { key: 'QUICK_FORMS', icon: '➕', label: 'Forms', iconOnly: true, action: 'MODULE_ADMISSION_FORM', badgeKey: '' },
      { key: 'UDAAN_ONB', icon: '🚀', label: 'Udaan Refresher & Counselor Onboarding', iconOnly: true, action: 'V670_UDAAN_ACADEMY', badgeKey: '' }
    ],
    menuGroups: [
      {
        title: 'Hiring & Onboarding',
        items: [
          { key: 'HIRING_FORM', icon: '🤝', label: 'Open Trainer & Staff Requisitions', action: 'V660_HIRING_PAGE' },
          { key: 'STAFF_ONBOARDING', icon: '🪪', label: 'Staff Onboarding & SMYK ID Master', action: 'V660_HR_PAGE' },
          { key: 'HR_ATTENDANCE', icon: '⏱️', label: 'Daily Branch Attendance & Shifts', action: 'V660_HR_PAGE' }
        ]
      },
      {
        title: 'HR Desk & Actions',
        items: [
          { key: 'MY_ACTIONS', icon: '⚡', label: 'My HR Actions', action: 'PILLAR_MY_ACTIONS' },
          { key: 'TASKS_4D', icon: '✅', label: 'Tasks (Project Level)', action: 'PILLAR_TASKS_4D' },
        ]
      }
    ]
  },

  IVR_SALES: {
    projectCode: 'IVR_SALES',
    projectTitle: 'IVR & Voice AI Lead Desk',
    projectShort: 'IVR OS',
    projectIcon: '📞',
    tagline: '<15m Lead Callbacks, Bilingual Voice AI & Polite Due Follow-Ups',
    defaultPillar: 'DASHBOARD',
    theme: {
      name: 'Sky Cyan',
      accent: '#0284c7',
      accentDark: '#0369a1',
      accentSoft: 'rgba(2, 132, 199, 0.11)',
      headerBg: 'rgba(244, 250, 255, 0.94)',
      topStripe: 'linear-gradient(90deg, #0284c7 0%, #38bdf8 55%, #0d9488 100%)',
      dockBg: 'linear-gradient(180deg, rgba(244, 247, 252, 0.96) 0%, rgba(235, 240, 248, 0.96) 100%)',
      pillBg: '#e0f2fe',
      pillInk: '#0369a1'
    },
    dockItems: [
      { key: 'VOICE_AI', icon: '🎙️', label: 'Voice AI & Leads', action: 'V660_LEADS_PAGE', badgeKey: '' },
      { key: 'COURSES_132', icon: '📚', label: '132 Courses', action: 'MODULE_COURSES_132', badgeKey: '' },
      { key: 'DUE_FORM', icon: '💰', label: 'Due Follow-Up', action: 'MODULE_DUE_FORM', badgeKey: '' },
      { key: 'MY_ACTIONS', icon: '⚡', label: 'My Callbacks', action: 'PILLAR_MY_ACTIONS', badgeKey: 'myActions' },
      { key: 'TASKS_4D', icon: '✅', label: 'Tasks', action: 'PILLAR_TASKS_4D', badgeKey: 'tasksOpen' },
      { key: 'QUICK_FORMS', icon: '➕', label: 'Forms', iconOnly: true, action: 'MODULE_ADMISSION_FORM', badgeKey: '' },
      { key: 'UDAAN_ONB', icon: '🚀', label: 'Udaan Refresher & Counselor Onboarding', iconOnly: true, action: 'V670_UDAAN_ACADEMY', badgeKey: '' }
    ],
    menuGroups: [
      {
        title: 'IVR Calling & Conversion',
        items: [
          { key: 'VOICE_AI', icon: '🎙️', label: 'Voice AI Inbound & Callback Queue', action: 'V660_LEADS_PAGE' },
          { key: 'COURSES_132', icon: '📚', label: '132 Courses Fee & Brochure Guide', action: 'MODULE_COURSES_132' },
          { key: 'DUE_FORM', icon: '💰', label: 'Due Fee Collection & Follow-Up', action: 'MODULE_DUE_FORM' }
        ]
      },
      {
        title: 'My Daily Desk',
        items: [
          { key: 'MY_ACTIONS', icon: '⚡', label: 'My Actions', action: 'PILLAR_MY_ACTIONS' },
          { key: 'TASKS_4D', icon: '✅', label: 'My Tasks', action: 'PILLAR_TASKS_4D' }
        ]
      }
    ]
  },

  CENTER_OPS: {
    projectCode: 'CENTER_OPS',
    projectTitle: 'Brand Center Operations',
    projectShort: 'Center OS',
    projectIcon: '🏫',
    tagline: 'Admissions, Due Receipts, 132 Career Brochures & Student Care',
    defaultPillar: 'DASHBOARD',
    theme: {
      name: 'Samyak Cobalt',
      accent: '#2563eb',
      accentDark: '#1d4ed8',
      accentSoft: 'rgba(37, 99, 235, 0.11)',
      headerBg: 'rgba(247, 250, 255, 0.93)',
      topStripe: 'linear-gradient(90deg, #2563eb 0%, #60a5fa 55%, #10b981 100%)',
      dockBg: 'linear-gradient(180deg, rgba(244, 247, 252, 0.96) 0%, rgba(235, 240, 248, 0.96) 100%)',
      pillBg: '#dbeafe',
      pillInk: '#1d4ed8'
    },
    dockItems: [
      { key: 'STUDENTS', icon: '🎓', label: 'Students', action: 'V660_STUDENTS_PAGE', badgeKey: '' },
      { key: 'ADMISSION_FORM', icon: '📝', label: 'New Admission', action: 'MODULE_ADMISSION_FORM', badgeKey: '' },
      { key: 'DUE_FORM', icon: '💰', label: 'Due Fee', action: 'MODULE_DUE_FORM', badgeKey: '' },
      { key: 'COURSES_132', icon: '📚', label: '132 Courses', action: 'MODULE_COURSES_132', badgeKey: '' },
      { key: 'CERTIFICATES', icon: '🎓', label: 'Certificates', action: 'MODULE_CERTIFICATES', badgeKey: '' },
      { key: 'TASKS_4D', icon: '✅', label: 'Tasks', action: 'PILLAR_TASKS_4D', badgeKey: 'tasksOpen' },
      { key: 'QUICK_FORMS', icon: '➕', label: 'Forms', iconOnly: true, action: 'MODULE_ADMISSION_FORM', badgeKey: '' },
      { key: 'UDAAN_ONB', icon: '🚀', label: 'Udaan Refresher & Counselor Onboarding', iconOnly: true, action: 'V670_UDAAN_ACADEMY', badgeKey: '' }
    ],
    menuGroups: [
      {
        title: 'Daily Center Forms',
        items: [
          { key: 'STUDENT_360', icon: '🎓', label: 'Student 360° (All Bound Student Actions)', action: 'V660_STUDENT_360_PAGE' },
          { key: 'ECOSYSTEM_HUB', icon: '🏢', label: 'Operations Hub (Godown, Ext Faculty, ByLoan, GST)', action: 'V610_ECOSYSTEM_HUB' },
          { key: 'ADMISSION_FORM', icon: '📝', label: 'New Admission Form (📷 Image Autofill)', action: 'MODULE_ADMISSION_FORM' },
          { key: 'DUE_FORM', icon: '💰', label: 'Due Fees Form', action: 'MODULE_DUE_FORM' },
          { key: 'DATA_CORRECTION', icon: '✏️', label: 'Student Data Correction Form', action: 'MODULE_DATA_CORRECTION' },
          { key: 'SUBMITTED_FORMS', icon: '🧾', label: 'My Submitted Forms History', action: 'MODULE_SUBMITTED_FORMS' }
        ]
      },
      {
        title: 'Students, Courses & Cash',
        items: [
          { key: 'COURSES_132', icon: '📚', label: '132 Courses & 4-Page Brochures', action: 'MODULE_COURSES_132' },
          { key: 'CERTIFICATES', icon: '🎓', label: 'Student Certificates Hub', action: 'MODULE_CERTIFICATES' },
          { key: 'HISAB_KITAB', icon: '🏦', label: 'Branch Cash & Hisab', action: 'V660_HISAB_PAGE' },
          { key: 'MY_ACTIONS', icon: '⚡', label: 'My Pending Actions', action: 'PILLAR_MY_ACTIONS' },
          { key: 'TASKS_4D', icon: '✅', label: 'My Tasks', action: 'PILLAR_TASKS_4D' }
        ]
      }
    ]
  },

  EXAMS_CERTS: {
    projectCode: 'EXAMS_CERTS',
    projectTitle: 'Certificates & Brand Exams',
    projectShort: 'Exams OS',
    projectIcon: '🎓',
    tagline: 'QR Certificate Verification, HQ PrintOK & Global Certification Exams',
    defaultPillar: 'DASHBOARD',
    theme: {
      name: 'Deep Violet',
      accent: '#7c3aed',
      accentDark: '#6d28d9',
      accentSoft: 'rgba(124, 58, 237, 0.11)',
      headerBg: 'rgba(250, 247, 255, 0.94)',
      topStripe: 'linear-gradient(90deg, #7c3aed 0%, #a78bfa 55%, #0071e3 100%)',
      dockBg: 'linear-gradient(180deg, rgba(244, 247, 252, 0.96) 0%, rgba(235, 240, 248, 0.96) 100%)',
      pillBg: '#ede9fe',
      pillInk: '#6d28d9'
    },
    dockItems: [
      { key: 'CERTIFICATES', icon: '🎓', label: 'Cert Queue', action: 'MODULE_CERTIFICATES', badgeKey: '' },
      { key: 'MY_ACTIONS', icon: '⚡', label: 'My Actions', action: 'PILLAR_MY_ACTIONS', badgeKey: 'myActions' },
      { key: 'COURSES_132', icon: '📚', label: '132 Courses', action: 'MODULE_COURSES_132', badgeKey: '' },
      { key: 'TASKS_4D', icon: '✅', label: 'My Tasks', action: 'PILLAR_TASKS_4D', badgeKey: '' },
      { key: 'QUICK_FORMS', icon: '➕', label: 'Forms', iconOnly: true, action: 'MODULE_ADMISSION_FORM', badgeKey: '' },
      { key: 'UDAAN_ONB', icon: '🚀', label: 'Udaan Refresher & Counselor Onboarding', iconOnly: true, action: 'V670_UDAAN_ACADEMY', badgeKey: '' }
    ],
    menuGroups: [
      {
        title: 'Certificates & Exams',
        items: [
          { key: 'CERTIFICATES', icon: '🎓', label: 'QR Certificates & PrintOK Hub', action: 'MODULE_CERTIFICATES' },
          { key: 'COURSES_132', icon: '📚', label: '132 Courses & Exam Tracks', action: 'MODULE_COURSES_132' },
          { key: 'MY_ACTIONS', icon: '⚡', label: 'My Holds & Clarifications', action: 'PILLAR_MY_ACTIONS' },
          { key: 'TASKS_4D', icon: '✅', label: 'My Tasks', action: 'PILLAR_TASKS_4D' }
        ]
      }
    ]
  },

  ACADEMIC_LAB: {
    projectCode: 'ACADEMIC_LAB',
    projectTitle: 'Faculty & Batch Lab',
    projectShort: 'Faculty OS',
    projectIcon: '💻',
    tagline: 'Daily Batch Attendance, Practical Labs & Student Readiness',
    defaultPillar: 'DASHBOARD',
    theme: {
      name: 'Warm Terracotta',
      accent: '#c2410c',
      accentDark: '#9a3412',
      accentSoft: 'rgba(194, 65, 12, 0.10)',
      headerBg: 'rgba(255, 249, 245, 0.94)',
      topStripe: 'linear-gradient(90deg, #c2410c 0%, #fb923c 55%, #f59e0b 100%)',
      dockBg: 'linear-gradient(180deg, rgba(244, 247, 252, 0.96) 0%, rgba(235, 240, 248, 0.96) 100%)',
      pillBg: '#ffedd5',
      pillInk: '#9a3412'
    },
    dockItems: [
      { key: 'FACULTY_CLASSROOM', icon: '📋', label: 'My Batches', action: 'MODULE_FACULTY_CLASSROOM', badgeKey: '' },
      { key: 'COURSES_132', icon: '📚', label: '132 Syllabus', action: 'MODULE_COURSES_132', badgeKey: '' },
      { key: 'CERTIFICATES', icon: '🎓', label: 'Cert Ready', action: 'MODULE_CERTIFICATES', badgeKey: '' },
      { key: 'TASKS_4D', icon: '✅', label: 'My Tasks', action: 'PILLAR_TASKS_4D', badgeKey: '' },
      { key: 'QUICK_FORMS', icon: '➕', label: 'Forms', iconOnly: true, action: 'MODULE_ADMISSION_FORM', badgeKey: '' },
      { key: 'UDAAN_ONB', icon: '🚀', label: 'Udaan Refresher & Counselor Onboarding', iconOnly: true, action: 'V670_UDAAN_ACADEMY', badgeKey: '' }
    ],
    menuGroups: [
      {
        title: 'Classroom & Students',
        items: [
          { key: 'FACULTY_CLASSROOM', icon: '📋', label: 'Batch Attendance & Lab Topics', action: 'MODULE_FACULTY_CLASSROOM' },
          { key: 'COURSES_132', icon: '📚', label: '132 Course Syllabus & 4-Page PDFs', action: 'MODULE_COURSES_132' },
          { key: 'CERTIFICATES', icon: '🎓', label: 'Student Certificate Readiness', action: 'MODULE_CERTIFICATES' },
          { key: 'HR_ATTENDANCE', icon: '⏱️', label: 'My Attendance Punch', action: 'V660_HR_PAGE' }
        ]
      }
    ]
  },

  PARTNER_CENTER: {
    projectCode: 'PARTNER_CENTER',
    projectTitle: 'Partner Center Workspace',
    projectShort: 'Partner OS',
    projectIcon: '🌟',
    tagline: 'Your Samyak Franchise Center — Admissions, 132 Brochures & Certificates',
    defaultPillar: 'DASHBOARD',
    theme: {
      name: 'Emerald Mint',
      accent: '#059669',
      accentDark: '#047857',
      accentSoft: 'rgba(5, 150, 105, 0.11)',
      headerBg: 'rgba(244, 253, 249, 0.94)',
      topStripe: 'linear-gradient(90deg, #059669 0%, #34d399 55%, #0284c7 100%)',
      dockBg: 'linear-gradient(180deg, rgba(244, 247, 252, 0.96) 0%, rgba(235, 240, 248, 0.96) 100%)',
      pillBg: '#d1fae5',
      pillInk: '#047857'
    },
    dockItems: [
      { key: 'ADMISSION_FORM', icon: '📝', label: 'Admission', action: 'MODULE_ADMISSION_FORM', badgeKey: '' },
      { key: 'DUE_FORM', icon: '💰', label: 'Due Fee', action: 'MODULE_DUE_FORM', badgeKey: '' },
      { key: 'COURSES_132', icon: '📚', label: '132 Brochures', action: 'MODULE_COURSES_132', badgeKey: '' },
      { key: 'CERTIFICATES', icon: '🎓', label: 'Certificates', action: 'MODULE_CERTIFICATES', badgeKey: '' },
      { key: 'TASKS_4D', icon: '✅', label: 'Tasks', action: 'PILLAR_TASKS_4D', badgeKey: 'tasksOpen' },
      { key: 'QUICK_FORMS', icon: '➕', label: 'Forms', iconOnly: true, action: 'MODULE_ADMISSION_FORM', badgeKey: '' },
      { key: 'UDAAN_ONB', icon: '🚀', label: 'Udaan Refresher & Counselor Onboarding', iconOnly: true, action: 'V670_UDAAN_ACADEMY', badgeKey: '' }
    ],
    menuGroups: [
      {
        title: 'My Center Daily Forms',
        items: [
          { key: 'STUDENT_360', icon: '🎓', label: 'Student 360° (All Bound Student Actions)', action: 'V660_STUDENT_360_PAGE' },
          { key: 'ECOSYSTEM_HUB', icon: '🏢', label: 'Operations Hub (Godown, Ext Faculty, ByLoan, GST)', action: 'V610_ECOSYSTEM_HUB' },
          { key: 'ADMISSION_FORM', icon: '📝', label: 'New Admission Form (📷 Image Autofill)', action: 'MODULE_ADMISSION_FORM' },
          { key: 'DUE_FORM', icon: '💰', label: 'Due Fees Form', action: 'MODULE_DUE_FORM' },
          { key: 'DATA_CORRECTION', icon: '✏️', label: 'Student Data Correction Request', action: 'MODULE_DATA_CORRECTION' },
          { key: 'SUBMITTED_FORMS', icon: '🧾', label: 'My Center Submitted Forms', action: 'MODULE_SUBMITTED_FORMS' }
        ]
      },
      {
        title: 'Courses, Certificates & Support',
        items: [
          { key: 'COURSES_132', icon: '📚', label: '132 Courses (150+ Branches 4-Page PDFs)', action: 'MODULE_COURSES_132' },
          { key: 'CERTIFICATES', icon: '🎓', label: 'My Center Student Certificates', action: 'MODULE_CERTIFICATES' },
          { key: 'MY_ACTIONS', icon: '⚡', label: 'My Center Actions', action: 'PILLAR_MY_ACTIONS' },
          { key: 'TASKS_4D', icon: '✅', label: 'My Center Tasks', action: 'PILLAR_TASKS_4D' }
        ]
      }
    ]
  }
};

function resolveRoleProjectKeyV600(user) {
  if (!user) return 'CENTER_OPS';
  const em = cleanStr(user.email).toLowerCase();
  const rl = cleanStr((user.role || '') + ' ' + (user.roleDisplay || '')).toUpperCase();
  const isImp = Boolean(user.isImpersonating);

  if (!isImp && (em === 'mmittal2000@gmail.com' || /\b(SUPERADMIN|CMD|FOUNDER)\b/.test(rl))) {
    return 'CMD_EXECUTIVE';
  }
  if (/\bPROJECT[\s_-]*MANAGER\b/.test(rl) || em === 'mahiprathore444@gmail.com') {
    return 'PROJECT_PM';
  }
  if (/\bPLACEMENTS\b/.test(rl) || em === 'ggoyal75top@gmail.com') {
    return 'FRANCHISE_PLACEMENTS';
  }
  if (/\bFRANCHISE\s*TEAM\b/.test(rl) || ['pkg70431@gmail.com', 'rathoredev136@gmail.com', 'shilpagoyal511@gmail.com', 'speedwapen@gmail.com'].includes(em)) {
    return 'FRANCHISE_DESK';
  }
  if (/\b(ACCOUNT|ACCOUNTS|AUDIT|SUB-ADMIN|SUBADMIN)\b/.test(rl) || ['slsharma365@gmail.com', 'sham9549813971@gmail.com', 'smilewithmahak@gmail.com', 'monikasain223@gmail.com'].includes(em)) {
    return 'ACCOUNTS_AUDIT';
  }
  if (/\b(HR|HR-HEAD|HIRING|PAYROLL)\b/.test(rl) || em === 'rklodi95@gmail.com') {
    return 'HR_TALENT';
  }
  if (/\b(IVR\s*TEAM|IVR|DUE|FEEDBACK)\b/.test(rl)) {
    return 'IVR_SALES';
  }
  if (/\b(EXAMS-DESK|EXAM)\b/.test(rl)) {
    return 'EXAMS_CERTS';
  }
  if (/\b(FACULTY|TRAINER)\b/.test(rl) && !/\b(COUNSELOR|MANAGER|BRANCH|ADMIN|PARTNER)\b/.test(rl)) {
    return 'ACADEMIC_LAB';
  }
  const allowed = Array.isArray(user.allowedBranches) ? user.allowedBranches : [];
  const isBo = Boolean(
    user.canViewAllBranches ||
    allowed.some(b => /jaipur|delhi|dwarka|kalkaji|uttam nagar|noida|gurugram|badshahpur|kota|dausa|indore|head office|corporate office|^all$/i.test(cleanStr(b)))
  );
  if (!isBo || /\b(PARTNER|EQUAL-PARTNER)\b/.test(rl)) {
    return 'PARTNER_CENTER';
  }
  return 'CENTER_OPS';
}

function getRoleProjectWorkspaceConfigV600(user) {
  const key = resolveRoleProjectKeyV600(user);
  const cfg = ROLE_PROJECTS_V600[key] || ROLE_PROJECTS_V600.CENTER_OPS;
  return {
    ok: true,
    version: 'v6.3.0-ZERO-SHOCK-ROLE-OS',
    viewer: {
      email: cleanStr(user?.email).toLowerCase(),
      staffName: cleanStr(user?.staffName || user?.name || ''),
      role: cleanStr(user?.roleDisplay || user?.role || ''),
      isImpersonating: Boolean(user?.isImpersonating),
      canViewAllBranches: Boolean(user?.canViewAllBranches)
    },
    project: cfg,
    totalDefinedProjects: Object.keys(ROLE_PROJECTS_V600).length
  };
}

// v690 Unified Top Bar Enforcer (Leads | Students | Franchise | HR | Hiring | Menu)
const origGetRoleCfgV600 = getRoleProjectWorkspaceConfigV600;
function getRoleProjectWorkspaceConfigV690(user) {
  const res = origGetRoleCfgV600(user);
  const roleStr = String((user && user.role) || '').toUpperCase();
  const emailStr = String((user && user.email) || '').toLowerCase();
  const isRealCmd = emailStr === 'mmittal2000@gmail.com' && !(user && user.isImpersonating);
  const isPartner = !isRealCmd && /\bPARTNER\b/.test(roleStr) && !/\bFRANCHISE\b/.test(roleStr);
  const unifiedDock = [
    { key: 'LEADS', icon: '📞', label: 'Leads', action: 'V690_LEADS_PAGE', badgeKey: '' },
    { key: 'STUDENTS', icon: '🎓', label: 'Students', action: 'V690_STUDENTS_PAGE', badgeKey: '' },
    { key: 'PARTNERS_360', icon: '🤝', label: 'Franchise', action: 'V690_FRANCHISE_PAGE', badgeKey: '' },
    ...(!isPartner ? [{ key: 'HR_MODULE', icon: '🪪', label: 'HR', action: 'V690_HR_PAGE', badgeKey: '' }] : []),
    { key: 'HIRING_MODULE', icon: '💼', label: 'Hiring', action: 'V690_HIRING_PAGE', badgeKey: '' }
  ];
  res.dockItems = unifiedDock;
  if (res.project) res.project.dockItems = unifiedDock;
  res.v690UnifiedTopBar = true;
  return res;
}
module.exports = {
  getRoleProjectWorkspaceConfigV690,
  ROLE_PROJECTS_V600,
  resolveRoleProjectKeyV600,
  getRoleProjectWorkspaceConfigV600
};
