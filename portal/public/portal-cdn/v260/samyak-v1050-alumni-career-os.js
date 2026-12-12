(function () {
  'use strict';
  if (window.__SAMYAK_V1050_ALUMNI_OS__) return;
  window.__SAMYAK_V1050_ALUMNI_OS__ = true;

  var isVaultMode = Boolean(document.body && document.body.getAttribute('data-placement-vault') === '1');

  // 16 Canonical Samyak Courses & Career Offerings for Live Staff -> Student Preview (<Student Name>)
  var SAMPLE_COURSE_OFFERINGS = [
    {
      id: 'DATA_ANALYTICS_BI',
      stream: 'Data, Analytics & GenAI',
      trackId: 'DATA_AI_PYTHON',
      courseTitle: 'Diploma in Data Analytics (Advanced Excel, SQL, Power BI & Python AI)',
      durationOffering: '6–8 Months Practical Labs + 4-Month Verified Analytics Internship Option',
      certifications: 'Samyak ISO 9001:2015 QR Certificate + Microsoft Power BI / NSDC Track',
      targetRoles: 'Data Analyst · MIS Executive · Power BI Developer · Business Analyst',
      ctcBand: '₹3.2L – ₹6.5L LPA',
      expectedCtc: '4.5',
      skills: ['SQL', 'Power BI', 'Advanced Excel MIS', 'Python Pandas', 'DAX & Star Schema', 'GenAI Analytics'],
      badge: 'Verified Data & MIS Analyst',
      portfolioSample: 'https://github.com/samyak-student-portfolio/ecommerce-powerbi-sql',
      capstoneBullets: [
        'Built an automated 18-KPI Retail & Supply-Chain Power BI Dashboard backed by PostgreSQL SQL queries, cutting weekly MIS reporting time by 74%.',
        'Analyzed 1.2L+ customer order rows in Python Pandas & Excel Pivot Models to identify cohort churn triggers and boost repeat retention.'
      ],
      interviewQa: {
        category: 'Data Analytics Technical + HR Round',
        prompt: 'Walk me through how you clean messy raw Excel/CSV sales data and turn it into an executive Power BI dashboard.',
        winningFramework: ' Raw Audit -> SQL/Power Query Cleanse -> Star Schema -> Actionable KPI Visuals',
        sampleScript: 'At Samyak Labs, I start by profiling nulls, duplicates, and date-format drift in Power Query/SQL, normalize fact vs. dimension tables into a clean Star Schema, write explicit DAX measures for YoY Growth & Margin %, and publish an interactive drill-down dashboard.'
      }
    },
    {
      id: 'DATA_SCIENCE_GENAI',
      stream: 'Data, Analytics & GenAI',
      trackId: 'DATA_AI_PYTHON',
      courseTitle: 'Master Program in Data Science, Machine Learning & Generative AI',
      durationOffering: '8 Months Intensive AI Labs + 4-Month Live Industry AI Project Internship',
      certifications: 'Samyak QR Master Diploma + IBM / Python ML & GenAI Portfolio Certification',
      targetRoles: 'Junior Data Scientist · AI/ML Engineer · GenAI Automation Specialist',
      ctcBand: '₹4.2L – ₹8.0L LPA',
      expectedCtc: '5.5',
      skills: ['Python', 'Scikit-Learn', 'SQL', 'Power BI', 'LLM & RAG Workflows', 'Statistical Modeling'],
      badge: 'Verified Data & GenAI Specialist',
      portfolioSample: 'https://github.com/samyak-student-portfolio/genai-rag-forecasting',
      capstoneBullets: [
        'Engineered a customer lead-scoring ML pipeline in Python (XGBoost + Scikit-Learn) achieving 87% precision on test cohorts.',
        'Deployed a document Q&A retrieval workflow with structured prompt evaluation and SQL telemetry logging.'
      ],
      interviewQa: {
        category: 'AI & ML Practical Scenario',
        prompt: 'How do you handle an imbalanced dataset where only 4% of transactions are fraud or churn?',
        winningFramework: 'Precision-Recall / F1 over Accuracy + Stratified Split + Class Weights / SMOTE',
        sampleScript: 'Raw accuracy is misleading at 96%. I evaluate using PR-AUC and F1-score, use stratified cross-validation, apply class-weight balancing in tree models, and tune the probability threshold to business cost.'
      }
    },
    {
      id: 'FULLSTACK_MERN',
      stream: 'Full-Stack Web & App Dev',
      trackId: 'WEB_FULLSTACK_APP',
      courseTitle: 'Master Diploma in Full-Stack Web Development (MERN: React, Node.js & SQL)',
      durationOffering: '8 Months Full-Stack Coding Labs + 4-Month Live Production App Internship',
      certifications: 'Samyak QR Master Diploma + GitHub Live Cloud Deployment Verification',
      targetRoles: 'Full-Stack Developer · React Frontend Engineer · Node.js Backend Developer',
      ctcBand: '₹3.6L – ₹7.5L LPA',
      expectedCtc: '4.8',
      skills: ['React.js', 'Node.js', 'Express', 'PostgreSQL & MongoDB', 'REST APIs', 'Git & Cloud Deploy'],
      badge: 'Verified Full-Stack Engineer',
      portfolioSample: 'https://github.com/samyak-student-portfolio/mern-saas-crm',
      capstoneBullets: [
        'Architected and deployed a full-stack Role-Based Order & Inventory Web App using React, Node.js/Express, and PostgreSQL with JWT auth.',
        'Optimized REST API queries with composite SQL indexing and pagination, keeping p95 response latency below 45ms.'
      ],
      interviewQa: {
        category: 'Full-Stack Engineering Round',
        prompt: 'How do you secure a React + Node.js web application against XSS, CSRF, and SQL injection?',
        winningFramework: 'Parameterized SQL + HttpOnly Tokens + Strict Input Validation + CORS',
        sampleScript: 'I enforce parameterized `$1, $2` queries in PostgreSQL, validate all request schemas server-side, escape untrusted DOM output, and scope JWT/session cookies with strict role middleware.'
      }
    },
    {
      id: 'JAVA_ENTERPRISE_APP',
      stream: 'Full-Stack Web & App Dev',
      trackId: 'WEB_FULLSTACK_APP',
      courseTitle: 'Full-Stack Java, Spring Boot Enterprise & Flutter Mobile App Program',
      durationOffering: '8 Months Enterprise Coding + 4-Month Software Engineering Internship',
      certifications: 'Samyak QR Diploma + Oracle Java / Spring Microservices Readiness',
      targetRoles: 'Java Software Engineer · Spring Boot Backend Dev · Flutter App Developer',
      ctcBand: '₹3.5L – ₹7.2L LPA',
      expectedCtc: '4.6',
      skills: ['Core & Adv Java', 'Spring Boot', 'Hibernate JPA', 'SQL', 'REST Microservices', 'Flutter / Dart'],
      badge: 'Verified Java & App Developer',
      portfolioSample: 'https://github.com/samyak-student-portfolio/springboot-fintech-api',
      capstoneBullets: [
        'Built a Spring Boot + PostgreSQL billing microservice with transactional integrity, DTO validation, and Swagger OpenAPI docs.',
        'Connected a cross-platform Flutter mobile client with offline state caching and biometric/OTP login.'
      ],
      interviewQa: {
        category: 'Java & Backend Architecture',
        prompt: 'Why use Spring Boot Dependency Injection and `@Transactional` in financial APIs?',
        winningFramework: 'Loose Coupling + Testability + Atomic Rollback on Failure',
        sampleScript: 'Constructor-based DI makes services modular and unit-testable, while `@Transactional` guarantees ACID atomicity so partial ledger writes roll back cleanly on any exception.'
      }
    },
    {
      id: 'CAP_TALLY_GST',
      stream: 'Accounts, TallyPrime & Finance',
      trackId: 'ACCOUNTS_FINANCE',
      courseTitle: 'CAP — Certified Accounts Professional (TallyPrime, GST, Income Tax & Payroll)',
      durationOffering: '6–8 Months Practical Voucher & Tax Filing Labs + CA/Corporate Internship',
      certifications: 'Samyak QR CAP Diploma + Official Tally Certification & GST Practitioner Track',
      targetRoles: 'Accounts Executive · GST & Tax Consultant · Audit Assistant · Finance MIS Officer',
      ctcBand: '₹2.4L – ₹4.8L LPA',
      expectedCtc: '3.4',
      skills: ['TallyPrime', 'GSTR-1 / 2B / 3B Recon', 'TDS & Income Tax', 'Payroll & PF/ESI', 'Advanced Excel MIS', 'Balance Sheet Finalization'],
      badge: 'Verified TallyPrime & GST Specialist',
      portfolioSample: 'https://placements.samyakinfotech.com/#cap-practical-dossier',
      capstoneBullets: [
        'Completed end-to-end books finalization, bank reconciliation (BRS), and GSTR-2B vs. Purchase Register ITC matching across 1,500+ simulated corporate vouchers in TallyPrime.',
        'Prepared monthly TDS (194C/194J/192), EPF/ESIC payroll schedules, and automated Excel P&L cash-flow trackers.'
      ],
      interviewQa: {
        category: 'CA Firm & Corporate Accounts Round',
        prompt: 'What do you check before claiming Input Tax Credit (ITC) in GSTR-3B every month?',
        winningFramework: 'GSTR-2B Auto-Draft Match + Vendor Invoice/E-Way Bill Check + Blocked Credit Sec 17(5)',
        sampleScript: 'I reconcile our TallyPrime Purchase Register line-by-line against GSTR-2B, isolate missing or mismatched vendor GSTIN invoices for follow-up, exclude Sec 17(5) blocked credits, and document the exact net eligible ITC.'
      }
    },
    {
      id: 'SAP_FICO_FINANCE',
      stream: 'Accounts, TallyPrime & Finance',
      trackId: 'ACCOUNTS_FINANCE',
      courseTitle: 'Executive Program in SAP FICO, Corporate Accounting & Financial MIS',
      durationOffering: '6 Months ERP Finance Labs + Practical Corporate Case-Study Capstone',
      certifications: 'Samyak QR Executive Certificate + SAP FICO Global ERP Track + TallyPrime',
      targetRoles: 'SAP FICO Associate · Corporate Finance Analyst · Accounts Payable/Receivable Lead',
      ctcBand: '₹3.2L – ₹6.2L LPA',
      expectedCtc: '4.2',
      skills: ['SAP FICO GL/AP/AR', 'Cost Center Accounting', 'TallyPrime', 'GST & TDS', 'Financial Excel Modeling'],
      badge: 'Verified ERP Finance & SAP Associate',
      portfolioSample: 'https://placements.samyakinfotech.com/#sap-fico-blueprint',
      capstoneBullets: [
        'Configured enterprise company code, chart of accounts, AP/AR automatic payment program (F110), and asset depreciation runs in SAP FICO.',
        'Automated monthly variance and aging receivable dashboards in Advanced Excel.'
      ],
      interviewQa: {
        category: 'ERP & Corporate Finance Round',
        prompt: 'How do FI (Financial Accounting) and CO (Controlling) integrate in SAP FICO?',
        winningFramework: 'External Statutory Reporting (FI) <-> Internal Cost Center / Profitability (CO)',
        sampleScript: 'Every primary expense posting in FI maps directly to a Cost Element and Cost Center or Internal Order in CO, keeping statutory P&L and internal department cost tracking 100% reconciled in real time.'
      }
    },
    {
      id: 'UIUX_GRAPHIC_DESIGN',
      stream: 'UI/UX, Graphic & Video Suite',
      trackId: 'DESIGN_UIUX_VIDEO',
      courseTitle: 'Master Diploma in UI/UX Product Design (Figma) & Graphic Suite (Ps, Ai, Corel)',
      durationOffering: '6–8 Months Studio Portfolio Labs + 4-Month Agency / Product Design Internship',
      certifications: 'Samyak QR Design Diploma + Adobe Creative Cloud & Behance 6-Project Portfolio',
      targetRoles: 'UI/UX Product Designer · Brand & Visual Designer · Creative Agency Visualizer',
      ctcBand: '₹2.8L – ₹5.8L LPA',
      expectedCtc: '3.8',
      skills: ['Figma Auto-Layout', 'Design Systems & Prototyping', 'Adobe Photoshop', 'Adobe Illustrator', 'CorelDRAW', 'GenAI Visual Workflows'],
      badge: 'Verified UI/UX & Brand Designer',
      portfolioSample: 'https://behance.net/samyak-design-studio-portfolio',
      capstoneBullets: [
        'Designed a 42-screen mobile Fintech & E-Commerce Design System in Figma with component variants, interactive micro-prototypes, and WCAG AA contrast compliance.',
        'Created complete omnichannel brand identity kits, packaging dielines, and high-CTR social ad creatives in Illustrator & Photoshop.'
      ],
      interviewQa: {
        category: 'Product & Design Studio Portfolio Review',
        prompt: 'How do you justify your UI layout choices instead of saying "it looks nice"?',
        winningFramework: 'User Goal -> Visual Hierarchy -> Friction Reduction -> Conversion Metric',
        sampleScript: 'I frame every screen around user task completion: thumb-zone CTA placement, 4.5:1 AA contrast, progressive disclosure to cut form drop-off, and reusable Figma tokens so developers ship pixel-accurate CSS.'
      }
    },
    {
      id: 'VIDEO_MOTION_REELS',
      stream: 'UI/UX, Graphic & Video Suite',
      trackId: 'DESIGN_UIUX_VIDEO',
      courseTitle: 'Professional Video Editing, Motion Graphics & GenAI Content Studio (Pr + Ae)',
      durationOffering: '6 Months Showreel Production Labs + Creator / Media Agency Live Briefs',
      certifications: 'Samyak QR Media Diploma + 5-Piece Commercial & Reels Showreel',
      targetRoles: 'Video Editor & Motion Designer · Reels/YouTube Growth Editor · Ad Post-Production Artist',
      ctcBand: '₹2.6L – ₹5.5L LPA',
      expectedCtc: '3.6',
      skills: ['Adobe Premiere Pro', 'After Effects Motion', 'Color Grading & Sound Design', 'High-Retention Reels Hooks', 'Photoshop Thumbnails'],
      badge: 'Verified Motion & Video Creator',
      portfolioSample: 'https://behance.net/samyak-motion-showreel',
      capstoneBullets: [
        'Produced a 90-second commercial brand showreel and 15 kinetic-typography Instagram/YouTube Shorts with custom After Effects motion graphics and J/L-cut audio mastering.',
        'Improved 3-second hook retention and CTR through A/B thumbnail and pacing frameworks.'
      ],
      interviewQa: {
        category: 'Creative Agency Showreel Round',
        prompt: 'How do you hold Gen-Z viewer retention past the first 3 seconds on vertical Reels/Shorts?',
        winningFramework: '0.5s Pattern Interrupt + Dynamic Captions + Sound Riser + Visual B-Roll Cut Every 2.5s',
        sampleScript: 'I cut dead air at frame zero, open with a bold visual hook and high-contrast kinetic captions, layer clean SFX transitions, and pace B-roll cuts to the spoken rhythm.'
      }
    },
    {
      id: 'DIGITAL_MARKETING_AI',
      stream: 'Digital Marketing & AI Growth',
      trackId: 'DIGITAL_MARKETING',
      courseTitle: 'Advanced Master Program in Digital Marketing, Performance Ads & AI Growth',
      durationOffering: '6 Months Live Ad-Account & SEO Sprints + 4-Month Agency Growth Internship',
      certifications: 'Samyak QR Growth Diploma + Google Ads, GA4, HubSpot & Meta Blueprint Track',
      targetRoles: 'Performance Marketing Executive · SEO & Growth Strategist · Social Media Manager',
      ctcBand: '₹2.6L – ₹5.6L LPA',
      expectedCtc: '3.6',
      skills: ['Meta & Google Performance Ads', 'Technical & Local SEO', 'GA4 & GTM Funnel Tracking', 'AI Content & Ad Copy', 'WhatsApp & CRM Funnels'],
      badge: 'Verified Performance & SEO Marketer',
      portfolioSample: 'https://placements.samyakinfotech.com/#growth-case-study',
      capstoneBullets: [
        'Executed full-funnel SEO audit, Local GBP optimization, and Meta/Google Search lead-gen campaign structures with UTM + GTM conversion tracking.',
        'Built high-converting landing page wireframes and automated WhatsApp drip sequences focusing on CPL and ROAS.'
      ],
      interviewQa: {
        category: 'Growth & Agency Performance Round',
        prompt: 'CPL (Cost Per Lead) suddenly doubled on Meta Ads this week. How do you diagnose and fix it?',
        winningFramework: 'CTR (Creative Fatigue) vs. CPM (Audience Saturation) vs. Landing Page CVR',
        sampleScript: 'First I split the metric chain: if CTR dropped while frequency crossed 3+, it is creative fatigue so I test 3 fresh hook angles; if clicks are steady but leads fell, I inspect mobile landing-page speed and form friction in GA4.'
      }
    },
    {
      id: 'AUTOCAD_INTERIOR_3D',
      stream: 'AutoCAD, Interior, Civil & Jewellery CAD',
      trackId: 'CAD_INTERIOR_JEWELLERY',
      courseTitle: 'Master Diploma in AutoCAD 2D/3D, 3ds Max, V-Ray, SketchUp & Revit BIM',
      durationOffering: '6–8 Months Architectural/Civil Studio Labs + Design Firm Internship',
      certifications: 'Samyak QR CAD Diploma + Autodesk AutoCAD / Revit Global Exam Readiness',
      targetRoles: 'AutoCAD Draftsman · 3D Interior Visualizer · Revit BIM Modeler · Civil/Mech CAD Engineer',
      ctcBand: '₹2.6L – ₹5.4L LPA',
      expectedCtc: '3.5',
      skills: ['AutoCAD 2D & 3D', '3ds Max & V-Ray Photorealistic Render', 'SketchUp', 'Revit Architecture BIM', 'Working Drawings & BOQ'],
      badge: 'Verified CAD & 3D BIM Specialist',
      portfolioSample: 'https://behance.net/samyak-3d-archviz',
      capstoneBullets: [
        'Drafted complete municipal & execution working drawings (floor plans, electrical, plumbing, and elevation sections) in AutoCAD for residential and commercial spaces.',
        'Rendered photorealistic day/night interior walkthrough views in 3ds Max + V-Ray and coordinated clash-free 3D BIM models in Revit.'
      ],
      interviewQa: {
        category: 'Architecture & Engineering Studio Round',
        prompt: 'How do you keep multi-layer AutoCAD working drawings clean for site engineers and contractors?',
        winningFramework: 'Strict Layer Naming + Xrefs + Blocks + Paper-Space Viewports & Plot Styles (CTB)',
        sampleScript: 'I organize disciplined discipline-coded layers, reusable dynamic blocks, external references (Xrefs) for base plans, and calibrated layout viewports with proper lineweights so site prints are 100% unambiguous.'
      }
    },
    {
      id: 'JEWELLERY_CAD_MATRIX',
      stream: 'AutoCAD, Interior, Civil & Jewellery CAD',
      trackId: 'CAD_INTERIOR_JEWELLERY',
      courseTitle: 'Specialized Diploma in Jewellery CAD Designing (Rhino 3D, Matrix & Rendering)',
      durationOffering: '4–6 Months Export-House Jewellery CAD Labs + Jaipur/Mumbai Studio Placement',
      certifications: 'Samyak QR Jewellery CAD Certificate + 25-Piece CAM-Ready Portfolio',
      targetRoles: 'Jewellery CAD Designer · Rhino/Matrix 3D Modeler · CAM & Export Studio Designer',
      ctcBand: '₹2.4L – ₹5.2L LPA',
      expectedCtc: '3.4',
      skills: ['Rhino 3D', 'Gemvision Matrix', 'Prong / Pave / Micro-Setting Rules', 'Metal Weight & Wax CAM Tolerance', 'KeyShot Gem Rendering'],
      badge: 'Verified Jewellery CAD Designer',
      portfolioSample: 'https://placements.samyakinfotech.com/#jewellery-cad-lookbook',
      capstoneBullets: [
        'Modeled 25+ manufacturing-ready rings, necklaces, and bridal Polki/diamond settings in Rhino & Matrix adhering to exact stone-seat, wall-thickness, and casting shrinkage tolerances.',
        'Delivered photorealistic gold/diamond client renders and error-free STL files for 3D wax printing.'
      ],
      interviewQa: {
        category: 'Jewellery Export House Practical Test',
        prompt: 'What casting tolerances must a CAD designer maintain so stones do not loosen after polishing?',
        winningFramework: 'Minimum Metal Wall Thickness + Prong Gauge + Shrinkage Compensation + Clean Watertight STL',
        sampleScript: 'I account for wax-to-metal shrinkage and polishing loss by keeping structural walls >=0.65–0.8mm, proper prong overlap and seat undercuts, and verifying zero naked edges before STL export.'
      }
    },
    {
      id: 'CYBER_SECURITY_CCNA',
      stream: 'Cyber Security, Cloud & QA',
      trackId: 'CYBER_CLOUD_IT',
      courseTitle: 'Certified Cyber Security, Ethical Hacking, SOC Analyst & CCNA Networking',
      durationOffering: '6–8 Months Cyber Range Labs + Enterprise IT/SOC Practical Projects',
      certifications: 'Samyak QR Cyber Diploma + CEH / CompTIA Security+ / Cisco CCNA Track',
      targetRoles: 'SOC Analyst L1 · VAPT / Junior Penetration Tester · Network & Security Engineer',
      ctcBand: '₹3.4L – ₹7.0L LPA',
      expectedCtc: '4.5',
      skills: ['OWASP Top 10 VAPT', 'Linux & Bash', 'CCNA Routing/Switching', 'SIEM Log Analysis', 'Burp Suite & Nmap', 'Cloud IAM Security'],
      badge: 'Verified Cyber & Network Defender',
      portfolioSample: 'https://github.com/samyak-student-portfolio/vapt-soc-playbooks',
      capstoneBullets: [
        'Conducted structured OWASP Top-10 web vulnerability assessments (SQLi, XSS, IDOR, broken auth) in isolated lab environments with remediation reports.',
        'Configured VLAN segmentation, ACL firewall rules, and SIEM brute-force alert playbooks.'
      ],
      interviewQa: {
        category: 'SOC & Cyber Security Technical Round',
        prompt: 'You see 400 failed SSH/login attempts followed by 1 successful login at 2 AM in SIEM. First 3 actions?',
        winningFramework: 'Verify True Positive -> Isolate Host / Revoke Session -> Scope Lateral Movement & Remediate',
        sampleScript: 'I immediately correlate source IP, geo, and user privilege, isolate the affected endpoint/token per incident SOP, audit post-login process and lateral-movement logs, and enforce MFA + key rotation.'
      }
    },
    {
      id: 'AWS_CLOUD_QA_DEVOPS',
      stream: 'Cyber Security, Cloud & QA',
      trackId: 'CYBER_CLOUD_IT',
      courseTitle: 'Cloud Computing (AWS), DevOps CI/CD & Selenium QA Automation Program',
      durationOffering: '6 Months Cloud & Automation Labs + Live Pipeline Capstone',
      certifications: 'Samyak QR Cloud/QA Diploma + AWS Solutions Architect / ISTQB Track',
      targetRoles: 'Cloud & DevOps Associate · QA Automation Engineer · Site Reliability Junior',
      ctcBand: '₹3.5L – ₹6.8L LPA',
      expectedCtc: '4.4',
      skills: ['AWS EC2/S3/IAM/VPC', 'Docker & Linux', 'GitHub Actions CI/CD', 'Selenium & Playwright QA', 'API Postman Testing', 'SQL'],
      badge: 'Verified Cloud & QA Engineer',
      portfolioSample: 'https://github.com/samyak-student-portfolio/aws-docker-qa-suite',
      capstoneBullets: [
        'Containerized a multi-service web application with Docker and automated zero-downtime CI/CD test + deploy pipelines.',
        'Built an end-to-end UI + REST API regression suite covering 65+ critical user flows.'
      ],
      interviewQa: {
        category: 'Cloud & QA Engineering Round',
        prompt: 'How do you eliminate flaky UI automation tests in CI/CD pipelines?',
        winningFramework: 'Explicit State/Network Waits (Zero Hard `sleep`) + Stable `data-testid` Selectors + Isolated Test Data',
        sampleScript: 'I replace brittle XPath and fixed sleeps with explicit deterministic condition waits, dedicated `data-testid` hooks, and idempotent API-seeded test fixtures.'
      }
    },
    {
      id: 'PYTHON_DSA_CORE',
      stream: 'Full-Stack Web & App Dev',
      trackId: 'DATA_AI_PYTHON',
      courseTitle: 'Python Programming, Data Structures (DSA), SQL & Automation Engineering',
      durationOffering: '4–6 Months Coding & Problem-Solving Labs + Capstone Automation Projects',
      certifications: 'Samyak QR Programming Certificate + HackerRank / LeetCode Profile Readiness',
      targetRoles: 'Python Developer · Software Trainee · Backend & Automation Engineer',
      ctcBand: '₹3.0L – ₹6.0L LPA',
      expectedCtc: '4.0',
      skills: ['Python OOP', 'Data Structures & Algorithms', 'SQL & PostgreSQL', 'FastAPI / Flask', 'Web Scraping & Automation', 'Git'],
      badge: 'Verified Python & DSA Coder',
      portfolioSample: 'https://github.com/samyak-student-portfolio/python-fastapi-automation',
      capstoneBullets: [
        'Solved 150+ structured DSA problems (HashMaps, Two-Pointers, Trees, Dynamic Programming) with clean Big-O complexity documentation.',
        'Built a FastAPI + PostgreSQL report automation microservice with scheduled background workers.'
      ],
      interviewQa: {
        category: 'Campus Coding & DSA Round',
        prompt: 'When do you choose a HashMap/Set (`dict`/`set`) over a List scan in Python?',
        winningFramework: 'O(1) Average Lookup vs. O(n) Linear Scan -> Cuts Nested O(n²) Loops to O(n)',
        sampleScript: 'Whenever checking membership or pairing keys across large records, indexing in a Python `dict` or `set` reduces lookup time from O(n) to O(1), turning quadratic bottlenecks into single-pass O(n).'
      }
    },
    {
      id: 'MSOFFICE_MIS_ENGLISH',
      stream: 'Back-Office, MIS & Corporate Skills',
      trackId: 'OFFICE_MIS_ENGLISH',
      courseTitle: 'MS Office 365, Basic-to-Advanced Excel MIS & Corporate English Communication',
      durationOffering: '3–4 Months Daily Practical Office Labs + Saturday GD/Interview Grooming',
      certifications: 'Samyak QR Office & MIS Certificate + RS-CIT / CCC Govt Computer Eligibility Option',
      targetRoles: 'MIS & Back-Office Executive · Operations Coordinator · Banking/CRM Desk Officer · BDE',
      ctcBand: '₹1.8L – ₹3.8L LPA',
      expectedCtc: '2.6',
      skills: ['Advanced Excel (XLOOKUP, Pivots, MIS)', 'MS Word & PowerPoint', 'Business Email Etiquette', 'Spoken English & GD', 'CRM Operations'],
      badge: 'Interview-Ready Corporate Communicator',
      portfolioSample: 'https://placements.samyakinfotech.com/#corporate-mis-kit',
      capstoneBullets: [
        'Created automated daily Sales, Attendance, and Inventory Excel MIS workbooks using XLOOKUP, SUMIFS, Pivot Slicers, and conditional validation.',
        'Completed 12 mock HR interviews, corporate email drafting labs, and executive presentation decks.'
      ],
      interviewQa: {
        category: 'Corporate Operations & MIS Round',
        prompt: 'Why is `XLOOKUP` or `INDEX-MATCH` preferred over traditional `VLOOKUP` in daily MIS sheets?',
        winningFramework: 'Left-Lookup Flexibility + Column-Insert Safety + Built-In Not-Found Handling',
        sampleScript: '`XLOOKUP` looks up in any direction, never breaks when someone inserts a new column in the middle of a table, and handles missing IDs cleanly without `#N/A` formula errors.'
      }
    },
    {
      id: 'BANKING_BFSI_NBFC',
      stream: 'Accounts, TallyPrime & Finance',
      trackId: 'ACCOUNTS_FINANCE',
      courseTitle: 'Professional Diploma in Banking, BFSI Operations, Financial Services & CRM',
      durationOffering: '4–6 Months Banking & FinTech Operations Labs + NBFC/CASA Interview Prep',
      certifications: 'Samyak QR BFSI Diploma + Retail Banking, KYC/AML & Excel MIS Certification',
      targetRoles: 'Retail Banking Officer · CASA & Relationship Manager · Credit/KYC Analyst · FinTech Ops',
      ctcBand: '₹2.4L – ₹5.0L LPA',
      expectedCtc: '3.4',
      skills: ['Retail Banking & CASA', 'KYC / AML Compliance', 'Loan & Credit Appraisal', 'TallyPrime & Excel MIS', 'CRM & Client Advisory'],
      badge: 'Verified BFSI & Banking Professional',
      portfolioSample: 'https://placements.samyakinfotech.com/#bfsi-credit-dossier',
      capstoneBullets: [
        'Evaluated 40+ simulated MSME & retail credit/loan files using FOIR, CIBIL score bands, KYC/AML checklists, and EMI amortization models in Excel.',
        'Completed mock branch operations, CASA onboarding workflows, and corporate financial advisory pitch simulations.'
      ],
      interviewQa: {
        category: 'Private Bank & FinTech HR/Ops Round',
        prompt: 'What is FOIR and why do banks check it alongside CIBIL before approving a loan?',
        winningFramework: 'Fixed Obligation to Income Ratio (<=50%) + Repayment Capacity vs. Past Credit History',
        sampleScript: 'CIBIL shows past repayment discipline, whereas FOIR measures current monthly debt obligations divided by net monthly income so the borrower has comfortable cash-flow headroom for the new EMI.'
      }
    },
    {
      id: 'C_CPP_IOT_ROBOTICS',
      stream: 'Full-Stack Web & App Dev',
      trackId: 'CYBER_CLOUD_IT',
      courseTitle: 'C, C++ OOP, Embedded Systems, Arduino/ESP32 IoT & Robotics Foundation',
      durationOffering: '4–6 Months Core Systems & Hardware-Software Labs + Working IoT Prototype',
      certifications: 'Samyak QR Systems & IoT Certificate + Working Hardware/Firmware Capstone',
      targetRoles: 'Embedded / IoT Trainee · C/C++ Systems Developer · Robotics & STEM Engineer',
      ctcBand: '₹2.8L – ₹5.8L LPA',
      expectedCtc: '3.8',
      skills: ['C & Pointers', 'Modern C++ OOP', 'ESP32 & Arduino Firmware', 'Sensors & MQTT IoT Cloud', 'Linux & Serial Debugging'],
      badge: 'Verified C/C++ & IoT Builder',
      portfolioSample: 'https://github.com/samyak-student-portfolio/esp32-mqtt-smart-telemetry',
      capstoneBullets: [
        'Programmed low-latency C/C++ firmware on ESP32 microcontrollers streaming real-time sensor telemetry over MQTT to a live cloud dashboard.',
        'Implemented memory-safe data structures, interrupt service routines, and automated threshold alerts.'
      ],
      interviewQa: {
        category: 'Core Engineering & Systems Round',
        prompt: 'Why is `volatile` required when reading hardware register or interrupt-updated variables in C/C++?',
        winningFramework: 'Prevents Stale Compiler Register Caching -> Forces Fresh Memory Read Every Cycle',
        sampleScript: 'An ISR or hardware peripheral can change that memory address asynchronously; marking it `volatile` tells the compiler never to optimize away repeated reads into a cached CPU register.'
      }
    },
    {
      id: 'FLAGSHIP_8M_4M_INTERNSHIP',
      stream: 'Flagship Career Accelerator',
      trackId: 'WEB_FULLSTACK_APP',
      courseTitle: 'Flagship 1-Year Career Accelerator (8M Practical Tech Training + 4M Live Internship)',
      durationOffering: '8 Months Multi-Skill Practical Mastery + 4 Months Verified Industry Internship Letter',
      certifications: 'Samyak QR Master Diploma + 4-Month Verified Internship Experience Certificate + Global Track',
      targetRoles: 'Software Developer · Data & BI Analyst · UI/UX Product Designer · Performance Marketer',
      ctcBand: '₹3.8L – ₹8.5L LPA',
      expectedCtc: '5.2',
      skills: ['Full-Stack / Data / AI Track', '4-Month Live Production Internship', 'ATS Portfolio & GitHub', 'Corporate Soft-Skills', 'Priority 3rd-Sat Mega Drives'],
      badge: 'Verified 8M+4M Industry-Ready Graduate',
      portfolioSample: 'https://github.com/samyak-student-portfolio/8m4m-industry-capstone',
      capstoneBullets: [
        'Completed 8 months of daily hands-on lab sprints followed by 4 months of mentored real-world project execution with sprint reviews and code/design sign-offs.',
        'Graduated with both a QR-verified Master Diploma and a 4-Month Practical Internship Experience Letter.'
      ],
      interviewQa: {
        category: 'Fresher-vs-Experienced Edge Round',
        prompt: 'Most freshers only know college theory. What makes you ready to contribute from Week 1?',
        winningFramework: '8M Daily Practical Labs + 4M Real Internship Deliverables + Live Deployed Portfolio',
        sampleScript: 'Alongside my degree, I completed Samyak\'s 8-month practical lab track and a 4-month structured project internship—so I have already worked with Git workflows, real deadlines, and production tools.'
      }
    }
  ];

  var STATE = {
    token: '',
    staffToken: '',
    employerToken: '',
    gateTab: 'ALUMNI',
    activeTab: 'FEED',
    staffViewMode: 'STUDENT_PREVIEW', // Default for ALL staff: show exact <Student Name> experience!
    sampleStudentName: '<Student Name>',
    sampleCourseId: 'DATA_ANALYTICS_BI',
    catalogJobs: [],
    showcase: null,
    arena: null,
    authorizedWs: null,
    ssoErrorMsg: '',
    activeMock: null,
    mockStep: 0,
    mockAnswers: []
  };

  try {
    STATE.token = localStorage.getItem('smyk1050_alumni_token') || '';
    STATE.staffToken = localStorage.getItem('smyk1050_placement_staff_token') || '';
    STATE.employerToken = localStorage.getItem('smyk1050_placement_emp_token') || '';
  } catch (_e) {}

  // Pick up Canonical Zero-Mismatch Google SSO Relay token from URL hash
  try {
    var h = String(window.location.hash || '');
    if (h.indexOf('gate=STAFF') !== -1) {
      STATE.gateTab = 'STAFF';
    }
    if (h.indexOf('sample_course=') !== -1) {
      var hpc = new URLSearchParams(h.replace(/^#/, ''));
      if (hpc.get('sample_course')) STATE.sampleCourseId = hpc.get('sample_course');
    }
    if (h.indexOf('placement_staff_token=') !== -1 || h.indexOf('sso_error=') !== -1) {
      var hp = new URLSearchParams(h.replace(/^#/, ''));
      var stTok = hp.get('placement_staff_token') || '';
      var ssoErr = hp.get('sso_error') || '';
      if (stTok) {
        STATE.staffToken = stTok;
        STATE.token = stTok;
        STATE.staffViewMode = 'STUDENT_PREVIEW';
        STATE.activeTab = 'FEED';
        try {
          localStorage.setItem('smyk1050_placement_staff_token', stTok);
          localStorage.setItem('smyk1050_alumni_token', stTok);
        } catch (_eS) {}
      }
      if (ssoErr) {
        STATE.gateTab = 'STAFF';
        STATE.ssoErrorMsg = 'Google SSO could not authorize this account. Only active Samyak Staff & CMD accounts in Portal_Access are permitted.';
      }
      try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_eR) {}
    }
  } catch (_eH) {}

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function currentSampleOffering() {
    for (var i = 0; i < SAMPLE_COURSE_OFFERINGS.length; i++) {
      if (SAMPLE_COURSE_OFFERINGS[i].id === STATE.sampleCourseId) return SAMPLE_COURSE_OFFERINGS[i];
    }
    return SAMPLE_COURSE_OFFERINGS[0];
  }

  function showToast(msg) {
    var old = document.getElementById('smyk1050Toast');
    if (old) old.remove();
    var t = document.createElement('div');
    t.id = 'smyk1050Toast';
    t.className = 'smyk1050-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 4300);
  }

  function loadCatalogJobsOnce() {
    if (STATE.catalogJobs && STATE.catalogJobs.length) return Promise.resolve(STATE.catalogJobs);
    return fetch('/api/v990/jobs/catalog?limit=240')
      .then(function (r) { return r.json(); })
      .then(function (d) {
        STATE.catalogJobs = (d && d.items) || [];
        return STATE.catalogJobs;
      }).catch(function () { return []; });
  }

  function loadShowcaseAndArena() {
    var effAlumniTok = STATE.token || STATE.staffToken || '';
    var hdrs = {};
    if (effAlumniTok) hdrs['X-Samyak-Alumni-Token'] = effAlumniTok;
    if (STATE.staffToken) hdrs['X-Samyak-Placement-Staff-Token'] = STATE.staffToken;
    if (STATE.employerToken) hdrs['X-Samyak-Employer-Token'] = STATE.employerToken;

    if (isVaultMode) {
      if (!effAlumniTok && !STATE.employerToken) {
        STATE.authorizedWs = null;
        STATE.arena = null;
        renderRoot();
        return;
      }
      fetch('/api/v1050/placement-portal/authorized-workspace', { headers: hdrs })
        .then(function (r) { return r.json(); })
        .then(function (ws) {
          if (!ws || !ws.ok) {
            STATE.authorizedWs = null;
            STATE.token = '';
            STATE.staffToken = '';
            STATE.employerToken = '';
            try {
              localStorage.removeItem('smyk1050_alumni_token');
              localStorage.removeItem('smyk1050_placement_staff_token');
              localStorage.removeItem('smyk1050_placement_emp_token');
            } catch (_eC) {}
            renderRoot();
            return;
          }
          STATE.authorizedWs = ws;
          return Promise.all([
            fetch('/api/v1050/alumni/public-showcase', { headers: hdrs }).then(function (r1) { return r1.json(); }).catch(function () { return {}; }),
            effAlumniTok ? fetch('/api/v1050/alumni/career-arena', { headers: hdrs }).then(function (r2) { return r2.json(); }).catch(function () { return null; }) : Promise.resolve(null),
            loadCatalogJobsOnce()
          ]).then(function (resArr) {
            STATE.showcase = resArr[0] || {};
            STATE.arena = (resArr[1] && resArr[1].ok) ? resArr[1] : null;
            renderRoot();
          });
        }).catch(function () { renderRoot(); });
      return;
    }

    Promise.all([
      fetch('/api/v1050/alumni/public-showcase', { headers: hdrs }).then(function (r) { return r.json(); }),
      loadCatalogJobsOnce()
    ]).then(function (arr) {
      var d = arr[0];
      STATE.showcase = d;
      if (d && d.authenticatedAlumni && effAlumniTok) {
        return fetch('/api/v1050/alumni/career-arena', { headers: hdrs })
          .then(function (r2) { return r2.json(); })
          .then(function (a) { if (a && a.ok) STATE.arena = a; renderRoot(); });
      }
      STATE.arena = null;
      renderRoot();
    }).catch(function () {});
  }

  window.smyk1050SetGateTab = function (gt) {
    STATE.gateTab = gt;
    STATE.ssoErrorMsg = '';
    renderRoot();
  };

  window.smyk1050ChangeSampleCourse = function (courseId) {
    STATE.sampleCourseId = courseId;
    renderRoot();
  };

  window.smyk1050ChangeSampleName = function (val) {
    var v = String(val || '').trim();
    STATE.sampleStudentName = v || '<Student Name>';
    renderRoot();
  };

  window.smyk1050ResetSampleName = function () {
    STATE.sampleStudentName = '<Student Name>';
    renderRoot();
  };

  window.smyk1050ToggleStaffMode = function () {
    if (STATE.staffViewMode === 'STUDENT_PREVIEW') {
      STATE.staffViewMode = 'ADMIN_COCKPIT';
      STATE.activeTab = 'STAFF_COCKPIT';
    } else {
      STATE.staffViewMode = 'STUDENT_PREVIEW';
      if (STATE.activeTab === 'STAFF_COCKPIT') STATE.activeTab = 'FEED';
    }
    renderRoot();
  };

  window.smyk1050StartStaffGoogleSso = function () {
    var ret = window.location.origin;
    if (!/^https:\/\/(placements|jobs|portal)\.samyakinfotech\.com$/i.test(ret)) {
      ret = 'https://placements.samyakinfotech.com';
    }
    window.location.href = '/api/v1050/placement-sso/start?returnOrigin=' + encodeURIComponent(ret);
  };

  window.smyk1050SubmitVaultAlumniLogin = function (ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    var eid = ((document.getElementById('smyk1050VaultEid') || {}).value || '').trim();
    var mob = ((document.getElementById('smyk1050VaultMob') || {}).value || '').trim();
    var errEl = document.getElementById('smyk1050VaultErr');
    if (errEl) errEl.textContent = 'Verifying against Samyak 46,000+ Master Student Ledger...';
    fetch('/api/v1050/alumni/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enrolmentId: eid, mobileDigits: mob, strictFull10Mobile: true })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) {
        if (errEl) errEl.textContent = (res && res.error) || 'Access denied: Enrolment ID and full 10-digit registered mobile did not match.';
        return;
      }
      STATE.token = res.alumniToken;
      STATE.staffToken = '';
      STATE.activeTab = 'FEED';
      try {
        localStorage.setItem('smyk1050_alumni_token', res.alumniToken);
        localStorage.removeItem('smyk1050_placement_staff_token');
      } catch (_e) {}
      showToast('Verified! Welcome inside Samyak Authorized Placement Portal.');
      loadShowcaseAndArena();
    }).catch(function () {
      if (errEl) errEl.textContent = 'Network error — please retry.';
    });
    return false;
  };

  window.smyk1050SubmitVaultEmployerLogin = function (ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    var comp = ((document.getElementById('smyk1050EmpComp') || {}).value || '').trim();
    var mob = ((document.getElementById('smyk1050EmpMob') || {}).value || '').trim();
    var code = ((document.getElementById('smyk1050EmpCode') || {}).value || '').trim();
    var errEl = document.getElementById('smyk1050VaultErr');
    if (errEl) errEl.textContent = 'Verifying Approved Hiring Partner Pass...';
    fetch('/api/v1050/placement-portal/employer-verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ companyName: comp, hrMobile: mob, partnerAccessCode: code })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) {
        if (errEl) errEl.textContent = (res && res.error) || 'Invalid Partner Access Code.';
        return;
      }
      STATE.employerToken = res.employerToken;
      try { localStorage.setItem('smyk1050_placement_emp_token', res.employerToken); } catch (_e) {}
      showToast('Verified Employer Desk Unlocked!');
      loadShowcaseAndArena();
    }).catch(function () {
      if (errEl) errEl.textContent = 'Network error — please call 74138.25777.';
    });
    return false;
  };

  window.smyk1050OpenLoginModal = function () {
    if (isVaultMode) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    var old = document.getElementById('smyk1050LoginModal');
    if (old) old.remove();
    var m = document.createElement('div');
    m.id = 'smyk1050LoginModal';
    m.className = 'smyk1050-modal';
    m.innerHTML =
      '<div class="smyk1050-modal-box">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
          '<div style="font-size:18px;font-weight:900;">&#128274; Samyak Authorized Student / Staff Login</div>' +
          '<button type="button" onclick="document.getElementById(\'smyk1050LoginModal\').remove()" style="border:none;background:#f1f5f9;border-radius:8px;padding:5px 10px;cursor:pointer;font-weight:800;">&times;</button>' +
        '</div>' +
        '<p style="font-size:12.8px;color:#475569;margin:0 0 14px;line-height:1.5;">Unlock 1-Click Placement Cell Shortlisting (3,179 Employers), ATS Resume PDF Builder, Interactive Timed Mock Tests, Interview Call Scripts &amp; Daily Career XP.</p>' +
        '<label style="display:block;font-size:12px;font-weight:800;margin-bottom:4px;">Your Samyak Student Enrolment ID (New or Legacy) *</label>' +
        '<input id="smyk1050EidIn" type="text" placeholder="e.g. 2609-21438" class="smyk1050-vault-input">' +
        '<label style="display:block;font-size:12px;font-weight:800;margin-bottom:4px;">Registered 10-Digit Mobile Number *</label>' +
        '<input id="smyk1050MobIn" type="tel" maxlength="10" placeholder="Enter registered 10-digit mobile" class="smyk1050-vault-input">' +
        '<div id="smyk1050LoginErr" style="color:#dc2626;font-size:12.5px;font-weight:700;margin-bottom:10px;"></div>' +
        '<button type="button" class="smyk1050-login-cta" style="width:100%;margin-bottom:10px;" onclick="window.smyk1050SubmitLogin()">Verify Student ID &amp; Unlock 7 Studios &rarr;</button>' +
        '<button type="button" class="smyk1050-google-sso-btn" onclick="window.smyk1050StartStaffGoogleSso()" style="padding:10px 14px;font-size:12.8px;">&#128737;&#65039; Samyak Staff? Sign in with Google (Sample Student View)</button>' +
        '<div style="margin-top:12px;font-size:11.8px;color:#64748b;text-align:center;">Not enrolled at Samyak yet? Call <strong>9.105.106.105</strong> for 1-on-1 Expert Career Counselling &amp; Technical Team Consultation.</div>' +
      '</div>';
    document.body.appendChild(m);
  };

  window.smyk1050SubmitLogin = function () {
    var eid = (document.getElementById('smyk1050EidIn') || {}).value || '';
    var mob = (document.getElementById('smyk1050MobIn') || {}).value || '';
    var errEl = document.getElementById('smyk1050LoginErr');
    fetch('/api/v1050/alumni/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enrolmentId: eid, mobileDigits: mob, strictFull10Mobile: true })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) {
        if (errEl) errEl.textContent = (res && res.error) || 'Could not verify Student ID & full 10-digit mobile.';
        return;
      }
      STATE.token = res.alumniToken;
      try { localStorage.setItem('smyk1050_alumni_token', res.alumniToken); } catch (_e) {}
      var modal = document.getElementById('smyk1050LoginModal');
      if (modal) modal.remove();
      showToast('Welcome back, ' + (res.profile && res.profile.studentName || 'Alumni') + '!');
      loadShowcaseAndArena();
    });
  };

  window.smyk1050Logout = function () {
    STATE.token = '';
    STATE.staffToken = '';
    STATE.employerToken = '';
    STATE.arena = null;
    STATE.authorizedWs = null;
    try {
      localStorage.removeItem('smyk1050_alumni_token');
      localStorage.removeItem('smyk1050_placement_staff_token');
      localStorage.removeItem('smyk1050_placement_emp_token');
    } catch (_e) {}
    loadShowcaseAndArena();
  };

  window.smyk1050SwitchTab = function (tab) {
    STATE.activeTab = tab;
    renderRoot();
  };

  window.smyk1050SaveProfile = function (isSampleMode) {
    if (isSampleMode) {
      showToast('Sample Student Preview: ' + STATE.sampleStudentName + '\'s profile & course skills previewed (+50 Career XP)! Zero test rows written to live database.');
      return;
    }
    var tok = STATE.token || STATE.staffToken;
    if (!tok) { window.smyk1050OpenLoginModal(); return; }
    var skillsCsv = (document.getElementById('smyk1050SkillsIn') || {}).value || '';
    var headline = (document.getElementById('smyk1050HeadlineIn') || {}).value || '';
    var port = (document.getElementById('smyk1050PortIn') || {}).value || '';
    var ctc = (document.getElementById('smyk1050CtcIn') || {}).value || '3.6';
    fetch('/api/v1050/alumni/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Samyak-Alumni-Token': tok },
      body: JSON.stringify({ skillsCsv: skillsCsv, headline: headline, portfolioUrl: port, expectedCtcLpa: ctc, openToPlacementDrives: true })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (res && res.ok) {
        showToast('Synced live to Girish Goyal\'s Placement Cell (+50 XP)! Completeness: ' + res.profile.profileCompletenessPct + '%');
        loadShowcaseAndArena();
      }
    });
  };

  window.smyk1050RunQuickMock = function (testId) {
    var tok = STATE.token || STATE.staffToken;
    if (!tok || !STATE.arena) { window.smyk1050OpenLoginModal(); return; }
    var test = (STATE.arena.fullMockTests || []).find(function (t) { return t.testId === testId; }) || (STATE.arena.fullMockTests || [])[0];
    if (!test) return;
    STATE.activeMock = test;
    STATE.mockStep = 0;
    STATE.mockAnswers = [];
    renderMockModal();
  };

  function renderMockModal() {
    var old = document.getElementById('smyk1050MockModal');
    if (old) old.remove();
    var test = STATE.activeMock;
    if (!test) return;
    var q = test.questions[STATE.mockStep];
    var m = document.createElement('div');
    m.id = 'smyk1050MockModal';
    m.className = 'smyk1050-modal';
    m.innerHTML =
      '<div class="smyk1050-modal-box">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<span class="smyk1050-unlocked-ribbon" style="margin:0;">Question ' + (STATE.mockStep + 1) + ' of ' + test.questions.length + ' &bull; +' + esc(test.xpReward) + ' XP</span>' +
          '<button type="button" onclick="document.getElementById(\'smyk1050MockModal\').remove()" style="border:none;background:#f1f5f9;border-radius:8px;padding:5px 10px;cursor:pointer;font-weight:800;">&times;</button>' +
        '</div>' +
        '<div style="font-size:12px;color:#64748b;font-weight:700;margin-bottom:6px;">' + esc(test.title) + '</div>' +
        '<h3 style="margin:0 0 14px;font-size:16px;line-height:1.4;">' + esc(q.q) + '</h3>' +
        '<div>' +
          q.options.map(function (opt, idx) {
            return '<button type="button" onclick="window.smyk1050PickMockAnswer(' + idx + ')" style="display:block;width:100%;text-align:left;padding:11px 14px;margin-bottom:8px;border-radius:11px;border:1.5px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-weight:700;cursor:pointer;">' + esc((idx + 1) + '. ' + opt) + '</button>';
          }).join('') +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
  }

  window.smyk1050PickMockAnswer = function (idx) {
    var test = STATE.activeMock;
    if (!test) return;
    STATE.mockAnswers.push(idx);
    if (STATE.mockStep + 1 < test.questions.length) {
      STATE.mockStep++;
      renderMockModal();
      return;
    }
    var modal = document.getElementById('smyk1050MockModal');
    if (modal) modal.remove();
    var isStaffSim = Boolean(STATE.authorizedWs && STATE.authorizedWs.actorType === 'AUTHORIZED_STAFF' && STATE.staffViewMode === 'STUDENT_PREVIEW');
    var tok = STATE.token || STATE.staffToken;
    fetch('/api/v1050/alumni/mock-test/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Samyak-Alumni-Token': tok },
      body: JSON.stringify({ testId: test.testId, answers: STATE.mockAnswers, sanityDryRun: isStaffSim })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (res && res.ok) {
        showToast('Score: ' + res.scorePct + '% (' + res.correctCount + '/' + res.totalQuestions + ') • +' + res.xpGained + ' XP!' + (res.badgeAwarded ? (' Badge: ' + res.badgeAwarded) : ''));
        if (!isStaffSim) loadShowcaseAndArena();
      }
    });
  };

  window.smyk1050PriorityApplyToast = function (roleTitle, isSampleMode) {
    if (isSampleMode) {
      showToast('Sample Student Preview (' + STATE.sampleStudentName + '): Verified Samyak Profile & QR Certificate shortlisted for ' + roleTitle + '! (Zero test data saved)');
      return;
    }
    showToast('Priority application & verified Samyak Skill Profile pushed to Placement Cell for ' + roleTitle + '!');
  };

  function renderLockedPlacementVault() {
    var gt = STATE.gateTab;
    var formHtml = '';
    if (gt === 'STAFF') {
      formHtml =
        '<div style="background:#f8fafc;border:1.5px solid #dbeafe;border-radius:16px;padding:18px;margin-bottom:14px;">' +
          '<div style="font-size:12px;font-weight:800;color:#1d4ed8;text-transform:uppercase;margin-bottom:6px;">Counselors, Faculty, Placement Team &amp; CMD</div>' +
          '<p style="font-size:13px;color:#334155;margin:0 0 14px;line-height:1.55;">Sign in with your authorized Samyak <code>@gmail.com</code> (from <code>Portal_Access</code>) to open the <strong>Live <code>&lt;Student Name&gt;</code> Student Experience Simulator</strong> — switch across <strong>16 Samyak Courses &amp; Offerings</strong> to show any student or parent exactly what they unlock after enrolment!</p>' +
          '<button type="button" class="smyk1050-google-sso-btn" onclick="window.smyk1050StartStaffGoogleSso()">' +
            '<svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>' +
            '<span>Sign in with Google (Authorized Samyak Staff)</span>' +
          '</button>' +
        '</div>' +
        (STATE.ssoErrorMsg ? '<div style="color:#dc2626;font-size:12.5px;font-weight:800;margin-bottom:10px;">&#9888;&#65039; ' + esc(STATE.ssoErrorMsg) + '</div>' : '');
    } else if (gt === 'EMPLOYER') {
      formHtml =
        '<form onsubmit="return window.smyk1050SubmitVaultEmployerLogin(event)">' +
          '<label style="display:block;font-size:12px;font-weight:800;margin-bottom:4px;">Verified Organization / Company Name *</label>' +
          '<input id="smyk1050EmpComp" type="text" required placeholder="e.g. Delhivery / Bajaj Finserv / Tech Studio" class="smyk1050-vault-input">' +
          '<label style="display:block;font-size:12px;font-weight:800;margin-bottom:4px;">Registered HR 10-Digit Mobile *</label>' +
          '<input id="smyk1050EmpMob" type="tel" maxlength="10" required placeholder="10-Digit Registered HR Mobile" class="smyk1050-vault-input">' +
          '<label style="display:block;font-size:12px;font-weight:800;margin-bottom:4px;">Placement Cell Partner Access Code *</label>' +
          '<input id="smyk1050EmpCode" type="password" required placeholder="Issued by Samyak Placement Desk (74138.25777)" class="smyk1050-vault-input">' +
          '<div id="smyk1050VaultErr" style="color:#dc2626;font-size:12.5px;font-weight:700;margin-bottom:10px;"></div>' +
          '<button type="submit" class="smyk1050-login-cta" style="width:100%;background:linear-gradient(135deg,#0052cc,#2563eb);">Verify Partner Pass &amp; View Shortlist &rarr;</button>' +
          '<div style="margin-top:10px;font-size:12px;color:#64748b;text-align:center;">New Hiring Partner? Post a requirement at <a href="https://jobs.samyakinfotech.com" style="color:#0052cc;font-weight:800;">jobs.samyakinfotech.com</a> or call <strong>74138.25777</strong>.</div>' +
        '</form>';
    } else {
      formHtml =
        '<form onsubmit="return window.smyk1050SubmitVaultAlumniLogin(event)">' +
          '<label style="display:block;font-size:12px;font-weight:800;margin-bottom:4px;">Samyak Student Enrolment ID (New or Legacy) *</label>' +
          '<input id="smyk1050VaultEid" type="text" required placeholder="e.g. 2609-21438" class="smyk1050-vault-input">' +
          '<label style="display:block;font-size:12px;font-weight:800;margin-bottom:4px;">Full 10-Digit Registered Mobile Number *</label>' +
          '<input id="smyk1050VaultMob" type="tel" maxlength="10" required placeholder="Exact 10-digit mobile registered on admission" class="smyk1050-vault-input">' +
          '<div id="smyk1050VaultErr" style="color:#dc2626;font-size:12.5px;font-weight:700;margin-bottom:10px;"></div>' +
          '<button type="submit" class="smyk1050-login-cta" style="width:100%;">&#128274; Verify Identity &amp; Enter Placement Portal &rarr;</button>' +
        '</form>';
    }

    return '<div class="smyk1050-vault-wrap">' +
      '<div class="smyk1050-vault-grid">' +
        '<div class="smyk1050-vault-visual">' +
          '<img class="smyk1050-vault-bg" src="/portal-cdn/v260/career-genz/saturday-drive-huddle.webp?v=10500" alt="Samyak Campus Placement Huddle">' +
          '<div>' +
            '<div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">' +
              '<img src="/portal-cdn/v260/career-genz/samyak-crest-official.webp?v=10500" alt="Samyak Crest" style="width:44px;height:44px;object-fit:contain;">' +
              '<div>' +
                '<div style="font-weight:900;font-size:17px;letter-spacing:-0.02em;">SAMYAK PLACEMENT VAULT</div>' +
                '<div style="font-size:11.5px;color:#93c5fd;font-weight:700;">Authorized Members Only &bull; Zero Public Leakage</div>' +
              '</div>' +
            '</div>' +
            '<span class="smyk1050-streak-pill" style="margin-bottom:14px;">&#128737;&#65039; 46,000+ Verified Student Ledger &bull; 3,179 Employers</span>' +
            '<h1 style="font-size:26px;font-weight:900;line-height:1.2;margin:8px 0 12px;">Exclusive Career, Shortlisting &amp; Placement Cell Portal</h1>' +
            '<p style="font-size:13.5px;color:#cbd5e1;line-height:1.55;margin:0;">Protected workspace strictly for enrolled Samyak students, verified alumni, authorized Samyak staff (with live <code>&lt;Student Name&gt;</code> course simulator), and vetted hiring partners.</p>' +
          '</div>' +
          '<div style="background:rgba(15,23,42,0.82);border:1px solid rgba(148,163,184,0.28);border-radius:14px;padding:13px 15px;font-size:12.2px;color:#e2e8f0;">' +
            '<strong>Not enrolled at Samyak yet?</strong><br>' +
            'Explore open jobs &amp; interactive career simulators on <a href="https://jobs.samyakinfotech.com" style="color:#6ee7b7;font-weight:800;">jobs.samyakinfotech.com</a> or call <strong>9.105.106.105</strong> for 1-on-1 Expert Career Counselling &amp; Technical Team Consultation.' +
          '</div>' +
        '</div>' +
        '<div class="smyk1050-vault-form-pane">' +
          '<div style="display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:999px;background:#eff6ff;color:#0052cc;font-size:11.5px;font-weight:800;">&#128272; Strict 2-Key Identity Verification</div>' +
          '<h2 style="margin:8px 0 4px;font-size:22px;font-weight:900;">Authorized Placement Entry</h2>' +
          '<p style="margin:0;font-size:13px;color:#64748b;">Select your authorized role to verify and enter.</p>' +
          '<div class="smyk1050-gate-tabs">' +
            '<button type="button" class="smyk1050-gate-tab' + (gt === 'ALUMNI' ? ' active' : '') + '" onclick="window.smyk1050SetGateTab(\'ALUMNI\')">&#127891; Student / Alumni</button>' +
            '<button type="button" class="smyk1050-gate-tab' + (gt === 'STAFF' ? ' active' : '') + '" onclick="window.smyk1050SetGateTab(\'STAFF\')">&#128737;&#65039; Samyak Staff View</button>' +
            '<button type="button" class="smyk1050-gate-tab' + (gt === 'EMPLOYER' ? ' active' : '') + '" onclick="window.smyk1050SetGateTab(\'EMPLOYER\')">&#127970; Verified Employer</button>' +
          '</div>' +
          formHtml +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderStaffSampleSimulatorBanner(staffInfo) {
    var off = currentSampleOffering();
    var matchedJobsCount = (STATE.catalogJobs || []).filter(function (j) {
      return j.trackId === off.trackId;
    }).length || 24;

    return '<div class="smyk1050-sim-banner">' +
      '<div class="smyk1050-sim-top">' +
        '<div>' +
          '<span class="smyk1050-sim-badge">&#127891; STAFF LIVE STUDENT SIMULATOR &bull; ZERO DB WRITES</span> ' +
          '<span style="font-size:12.2px;color:#475569;font-weight:700;margin-left:6px;">Logged in as <strong>' + esc(staffInfo.staffName || staffInfo.email) + '</strong> &mdash; showing exact portal view a real enrolled student gets!</span>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
          '<span style="font-size:12px;font-weight:800;color:#1e293b;">Display Name:</span>' +
          '<input type="text" value="' + esc(STATE.sampleStudentName) + '" onchange="window.smyk1050ChangeSampleName(this.value)" style="padding:5px 10px;border-radius:8px;border:1.5px solid #93c5fd;font-size:12.5px;font-weight:800;width:155px;background:#fff;">' +
          (STATE.sampleStudentName !== '<Student Name>' ? '<button type="button" onclick="window.smyk1050ResetSampleName()" style="padding:5px 9px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;font-size:11.5px;font-weight:700;cursor:pointer;">Reset &lt;Student Name&gt;</button>' : '') +
        '</div>' +
      '</div>' +
      '<label style="display:block;font-size:12px;font-weight:900;color:#1e3a8a;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:6px;">&#128218; Select Any Samyak Course &amp; Career Offering to Show Live Student Benefits &amp; Matching Jobs:</label>' +
      '<select class="smyk1050-course-select" onchange="window.smyk1050ChangeSampleCourse(this.value)">' +
        SAMPLE_COURSE_OFFERINGS.map(function (c) {
          return '<option value="' + esc(c.id) + '"' + (c.id === off.id ? ' selected' : '') + '>[' + esc(c.stream) + '] ' + esc(c.courseTitle) + ' — ' + esc(c.ctcBand) + '</option>';
        }).join('') +
      '</select>' +
      '<div class="smyk1050-offering-grid">' +
        '<div class="smyk1050-offering-tile"><strong>&#128736;&#65039; Practical Tools &amp; Stack</strong><div>' + off.skills.map(function (sk) { return '<span class="smyk1050-skill-pill">' + esc(sk) + '</span>'; }).join('') + '</div></div>' +
        '<div class="smyk1050-offering-tile"><strong>&#9201;&#65039; Program &amp; Internship Offering</strong><div>' + esc(off.durationOffering) + '</div></div>' +
        '<div class="smyk1050-offering-tile"><strong>&#127941; Certifications &amp; Badges</strong><div>' + esc(off.certifications) + '<br><span style="color:#059669;font-size:11.8px;">Unlockable Badge: ' + esc(off.badge) + '</span></div></div>' +
        '<div class="smyk1050-offering-tile"><strong>&#128188; Target Roles &amp; Live Drives</strong><div>' + esc(off.targetRoles) + '<br><span style="color:#0052cc;font-weight:900;">' + esc(off.ctcBand) + ' &bull; ' + matchedJobsCount + '+ Live Portal Roles</span></div></div>' +
      '</div>' +
    '</div>';
  }

  function renderTabBody(sc, ar, unlocked, isSampleMode) {
    var t = STATE.activeTab;
    var off = currentSampleOffering();

    if (t === 'STAFF_COCKPIT' && STATE.authorizedWs && STATE.authorizedWs.actorType === 'AUTHORIZED_STAFF') {
      var ws = STATE.authorizedWs;
      var k = ws.kpis || {};
      var pool = ws.readyAlumniProfiles || [];
      return '<div class="smyk1050-card" style="margin-top:16px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">' +
          '<div>' +
            '<span class="smyk1050-unlocked-ribbon">&#128737;&#65039; Authorized Placement Cell Command Cockpit</span>' +
            '<h3 style="margin:4px 0 0;">Live Ready-Talent Shortlist &amp; 3,179-Employer Synchronization</h3>' +
          '</div>' +
          '<a href="' + esc(ws.companionSheetUrl) + '" target="_blank" rel="noopener" class="smyk1050-login-cta" style="background:linear-gradient(135deg,#0052cc,#2563eb);">Open Master Placement Hub Sheet &nearr;</a>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:16px;">' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;"><div style="font-size:11.5px;color:#64748b;font-weight:800;">CONNECTED EMPLOYERS</div><div style="font-size:22px;font-weight:900;color:#0052cc;">' + esc(k.connectedEmployers || 3179) + '</div></div>' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;"><div style="font-size:11.5px;color:#64748b;font-weight:800;">ACTIVE VERIFIED DRIVES</div><div style="font-size:22px;font-weight:900;color:#059669;">' + esc(k.activeVerifiedDrives || 223) + '</div></div>' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;"><div style="font-size:11.5px;color:#64748b;font-weight:800;">READY ALUMNI PROFILES</div><div style="font-size:22px;font-weight:900;color:#7c3aed;">' + esc(k.readyAlumniTalentPool || pool.length) + '</div></div>' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;"><div style="font-size:11.5px;color:#64748b;font-weight:800;">ALUMNI UNIVERSE</div><div style="font-size:22px;font-weight:900;color:#0f172a;">' + esc((k.alumniUniverse || 47108).toLocaleString('en-IN')) + '</div></div>' +
        '</div>' +
        '<div style="overflow-x:auto;">' +
          '<table style="width:100%;border-collapse:collapse;font-size:13px;">' +
            '<thead><tr style="background:#f1f5f9;text-align:left;"><th style="padding:10px;">Enrolment ID</th><th style="padding:10px;">Student / Alumni</th><th style="padding:10px;">Branch &amp; Course</th><th style="padding:10px;">Verified Skills</th><th style="padding:10px;">Expected CTC</th><th style="padding:10px;">XP &amp; Badges</th></tr></thead>' +
            '<tbody>' +
              pool.map(function (p) {
                return '<tr style="border-bottom:1px solid #f1f5f9;">' +
                  '<td style="padding:10px;font-weight:800;color:#0052cc;">' + esc(p.enrolmentId) + '</td>' +
                  '<td style="padding:10px;font-weight:800;">' + esc(p.studentName) + '</td>' +
                  '<td style="padding:10px;">' + esc(p.course) + '<br><span style="font-size:11.5px;color:#64748b;">' + esc(p.branch) + '</span></td>' +
                  '<td style="padding:10px;">' + esc((p.skills || []).join(', ')) + '</td>' +
                  '<td style="padding:10px;font-weight:800;color:#059669;">₹' + esc(p.expectedCtcLpa || '3.5') + ' LPA</td>' +
                  '<td style="padding:10px;">&#128293; ' + esc(p.careerXp || 150) + ' XP &bull; ' + esc((p.earnedBadges || []).length) + ' Badge(s)</td>' +
                '</tr>';
              }).join('') +
            '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';
    }

    if (t === 'PROFILE') {
      if (!unlocked || !ar) {
        return '<div class="smyk1050-card"><span class="smyk1050-lock-ribbon">&#128274; Authorized Student Login Locked</span><h3>Sync Your Skills &amp; Portfolio Directly to Samyak Placement Cell (3,179 Employers)</h3><p style="color:#475569;font-size:13.5px;">Log in with your Samyak Student ID &amp; 10-digit registered mobile to update your live skills, expected CTC, preferred cities, and Saturday Mega Drive availability.</p><button class="smyk1050-login-cta" onclick="window.smyk1050OpenLoginModal()">Verify Student ID to Unlock &rarr;</button></div>';
      }
      var p = isSampleMode ? {
        studentName: STATE.sampleStudentName,
        enrolmentId: 'SMYK-2026-SAMPLE',
        course: off.courseTitle,
        headline: off.targetRoles.split('·')[0].trim() + ' | Samyak Certified | ' + off.skills.slice(0, 3).join(' & '),
        skills: off.skills,
        portfolioUrl: off.portfolioSample,
        expectedCtcLpa: off.expectedCtc,
        profileCompletenessPct: 96
      } : (ar.profile || {});
      return '<div class="smyk1050-card">' +
        '<span class="smyk1050-unlocked-ribbon">&#9989; Connected Live to Placement Cell &bull; ' + esc(p.profileCompletenessPct || 85) + '% Shortlist-Ready</span>' +
        '<h3 style="margin:6px 0 12px;">' + esc(p.studentName) + ' (' + esc(p.enrolmentId) + ') &bull; ' + esc(p.course) + '</h3>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">' +
          '<div><label style="font-size:12px;font-weight:800;">Recruiter Headline</label><input id="smyk1050HeadlineIn" value="' + esc(p.headline || '') + '" class="smyk1050-vault-input"></div>' +
          '<div><label style="font-size:12px;font-weight:800;">Verified Course Skills (comma-separated)</label><input id="smyk1050SkillsIn" value="' + esc((p.skills || []).join(', ')) + '" class="smyk1050-vault-input"></div>' +
          '<div><label style="font-size:12px;font-weight:800;">Portfolio / GitHub / Behance URL</label><input id="smyk1050PortIn" value="' + esc(p.portfolioUrl || '') + '" placeholder="https://..." class="smyk1050-vault-input"></div>' +
          '<div><label style="font-size:12px;font-weight:800;">Expected Starting CTC (LPA)</label><input id="smyk1050CtcIn" value="' + esc(p.expectedCtcLpa || '3.6') + '" class="smyk1050-vault-input"></div>' +
        '</div>' +
        '<button type="button" class="smyk1050-login-cta" style="margin-top:6px;" onclick="window.smyk1050SaveProfile(' + (isSampleMode ? 'true' : 'false') + ')">Save &amp; Push to Placement Cell Shortlist (+50 XP)</button>' +
      '</div>';
    }

    if (t === 'RESUME') {
      if (!unlocked || !ar) {
        return '<div class="smyk1050-card"><span class="smyk1050-lock-ribbon">&#128274; Authorized Student Login Locked</span><h3>ATS Resume Score, AI Impact Bullet Rewriter &amp; 3x Interview Call Booster</h3><p style="color:#475569;font-size:13.5px;">See your instant ATS score out of 100, optimize Naukri/LinkedIn headlines, and export a clean recruiter-tested A4 CV.</p><button class="smyk1050-login-cta" onclick="window.smyk1050OpenLoginModal()">Verify Student ID to Build Resume &rarr;</button></div>';
      }
      var rs = ar.atsResumeStudio || {};
      if (isSampleMode) {
        return '<div class="smyk1050-stage-grid">' +
          '<div class="smyk1050-card" style="border:2px solid #93c5fd;">' +
            '<span class="smyk1050-unlocked-ribbon">ATS Score: 95 / 100 &bull; Recruiter-Ready A4 CV</span>' +
            '<h3 style="margin:4px 0 2px;font-size:18px;">' + esc(STATE.sampleStudentName) + '</h3>' +
            '<div style="font-size:12.5px;font-weight:800;color:#0052cc;margin-bottom:8px;">' + esc(off.courseTitle) + ' &bull; ISO 9001:2015 QR-Verified</div>' +
            '<div style="font-size:12.5px;color:#334155;margin-bottom:8px;"><strong>Core Stack:</strong> ' + esc(off.skills.join(' • ')) + '<br><strong>Earned Badge:</strong> &#127941; ' + esc(off.badge) + '</div>' +
            '<div style="background:#f8fafc;border-radius:10px;padding:10px 12px;font-size:12.3px;color:#1e293b;margin-bottom:12px;">' +
              '<strong>Practical Capstone Highlights:</strong><ul style="margin:6px 0 0;padding-left:18px;line-height:1.5;">' +
                off.capstoneBullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') +
              '</ul>' +
            '</div>' +
            '<button class="smyk1050-login-cta" onclick="window.print()">&#128424;&#65039; Print / Save Sample A4 Resume PDF</button>' +
          '</div>' +
          '<div class="smyk1050-card"><h3>How Samyak Students Get 3x More Interview Calls</h3><ul style="font-size:13px;line-height:1.65;color:#334155;padding-left:18px;">' +
            (rs.callConversionChecklist || []).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') +
            '<li><strong> Offering Advantage:</strong> ' + esc(off.durationOffering) + '</li>' +
          '</ul></div>' +
        '</div>';
      }
      var p2 = ar.profile || {};
      return '<div class="smyk1050-stage-grid">' +
        '<div class="smyk1050-card"><span class="smyk1050-unlocked-ribbon">ATS Score: ' + esc(rs.atsScoreOutOf100) + ' / 100</span><h3>Your Recruiter-Ready Profile Snapshot</h3><p style="font-size:13px;color:#334155;"><strong>' + esc(p2.headline) + '</strong><br>Skills: ' + esc((p2.skills || []).join(' • ')) + '<br>Earned Badges: ' + esc((p2.earnedBadges || []).join(', ') || 'Complete a Mock Test to add badge') + '</p><button class="smyk1050-login-cta" onclick="window.print()">Print / Save A4 Professional Resume PDF</button></div>' +
        '<div class="smyk1050-card"><h3>How to Get 3x More Interview Calls</h3><ul style="font-size:13px;line-height:1.6;color:#334155;padding-left:18px;">' + (rs.callConversionChecklist || []).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div>' +
      '</div>';
    }

    if (t === 'INTERVIEW') {
      if (!unlocked || !ar) {
        return '<div class="smyk1050-card"><span class="smyk1050-lock-ribbon">&#128274; Authorized Student Login Locked</span><h3>HR Screening Simulator, Soft-Skill Drills &amp; Salary Scripts</h3><p style="color:#475569;font-size:13.5px;">Practice real HR &amp; technical questions with word-for-word high-converting scripts.</p><button class="smyk1050-login-cta" onclick="window.smyk1050OpenLoginModal()">Unlock Interview Arena &rarr;</button></div>';
      }
      var drills = (ar.interviewAndSoftSkillDrills || []).slice();
      if (isSampleMode && off.interviewQa) {
        drills.unshift(off.interviewQa);
      }
      return '<div class="smyk1050-stage-grid">' + drills.map(function (d, idx) {
        return '<div class="smyk1050-card"' + (isSampleMode && idx === 0 ? ' style="border:2px solid #2563eb;"' : '') + '><span class="smyk1050-unlocked-ribbon">' + esc(d.category) + '</span><h3 style="font-size:15px;">' + esc(d.prompt) + '</h3><p style="font-size:12.5px;color:#475569;"><strong>Framework:</strong> ' + esc(d.winningFramework) + '</p><div style="background:#f8fafc;border-left:3px solid #2563eb;padding:9px 11px;font-size:12.5px;border-radius:6px;"><strong>Winning Script for ' + esc(isSampleMode ? STATE.sampleStudentName : 'You') + ':</strong> ' + esc(d.sampleScript) + '</div></div>';
      }).join('') + '</div>';
    }

    if (t === 'MOCKS') {
      var listM = (sc && sc.mockTestsCatalog) || [];
      return '<div class="smyk1050-stage-grid">' + listM.map(function (m) {
        return '<div class="smyk1050-card">' +
          (unlocked ? '<span class="smyk1050-unlocked-ribbon">+' + esc(m.xpReward) + ' XP &bull; Badge Eligible</span>' : '<span class="smyk1050-lock-ribbon">&#128274; Student ID Required</span>') +
          '<h3 style="font-size:15px;margin:4px 0 8px;">' + esc(m.title) + '</h3>' +
          '<div style="font-size:12.5px;color:#475569;margin-bottom:12px;">Track: <strong>' + esc(m.track) + '</strong> &bull; ' + esc(m.durationMins) + ' Mins &bull; Badge: <strong>' + esc(m.badgeAwarded) + '</strong></div>' +
          '<button type="button" class="smyk1050-login-cta" onclick="' + (unlocked ? ('window.smyk1050RunQuickMock(\'' + esc(m.testId) + '\')') : 'window.smyk1050OpenLoginModal()') + '">' + (unlocked ? 'Start Interactive Mock Test &rarr;' : 'Verify Student ID to Take Test &rarr;') + '</button>' +
        '</div>';
      }).join('') + '</div>';
    }

    if (t === 'BYTES') {
      var bytes = (unlocked && ar && ar.fullKnowledgeBytes) ? ar.fullKnowledgeBytes : ((sc && sc.knowledgeBytesPreview) || []);
      var trends = (sc && sc.industryTrends) || [];
      return '<div class="smyk1050-stage-grid">' +
        bytes.map(function (kb) {
          return '<div class="smyk1050-card">' +
            (unlocked ? '<span class="smyk1050-unlocked-ribbon">&#9889; ' + esc(kb.readMins) + '-Min Byte &bull; +' + esc(kb.xpReward) + ' XP</span>' : '<span class="smyk1050-lock-ribbon">&#128274; Teaser (Login for Full Playbook)</span>') +
            '<h3 style="font-size:15px;margin:4px 0 8px;">' + esc(kb.title) + '</h3>' +
            '<p style="font-size:12.8px;color:#334155;line-height:1.55;">' + esc(unlocked ? (kb.alumniFullGuide || kb.fullGuide) : kb.previewText) + '</p>' +
            (!unlocked ? '<button class="smyk1050-login-cta" style="font-size:12px;padding:7px 13px;" onclick="window.smyk1050OpenLoginModal()">Read Full 3-Min Playbook &rarr;</button>' : '') +
          '</div>';
        }).join('') +
        trends.map(function (tr) {
          return '<div class="smyk1050-card" style="background:#f8fafc;"><span class="smyk1050-unlocked-ribbon">2026–27 Industry Trend &bull; ' + esc(tr.demandGrowthYoY) + ' YoY</span><h3 style="font-size:14.5px;margin:4px 0;">' + esc(tr.track) + '</h3><div style="font-size:12.5px;color:#334155;">Fresher CTC: <strong>' + esc(tr.fresherCtcBand) + '</strong><br>In-Demand Stack: ' + esc((tr.hotSkills || []).join(', ')) + '</div></div>';
        }).join('') +
      '</div>';
    }

    if (t === 'LEADERBOARD') {
      var lb = ((sc && sc.leaderboardTopAlumni) || []).slice();
      if (isSampleMode) {
        lb.unshift({
          rank: '★',
          studentName: STATE.sampleStudentName + ' (' + off.stream + ')',
          branch: 'Your Active Samyak Branch',
          streakDays: 12,
          careerXp: 740,
          badgesCount: 2
        });
      }
      return '<div class="smyk1050-card"><h3 style="margin-top:0;">&#127942; Top Job-Ready Samyak Students &amp; Alumni (Streaks &amp; Career XP)</h3>' +
        lb.map(function (r, idx) {
          return '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-bottom:1px solid #f1f5f9;font-size:13px;' + (isSampleMode && idx === 0 ? 'background:#eff6ff;border-radius:10px;' : '') + '">' +
            '<div><strong>#' + esc(r.rank) + ' ' + esc(r.studentName) + '</strong> <span style="color:#64748b;">(' + esc(r.branch) + ')</span></div>' +
            '<div>&#128293; <strong>' + esc(r.streakDays) + 'd</strong> streak &bull; <strong>' + esc(r.careerXp) + ' XP</strong> &bull; ' + esc(r.badgesCount) + ' Badge(s)</div>' +
          '</div>';
        }).join('') +
      '</div>';
    }

    // Default TAB: FEED (Course-Filtered Campus Drives + Multi-Portal Jobs!)
    var mpJobs = (sc && sc.multiPortalFeaturedJobs) || [];
    if (isSampleMode && STATE.catalogJobs && STATE.catalogJobs.length) {
      var courseMatched = STATE.catalogJobs.filter(function (j) {
        return j.trackId === off.trackId;
      }).slice(0, 12).map(function (j) {
        return {
          jobId: j.jobId,
          sourcePortal: j.sourceBadge || 'Samyak Verified Campus Partner',
          roleTitle: j.title,
          company: j.company,
          city: j.city,
          ctcBand: j.salaryBand || off.ctcBand,
          skills: (j.skills && j.skills.length) ? j.skills : off.skills.slice(0, 4)
        };
      });
      if (courseMatched.length) mpJobs = courseMatched;
    }

    return '<div class="smyk1050-stage-grid">' +
      mpJobs.map(function (j) {
        return '<div class="smyk1050-card">' +
          (unlocked ? '<span class="smyk1050-unlocked-ribbon">&#9989; ' + esc(j.sourcePortal) + '</span>' : '<span class="smyk1050-lock-ribbon">&#128274; ' + esc(j.sourcePortal) + '</span>') +
          '<h3 style="font-size:15.5px;margin:4px 0 4px;">' + esc(j.roleTitle) + '</h3>' +
          '<div style="font-size:13px;font-weight:700;color:#1e40af;margin-bottom:6px;">' + esc(j.company) + ' &bull; ' + esc(j.city) + ' &bull; ' + esc(j.ctcBand) + '</div>' +
          '<div style="font-size:12px;color:#475569;margin-bottom:12px;">Skills: ' + esc((j.skills || []).join(' • ')) + '</div>' +
          (unlocked
            ? '<button class="smyk1050-login-cta" style="background:linear-gradient(135deg,#059669,#16a34a);" onclick="window.smyk1050PriorityApplyToast(\'' + esc(j.roleTitle) + '\', ' + (isSampleMode ? 'true' : 'false') + ')">1-Click Placement Cell Priority Apply &rarr;</button>'
            : '<button class="smyk1050-login-cta" onclick="window.smyk1050OpenLoginModal()">Verify Student ID to Apply &rarr;</button>') +
        '</div>';
      }).join('') +
    '</div>';
  }

  function renderRoot() {
    var root = document.getElementById('smyk1050CareerArenaRoot');
    if (!root) {
      root = document.createElement('section');
      root.id = 'smyk1050CareerArenaRoot';
      var mount = document.getElementById('smyk1050CareerOsMount');
      if (mount) {
        mount.appendChild(root);
      } else {
        var anchor = document.querySelector('main') || document.body;
        anchor.appendChild(root);
      }
    }

    if (isVaultMode) {
      if (!STATE.authorizedWs || !STATE.authorizedWs.ok) {
        root.style.maxWidth = '100%';
        root.style.margin = '0';
        root.style.padding = '0';
        root.innerHTML = renderLockedPlacementVault();
        return;
      }
      root.style.maxWidth = '1260px';
      root.style.margin = '22px auto 48px';
      root.style.padding = '0 20px';

      if (STATE.authorizedWs.actorType === 'VERIFIED_EMPLOYER') {
        var emp = STATE.authorizedWs.employer || {};
        var cands = STATE.authorizedWs.shortlistedCandidatesMasked || [];
        root.innerHTML =
          '<div class="smyk1050-hero-shell">' +
            '<div class="smyk1050-top-bar">' +
              '<div>' +
                '<div style="font-size:11.5px;font-weight:800;color:#6ee7b7;text-transform:uppercase;">Verified Hiring Partner Workspace &bull; Samyak Placement Cell</div>' +
                '<h2 style="margin:4px 0;">Welcome, ' + esc(emp.companyName) + ' (' + esc(emp.city) + ')</h2>' +
                '<div style="font-size:12.8px;color:#cbd5e1;">Pre-assessed Samyak certified talent pool &bull; Call Placement Coordinator <strong>74138.25777</strong> to line up interviews.</div>' +
              '</div>' +
              '<button type="button" class="smyk1050-tab-btn" onclick="window.smyk1050Logout()">Lock &amp; Sign Out</button>' +
            '</div>' +
          '</div>' +
          '<div class="smyk1050-stage-grid">' +
            cands.map(function (c) {
              return '<div class="smyk1050-card">' +
                '<span class="smyk1050-unlocked-ribbon">&#9989; ' + esc(c.enrolmentId) + '</span>' +
                '<h3 style="margin:4px 0;">' + esc(c.candidateMasked) + '</h3>' +
                '<div style="font-size:12.8px;color:#1e40af;font-weight:700;margin-bottom:6px;">' + esc(c.course) + ' &bull; ' + esc(c.branch) + '</div>' +
                '<div style="font-size:12px;color:#475569;margin-bottom:10px;">Skills: ' + esc((c.skills || []).join(' • ')) + '</div>' +
                '<a href="tel:+917413825777" class="smyk1050-login-cta" style="background:linear-gradient(135deg,#0052cc,#2563eb);">Request Interview Slot (74138.25777)</a>' +
              '</div>';
            }).join('') +
          '</div>';
        return;
      }
    }

    var sc = STATE.showcase || {};
    var ar = STATE.arena;
    var isStaff = Boolean(STATE.authorizedWs && STATE.authorizedWs.actorType === 'AUTHORIZED_STAFF');
    var staffObj = (isStaff && STATE.authorizedWs.staff) || {};
    var canAdminCockpit = Boolean(isStaff && staffObj.canModerateAll);
    var isSampleMode = Boolean(isStaff && STATE.staffViewMode === 'STUDENT_PREVIEW');
    var unlocked = Boolean((sc.authenticatedAlumni && (STATE.token || STATE.staffToken)) || isStaff);
    var prof = (ar && ar.profile) || sc.alumniSummary || staffObj || {};
    var off = currentSampleOffering();

    var tabs = [];
    if (canAdminCockpit && STATE.staffViewMode === 'ADMIN_COCKPIT') {
      tabs.push(['STAFF_COCKPIT', '&#128737;&#65039; Placement Cell Command Cockpit']);
    }
    tabs = tabs.concat([
      ['FEED', '&#128293; Matching Jobs & Campus Drives'],
      ['PROFILE', '&#128100; Placement Cell Profile'],
      ['RESUME', '&#128196; ATS Resume & A4 CV'],
      ['INTERVIEW', '&#127897;&#65039; Course Interview Scripts'],
      ['MOCKS', '&#129504; Mock Tests & Skill Badges'],
      ['BYTES', '&#9889; 3-Min Bytes & CTC Trends'],
      ['LEADERBOARD', '&#127942; Streaks & Career XP']
    ]);

    var headingText = unlocked
      ? (isSampleMode
          ? ('Welcome, ' + esc(STATE.sampleStudentName) + ' — ' + esc(off.stream) + ' Career Portal')
          : ('Authorized Session: ' + esc(prof.studentName || prof.staffName || 'Verified Member')))
      : 'Samyak 7-Studio Alumni Career &amp; Placement Super-OS';

    var subText = unlocked
      ? (isSampleMode
          ? ('Course Enrolled: ' + esc(off.courseTitle) + ' &bull; Connected to 3,179+ Samyak Employers')
          : (isStaff ? ('Authorized Placement Cell Admin (' + esc(staffObj.email || '') + ')') : ('Synced with Girish Goyal\'s Placement Cell &bull; Student ID: ' + esc(prof.enrolmentId))))
      : 'Enrolled Samyak students &amp; alumni can verify their Student ID + 10-digit registered mobile to unlock all 7 studios, or enter our dedicated Authorized Placement Vault.';

    root.innerHTML =
      (isSampleMode ? renderStaffSampleSimulatorBanner(staffObj) : '') +
      '<div class="smyk1050-hero-shell">' +
        '<div class="smyk1050-top-bar">' +
          '<div>' +
            '<div style="font-size:11.5px;font-weight:800;letter-spacing:0.06em;color:#93c5fd;text-transform:uppercase;">Samyak Placement &amp; Career Super-OS &bull; 3,179 Employers Connected</div>' +
            '<h2 style="margin:4px 0 4px;font-size:22px;font-weight:900;">' + headingText + '</h2>' +
            '<div style="font-size:12.8px;color:#cbd5e1;">' + subText + '</div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
            (canAdminCockpit
              ? ('<button type="button" class="smyk1050-mode-toggle" onclick="window.smyk1050ToggleStaffMode()">' +
                   (STATE.staffViewMode === 'STUDENT_PREVIEW' ? '&#128737;&#65039; Switch to Admin Placement Cockpit' : '&#127891; Switch to &lt;Student Name&gt; Sample View') +
                 '</button>')
              : '') +
            (unlocked
              ? ('<span class="smyk1050-streak-pill">&#128293; ' + esc(isSampleMode ? 12 : ((ar && ar.profile && ar.profile.streakDays) || 1)) + 'd Streak &bull; ' + esc(isSampleMode ? 740 : ((ar && ar.profile && ar.profile.careerXp) || 150)) + ' XP</span>' +
                 '<button type="button" class="smyk1050-tab-btn" onclick="window.smyk1050Logout()">Lock &amp; Sign Out</button>')
              : ('<button type="button" class="smyk1050-login-cta" onclick="window.smyk1050OpenLoginModal()">&#127891; Verify Student ID (Unlock 7 Studios)</button>' +
                 '<a href="https://placements.samyakinfotech.com" class="smyk1050-tab-btn" style="text-decoration:none;">&#128274; Open Placement Vault &nearr;</a>')) +
          '</div>' +
        '</div>' +
        '<div class="smyk1050-nav-tabs">' +
          tabs.map(function (tb) {
            return '<button type="button" class="smyk1050-tab-btn' + (STATE.activeTab === tb[0] ? ' active' : '') + '" onclick="window.smyk1050SwitchTab(\'' + tb[0] + '\')">' + tb[1] + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      renderTabBody(sc, ar, unlocked, isSampleMode);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadShowcaseAndArena);
  } else {
    loadShowcaseAndArena();
  }
})();
