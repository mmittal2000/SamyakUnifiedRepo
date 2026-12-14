/**
 * SAMYAK ONE PORTAL — SmartDropdownAndPartnerFormsService.js (v26.9.0-ORDER-INDEPENDENT)
 * ======================================================================================
 * Canonical, standalone, load-order-independent service module (works identically at
 * #1 VERY TOP, MIDDLE, or BOTTOM of the Apps Script project; zero Z/ZZ/ZZZ bottom-order
 * patch dependencies, zero doGet() wrapper chains, zero V8 hoisting self-recursion, and
 * zero template backticks).
 *
 * Core Capabilities:
 *  1. Strict 177-Course Standard List Everywhere (Zero Free Typing for Everyone):
 *     - Restricts all Course inputs & dropdowns across New Admission, Multi-Course rows,
 *       Due Fees, Leads, Classroom, Placement, Hiring, Student Sheet, and Corrections
 *       strictly to Samyak's 177 official 2026 courses.
 *     - Smart 2-3 character & legacy alias matching ("bas", "Computer Basics",
 *       "Basic Computers", "Tally + GST", "RS-CIT", "SEO") resolves directly to the
 *       canonical 2026 course and exact Non-Metro / Metro fees (e.g., Basic Computer &
 *       MS Office -> Rs. 3,500 Non-Metro at Aalo | Rs. 4,375 Metro, eliminating the
 *       Rs. 4,500 / Rs. 5,625 NIELIT ECC collision).
 *  2. Universal Text-Box Dropdowns (Type 2-3 Characters & Select; Zero Free Text Except Faculty):
 *     - Renders every <select> and categorical dropdown <input> across the entire portal
 *       as a sleek searchable text box where typing 2-3 characters filters applicable
 *       options for immediate selection.
 *     - Enforces synchronous pre-click & blur validation so zero free-text writing can
 *       ever be entered or submitted in ANY dropdown by ANY user (including Partners) —
 *       EXCEPT Faculty / Trainer Name fields, which retain 2-3 character suggestions
 *       plus unrestricted custom trainer typing.
 *  3. Partner Branch Zero-Halt Form Flow:
 *     - Seeds Partner branch staff dropdowns with active Partner branch staff + Partner
 *       Owner + "Branch Manager / Partner Desk" so strict selection never deadlocks.
 *     - Hides Brand-Owned fee-policy restriction banners on Partner branches and never
 *       halts Partner Step 3 -> Step 4 or submission on installment due-date caps,
 *       placeholder receipt serials, or missing non-cash screenshots/UTRs.
 */

var SMYK_STRICT_DROPDOWN_SVC_VERSION_V269 = 'v26.9.0-ORDER-INDEPENDENT';
var SMYK_PORTAL_HUB_ID_V269 = '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY';
var SMYK_SMART_COURSE_MASTER_ID_V269 = '1iekh2TzXK7b1MWh3PpyiuJjWcjNbaDN0J5pTI_2U6N4';

var SMYK_CANONICAL_177_COURSES_V269 = [["3D Jewellery CAD Design (Rhino 3D & Matrix)", 38000, 47500, "Design, Video & 3D", "Rhino 3D / Computerized Jewellery Designing Course|SMYK-156"], ["ADCA — Advanced Diploma in Computer Applications", 120000, 150000, "Programming & App Dev", "ADCA — Advanced Diploma in Computer Application|ADCA|ADCA - Advanced Diploma in Computer Application|ADCA/ADCS"], ["ADCE — Advanced Diploma in Civil CAD, Revit BIM & Structural Design", 120000, 150000, "CAD, Civil & Interior", "ADCE — Advanced Diploma In Civil Engineering|ADCE|Advanced Diploma In Civil Engineering"], ["ADCHN — Advanced Diploma in Hardware, CCNA & Cloud Networking", 120000, 150000, "Networking, Cloud & Cyber", "ADCHN — Advanced Diploma in Computer Hardware and Networking|ADCHN|ADCHN - Advanced Diploma in Computer Hardware and Networking"], ["ADDA PLUS — Data & Business Analytics + GenAI Diploma (13 Months)", 126000, 157500, "Data, Excel & AI", "ADDA + Generative AI Bootcamp PLUS|ADDA-PLUS"], ["ADDA — Advanced Diploma in Data & Business Analytics", 120000, 150000, "Data, Excel & AI", "ADDA — Advanced Diploma in Data ( Business ) Analytics Course|ADDA|ADDA - Advanced Diploma in Data ( Business ) Analytics Course"], ["ADEH — Advanced Diploma in Cyber Security & Ethical Hacking", 120000, 150000, "Networking, Cloud & Cyber", "ADEH — Advanced Diploma In Ethical Hacking|ADEH|ADEH - Advanced Diploma In Ethical Hacking"], ["ADID — Advanced Diploma in Interior Design & 3D Visualization", 120000, 150000, "CAD, Civil & Interior", "ADID — Advanced Diploma In Interior Design|ADID|ADID - Advanced Diploma In Interior Design"], ["ADJD — Advanced Diploma in 3D CAD Jewellery Design", 120000, 150000, "Design, Video & 3D", "ADJD — Advanced Diploma In Jewellery Design|ADJD|ADJD - Diploma In Jewellery Design"], ["Adobe After Effects (Motion Graphics & VFX)", 25000, 31250, "Design, Video & 3D", "Adobe After Effect - Visual Effects|SMYK-126|After Effects|VFX"], ["Adobe Illustrator", 10000, 12500, "Design, Video & 3D", "Adobe Illustrator Advanced Course|SMYK-053"], ["Adobe InDesign Editorial, Magazine & Book Layout Design", 14500, 18125, "Design, Video & 3D", "SMYK-054"], ["Adobe Photoshop", 5000, 6250, "Design, Video & 3D", "PhotoShop Advanced Course|SMYK-050|Photoshop|PhotoShop Advanced"], ["Adobe Premiere Pro Video Editing", 25000, 31250, "Design, Video & 3D", "Adobe Premier Pro - Video Editing|SMYK-124|Adobe Premiere Pro|Premiere Pro|Video Editing"], ["Advanced Data Analytics, Power BI, Python & GenAI (PLUS)", 52500, 65625, "Data, Excel & AI", "Diploma in Data Analytics Advanced With AI PLUS|SMYK-043-PLUS"], ["Advanced Diploma in Data Analytics, Power BI & Python", 50000, 62500, "Data, Excel & AI", "Diploma in Data Analytics or Analysis( Advanced )|SMYK-043"], ["Advanced Excel, Power BI & AI MIS Automation (PLUS)", 14500, 18125, "Data, Excel & AI", "Advanced Excel + VBA Macros PLUS|SMYK-028-PLUS"], ["Advanced Java (J2EE, JSP & Servlets)", 10700, 13375, "Programming & App Dev", "Advanced Java (J2EE)|SMYK-100"], ["Advanced MS Excel & MIS Formulas", 3000, 3750, "Data, Excel & AI", "Advanced Excel|SMYK-028|Adv Excel|MIS Excel"], ["Advanced Performance Marketing, GA4 & AI Automation", 22500, 30000, "Digital Marketing & E-Com", "Google Certified Digital Marketing (4-5 Months)|SMYK-074"], ["Advanced Python & Django Framework", 17500, 21875, "Data, Excel & AI", "Advanced Python - Django Framework|SMYK-094"], ["ADWDD — Advanced Diploma in Web Design & Full-Stack Development", 100000, 125000, "Web & Full Stack", "ADWDD — Advanced Diploma in Web Development and Design|ADWDD|ADWDD - Advanced Diploma in Web Development and Design"], ["Angular & TypeScript Single-Page Web Application Development", 25000, 31250, "Web & Full Stack", "SMYK-077"], ["ANSYS Finite Element Analysis (FEA) & CFD Simulation", 54500, 68125, "CAD, Civil & Interior", "SMYK-220"], ["APDS — Advanced Programme in Data Science & AI", 120000, 150000, "Data, Excel & AI", "APDS — Advanced Programme in Data Science|APDS|APDS - Advanced Programme in Data Science"], ["Artificial Intelligence (AI) Foundations", 17700, 22125, "Data, Excel & AI", "AI - Artificial Intelligence|SMYK-090|Artificial Intelligency|AI|Artificial Intelligence"], ["AutoCAD (2D & 3D)", 8500, 10625, "CAD, Civil & Interior", "CAD / CAM|SMYK-107|AutoCAD|Autocad|Auto CAD|Mechanical CAD|Civil CAD"], ["AutoCAD + 3ds Max + V-Ray Interior Design Combo (PLUS)", 25500, 31875, "CAD, Civil & Interior", "AutoCAD + 3ds Max + V-Ray Interior PLUS|SMYK-110-PLUS"], ["AutoCAD 2D/3D + Revit Architecture BIM Combo (PLUS)", 24500, 30625, "CAD, Civil & Interior", "AutoCAD + Revit Architecture BIM PLUS|SMYK-107-PLUS"], ["Autodesk 3ds Max (3D Interior & Architecture)", 13000, 16250, "CAD, Civil & Interior", "3Ds Max For Interior & Architecture Designing|SMYK-108|3Ds Max|3D Studio Max"], ["Autodesk ArtCAM (2D/3D CNC Router & Wood Design)", 25000, 31250, "CAD, Civil & Interior", "ArtCAM|SMYK-231"], ["Autodesk Civil 3D Land Survey, Grading & Highway BIM", 35500, 44375, "CAD, Civil & Interior", "SMYK-232"], ["Autodesk Fusion 360 Cloud 3D CAD, CAM & 3D Printing", 35000, 43750, "CAD, Civil & Interior", "SMYK-222"], ["Autodesk Maya 3D Character Animation & VFX", 47500, 59375, "Design, Video & 3D", "SMYK-123"], ["Autodesk Revit Architecture (3D BIM)", 18500, 23125, "CAD, Civil & Interior", "Revit Architecture|SMYK-152"], ["AWS, Azure & DevOps Cloud Computing", 21000, 26250, "Networking, Cloud & Cyber", "OpenStack / AWS Cloud / Azure|SMYK-190"], ["B.Com — Bachelor of Commerce (3 Years, UGC)", 46000, 57500, "Govt Exams & Degrees", "B.Com Distance / Online (UGC Entitled)|UNI-V04"], ["Basic & Advanced MS Excel Combo", 4700, 5875, "Data, Excel & AI", "Combo of Basic + Advanced Excel|SMYK-029|Basic & Adv Excel|Basic + Adv Excel|Basic and Advance Excel"], ["Basic Computer & MS Office", 3500, 4375, "Govt Exams & Degrees", "Basic Computers|SMYK-026|Computer Basics|Basic Computer|Computer Basic|Computer Fundamentals|Office Basics"], ["Basic MS Excel", 2800, 3500, "Data, Excel & AI", "Basic Excel|SMYK-027|Excel Basics"], ["BBA — Bachelor of Business Administration (3 Years, UGC)", 64000, 80000, "Govt Exams & Degrees", "BBA Distance / Online (UGC Entitled)|UNI-V02"], ["BCA — Bachelor of Computer Applications (3 Years, UGC)", 64000, 64000, "Govt Exams & Degrees", "VGU Distance BCA (3 Years)|UNI-V03"], ["Blender 3D Modeling, Rigging & Character Animation", 33000, 41250, "Design, Video & 3D", "SMYK-121"], ["BUSY Accounting, Inventory & GST Billing Software", 22500, 28125, "Accounting & Finance", "SMYK-255"], ["C & C++ Programming Combo", 5700, 7125, "Programming & App Dev", "C/C++ Combo (One Time Payment)|SMYK-097|C/C++|C & C++|C and C++"], ["C Programming", 3500, 4375, "Programming & App Dev", "C Programming|SMYK-095|C|C Language"], ["C# (C-Sharp) & .NET Object-Oriented Programming", 15000, 18750, "Programming & App Dev", "SMYK-145"], ["C++ Object-Oriented Programming", 3000, 3750, "Programming & App Dev", "C++ Programming|SMYK-096|C++|CPP"], ["Canva Pro & Social Media Design", 3500, 4375, "Design, Video & 3D", "Canva ( Designing Tool )|SMYK-051|Canva"], ["CAP — Certified Accounts Professional (Tally, GST & Tax)", 16500, 22500, "Accounting & Finance", "CAP ( Certified Accounts Professional)|SMYK-239|CAP|CAP ( Certified Accounts Professional )|Certified Accounts Professional"], ["Certificate Diploma in Interior Design & AutoCAD (4 Months)", 23500, 29375, "CAD, Civil & Interior", "Diploma Course in Interior Designing & Architecture (3-4 Months)|SMYK-111"], ["Chaos V-Ray Photorealistic Rendering", 9500, 11875, "CAD, Civil & Interior", "V-Ray (VeeRay)|SMYK-109"], ["CIA — Certified Industrial Accountant (Tally, GST, TDS & Audit)", 18500, 23125, "Accounting & Finance", "CIA ( Diploma in Certified Industrial Accountant )|SMYK-240|CIA|Certified Industrial Accountant|CIA Diploma"], ["Cisco CCNA (Routing & Switching)", 14500, 18125, "Networking, Cloud & Cyber", "CCNA (Global Certification) (200-120) Advanced|SMYK-089|CCNA"], ["Cisco CCNP Enterprise Core & Advanced Networking", 60000, 75000, "Networking, Cloud & Cyber", "SMYK-186|CCNP"], ["CNC & VMC Programming (G-Code & M-Code)", 25000, 31250, "CAD, Civil & Interior", "CNC Programming|SMYK-151|VMC Programming|CNC"], ["Complete Android Mobile App Development with Java Combo", 29500, 36875, "Programming & App Dev", "SMYK-103"], ["Complete Java Developer Diploma (Core + Advanced Java)", 15000, 18750, "Programming & App Dev", "Comprehensive Java (Core + Advanced Java)|SMYK-101"], ["Complete MS Excel & AI Copilot Combo (PLUS)", 6000, 7500, "Data, Excel & AI", "Combo of Basic + Advanced Excel With AI PLUS|SMYK-029-PLUS"], ["CompTIA A+ PC Hardware & Troubleshooting", 11500, 14375, "Networking, Cloud & Cyber", "A+ - Hardware Diploma|SMYK-086|A+ / Hardware|Hardware"], ["CompTIA Network+ (N+) Networking", 5900, 7375, "Networking, Cloud & Cyber", "N+ - Networking Basics|SMYK-085|N+|Networking"], ["Core Java Programming", 5900, 7375, "Programming & App Dev", "Core Java (J2SE)|SMYK-099"], ["CorelDRAW Graphic & Print Design", 5000, 6250, "Design, Video & 3D", "CorelDraw Advanced Course|SMYK-049|CorelDraw|Corel DRAW"], ["Corporate Interview, GD & Resume Preparation", 5500, 6875, "Spoken English & Abroad", "Interview Skills|SMYK-022"], ["CSI ETABS High-Rise Building Structural Analysis & Design", 39000, 48750, "CAD, Civil & Interior", "SMYK-227"], ["D5 Render AI-Assisted Real-Time Architectural Visualization", 54500, 68125, "CAD, Civil & Interior", "SMYK-226"], ["DAFA — Diploma in Corporate Finance, TallyPrime & SAP FICO", 100000, 125000, "Accounting & Finance", "DAFA — Diploma In Advanced Finance Accounting With SAP-FICO|DAFA"], ["DAM 3D — Diploma in 3D Animation, VFX & Multimedia", 120000, 150000, "Design, Video & 3D", "DAM 3D — Diploma in 3D Animation and Multimedia|DAM 3D|Animation|3D Animation"], ["Dassault CATIA V5 Automotive & Aerospace 3D Surface CAD", 35500, 44375, "CAD, Civil & Interior", "SMYK-150"], ["Data Science & Machine Learning with Python", 17700, 22125, "Data, Excel & AI", "Machine Learning (ML)|SMYK-091|Data Science|Machine Learning|ML"], ["Data Structures & Algorithms (DSA in C/C++)", 11500, 14375, "Programming & App Dev", "DSA using C (Data Structure & Algorithm )|SMYK-098"], ["DCA — Diploma in Computer Applications (6 Months)", 20000, 25000, "Govt Exams & Degrees", "Diploma in Computer Application (DCA)|SMYK-058|DCA|DCA - Diploma|Diploma in Computer Application"], ["Desktop Publishing (DTP — CorelDRAW, Photoshop & InDesign)", 10000, 12500, "Design, Video & 3D", "DTP - Desk Top Publishing ( For Publishing & Printing Work)|SMYK-048|DTP|DTP-Basic Graphics"], ["DevOps Foundations (Git, Linux, Jenkins CI/CD & Docker)", 44000, 55000, "Networking, Cloud & Cyber", "SMYK-133"], ["DFA — 1-Year Diploma in Financial Accounting & Taxation", 37500, 46875, "Accounting & Finance", "DFA ( Diploma In Financial Accounting)|SMYK-241|DFA|ADFA|ADFA/ADCA|Diploma in Financial Accounting"], ["Digital Marketing, SEO & Meta/Google Ads", 17500, 22500, "Digital Marketing & E-Com", "Google Certified Digital Marketing (3.5 to 4 Months)|SMYK-073|SEO / Digital Marketing|Digital Marketing|SEO|Google Ads|Social Media Marketing"], ["Diploma in Banking & Finance (BFSI)", 21000, 26250, "Accounting & Finance", "Diploma in Banking & Finance|SMYK-039|Banking|Banking Diploma"], ["Diploma in Data Analytics & AI Tools (PLUS)", 39000, 48750, "Data, Excel & AI", "Diploma in Data Analytics Beginner With AI PLUS|SMYK-044-PLUS"], ["Diploma in Data Analytics (Excel, SQL & BI)", 37000, 46250, "Data, Excel & AI", "Diploma in Data Analytics or Analysis ( Beginner)|SMYK-044|Data Analytics|Diploma in Data Analytics|Business Analytics"], ["Diploma in Data Science, Machine Learning & AI", 32000, 50000, "Data, Excel & AI", "Machine Learning Diploma Course|SMYK-092"], ["Diploma in Frontend Web Design & UI", 38500, 48000, "Web & Full Stack", "Web Designing Diploma Course|SMYK-065"], ["Diploma in Interior Design & 3D Architecture (6 Months)", 45500, 56875, "CAD, Civil & Interior", "Diploma Course in Interior Designing & Architecture (6 Months)|SMYK-112"], ["Diploma in IT Hardware, Networking & Cloud (CHNE)", 55000, 68750, "Networking, Cloud & Cyber", "Hardware & Networking Diploma CHNE|SMYK-087|CHNE|Hardware & Networking"], ["Diploma in MIS Reporting, Excel & SQL", 20500, 25625, "Data, Excel & AI", "Diploma in MIS and Data Analysis|SMYK-042"], ["Diploma in MIS, Excel, SQL & AI Analytics (PLUS)", 23000, 28750, "Data, Excel & AI", "Diploma in MIS and Data Analysis With AI PLUS|SMYK-042-PLUS"], ["DOAP — Diploma in Office Automation, Tally & Publishing", 22500, 28125, "Accounting & Finance", "DOAP - Diploma In Office Automation & Publishing|SMYK-057"], ["E-Commerce Management (Amazon, Flipkart & D2C)", 17500, 22500, "Digital Marketing & E-Com", "e-Commerce / ecommerce|SMYK-075"], ["English Touch Typing (Govt & Court Exams)", 2800, 3500, "Govt Exams & Degrees", "English Typing|SMYK-024|Typing"], ["Enscape Real-Time 3D Architectural Walkthrough & VR", 27500, 34375, "CAD, Civil & Interior", "SMYK-225"], ["Ethical Hacking & Cyber Security (CEH)", 14750, 18438, "Networking, Cloud & Cyber", "Ethical Hacking ( Cyber Security) - CEH Syllabus|SMYK-088"], ["Figma UI/UX Prototyping, Wireframing & Design Systems", 21000, 26250, "Design, Video & 3D", "SMYK-052"], ["Flutter Mobile App Development (Android & iOS)", 18000, 22500, "Programming & App Dev", "Flutter|SMYK-144"], ["Full-Stack Java Web Development", 16500, 25000, "Web & Full Stack", "Full Stack ( Java )|SMYK-072"], ["Full-Stack Microsoft .NET Core & C# Enterprise Development", 88000, 110000, "Web & Full Stack", "SMYK-071"], ["Full-Stack Python Web Development", 16500, 25000, "Web & Full Stack", "Full Stack ( Python & Web Design )|SMYK-068"], ["Full-Stack Python, Django, React & GenAI Diploma (PLUS)", 22500, 28125, "Web & Full Stack", "Full Stack (Python) + Smart AI PLUS|SMYK-068-PLUS"], ["Generative AI, ChatGPT & Office Productivity", 6000, 7500, "Data, Excel & AI", "Smart AI Skills for Beginners|SMYK-040"], ["German Language (Goethe A1 Beginner)", 28000, 35000, "Spoken English & Abroad", "German Language (Beginner Level) A1|SMYK-163"], ["Graphic Design Diploma (Photoshop, Illustrator, CorelDRAW & InDesign)", 20000, 30000, "Design, Video & 3D", "Graphic Designing Diploma Without AI|SMYK-047|Graphic Designing|Graphic Design|Graphic Design Diploma"], ["Graphic Design, AI Creative Tools & Adobe Cert Diploma (PLUS)", 25500, 35500, "Design, Video & 3D", "Graphic Designing Diploma With AI & Adobe PLUS|SMYK-047-PLUS"], ["GST Return Filing, E-Invoicing & E-Way Bill", 5000, 6250, "Accounting & Finance", "GST ( A certificate course Verifiable from TALLY Academy)|SMYK-035"], ["High Court & LDC Computer Efficiency Test", 10000, 12500, "Govt Exams & Degrees", "Efficiency Test|SMYK-031|Computer Proficiency Test ( CPT )|CPT"], ["Hindi Typing — KrutiDev & Mangal (Govt Exams)", 5900, 7375, "Govt Exams & Degrees", "Hindi Typing|SMYK-025"], ["HTML5 Web Foundations", 5000, 6250, "Web & Full Stack", "HTML5|SMYK-078"], ["IELTS Academic & General Preparation", 14750, 18438, "Spoken English & Abroad", "IELTS ( International English Language Testing System)|SMYK-116|IELTS"], ["Interior Design, 3ds Max & V-Ray Studio Diploma (PLUS)", 54500, 68125, "CAD, Civil & Interior", "6M Interior Design Diploma + Enscape VR PLUS|SMYK-112-PLUS"], ["Intuit QuickBooks Global Bookkeeping & US/UK Accounting", 56000, 70000, "Accounting & Finance", "SMYK-166"], ["IT Business Analyst (BRD, FRD, SRS & Agile Scrum)", 33000, 41250, "Data, Excel & AI", "SMYK-169"], ["JavaScript (ES6+)", 4800, 6000, "Web & Full Stack", "Java Script|SMYK-064|JavaScript|JS"], ["Job-Oriented Full-Stack QA & ISTQB Software Testing", 65000, 81250, "Programming & App Dev", "SMYK-147"], ["Laravel PHP Modern Full-Stack MVC Web Development", 36500, 45625, "Web & Full Stack", "SMYK-131"], ["Lumion 3D Landscape & Architectural Animation Walkthrough", 24500, 30625, "CAD, Civil & Interior", "SMYK-229"], ["Manual Software QA Testing, Jira & Live Test Cases", 25000, 31250, "Programming & App Dev", "SMYK-148"], ["Maxon ZBrush Digital 3D Sculpting & Character Design", 47500, 59375, "Design, Video & 3D", "SMYK-170|ZBrush|Zbrush"], ["MBA — Master of Business Administration (2 Years, UGC)", 61000, 76250, "Govt Exams & Degrees", "MBA Distance / Online (UGC Entitled)|UNI-V05"], ["MCA — Master of Computer Applications (2 Years, UGC)", 61000, 76250, "Govt Exams & Degrees", "MCA Distance / Online (UGC Entitled)|UNI-V06"], ["MDGAI — Master Diploma in Generative AI & Digital Skills", 150000, 187500, "Data, Excel & AI", "MDGAI — Master Diploma in Generative AI and Digital Career Skills|MDGAI"], ["MERN Full-Stack Web Development", 40000, 50000, "Web & Full Stack", "MEAN/MERN Stack Development|SMYK-084"], ["Microsoft Power BI & Interactive Dashboards", 22000, 27500, "Data, Excel & AI", "Power BI|SMYK-038"], ["Microsoft Project (MS Project) Planning, Gantt & Resource Tracking", 40000, 50000, "CAD, Civil & Interior", "SMYK-230"], ["Microsoft Windows Server & Active Directory Administration (MCSA)", 60000, 75000, "Networking, Cloud & Cyber", "SMYK-187"], ["MPDM — Master Program in AI Digital Marketing", 120000, 150000, "Digital Marketing & E-Com", "MPDM — Master Program In Digital Marketing|MPDM"], ["MS Excel VBA Macros & Workflow Automation", 14500, 18125, "Data, Excel & AI", "SMYK-165"], ["MS Office 365 (Word, Excel & PowerPoint)", 7500, 10000, "Govt Exams & Degrees", "MICROSOFT CERTIFIED MS Office|SMYK-030|MS Office|Microsoft Office|Word Excel PPT|MS Office (Word , Excel, PPT)|MOS Office"], ["MS-CIT (Maharashtra Govt. & MKCL Computer Course)", 6000, 7500, "Govt Exams & Degrees", "MS-CIT - A Course by Maharashtra Govt|SMYK-237"], ["NIELIT 'A' Level — 1.5-Year Govt. of India Advanced IT Diploma", 88000, 110000, "Govt Exams & Degrees", "SMYK-244|A Level|NIELIT A Level"], ["NIELIT 'O' Level (1-Year Govt. IT Diploma)", 40500, 50625, "Govt Exams & Degrees", "NIELIT / DOEACC O Level (1 Year)|SMYK-243|O Level|DOEACC O Level|NIELIT O Level"], ["NIELIT ACC — Awareness in Computer Concepts", 2500, 3125, "Govt Exams & Degrees", "ACC (Awareness in Computer Concepts) by NIELIT|SMYK-248|ACC|NIELIT ACC"], ["NIELIT CCC (Govt. Exam Computer Course)", 3800, 4200, "Govt Exams & Degrees", "CCC ( Course On Computer Concepts ) by NIELIT|SMYK-245|CCC|NIELIT CCC|Course on Computer Concepts"], ["NIELIT CCC Plus", 4000, 5000, "Govt Exams & Degrees", "CCC Plus by NIELIT|SMYK-246|CCC Plus|CCC+"], ["NIOS 10th / 12th Open Schooling", 21000, 26250, "Govt Exams & Degrees", "NIOS (10th or 12th) Open School|SMYK-253"], ["Node.js & Express.js Scalable REST API Development", 34000, 42500, "Web & Full Stack", "SMYK-082"], ["OET (Occupational English Test) for Healthcare Professionals", 34000, 42500, "Spoken English & Abroad", "SMYK-159"], ["Oracle Primavera P6 Project Planning", 20000, 25000, "CAD, Civil & Interior", "Primavera (Project Management Tool)|SMYK-223"], ["Personality Development & Public Confidence", 5500, 6875, "Spoken English & Abroad", "Personality Development (PD)|SMYK-020"], ["PGDCA — Post Graduate Diploma in Computer Applications", 26000, 32500, "Govt Exams & Degrees", "PGDCA (1 Year University Post Graduate Diploma)|SMYK-171"], ["PHP & MySQL Web Development", 7900, 9875, "Web & Full Stack", "Core PHP & MySQL - Web Development|SMYK-066"], ["Premiere Pro Video Editing + After Effects VFX Studio (PLUS)", 44000, 55000, "Design, Video & 3D", "Premiere Pro + After Effects Motion VFX PLUS|SMYK-126-PLUS"], ["Premiere Pro Video Editing + Photoshop Combo (PLUS)", 29500, 36875, "Design, Video & 3D", "Premiere Pro + Photoshop + Adobe Cert PLUS|SMYK-124-PLUS"], ["PTE Academic Computer-Based Test Prep", 33000, 41250, "Spoken English & Abroad", "SMYK-160"], ["Python Programming", 7500, 9500, "Data, Excel & AI", "Python|SMYK-093|Core Python"], ["R Programming for Statistical Computing & Data Science", 39000, 48750, "Data, Excel & AI", "SMYK-140"], ["React Native Cross-Platform Mobile App Development", 28500, 35625, "Programming & App Dev", "SMYK-210"], ["React.js & MongoDB Frontend Stack", 33500, 45000, "Web & Full Stack", "Full Stack ( Web Design & React JS with Mongo DB )|SMYK-070|ReactJS|React JS"], ["Red Hat Enterprise Linux (RHEL / RHCSA & RHCE) System Admin", 28500, 35625, "Networking, Cloud & Cyber", "SMYK-188"], ["RS-CFA — Rajasthan Govt. Financial Accounting Certificate", 6000, 7500, "Accounting & Finance", "RS-CFA (Rajasthan Govt & VMOU Accounting Course)|SMYK-238"], ["PCB Designing", 17700, 22125, "CAD, Civil & Interior", "SMYK-397|PCB Design|PCB Circuit Designing|pcbdesigning"], ["RS-CIT (Rajasthan Govt. & RKCL Computer Course)", 4200, 5250, "Govt Exams & Degrees", "RS-CIT - A Course by Rajasthan Govt & VMOU|SMYK-235|RS-CIT|RSCIT|RKCL"], ["RS-CIT Re-Exam", 425, 531, "Govt Exams & Degrees", "RS-CIT Re-exam|SMYK-236"], ["Salesforce Apex & Lightning Web Components (LWC) Development", 62000, 77500, "Networking, Cloud & Cyber", "SMYK-192"], ["Salesforce Certified Administrator & CRM Cloud Setup", 40000, 50000, "Networking, Cloud & Cyber", "SMYK-191"], ["SAP FICO (Finance & Controlling ERP)", 50000, 55000, "Accounting & Finance", "SAP (Systems Applications and Products in data processing) - FICO (Financial & Controlling)|SMYK-036"], ["SAP HCM (Human Capital & HR Payroll ERP)", 93000, 116250, "Accounting & Finance", "SMYK-168"], ["SAP MM (Materials Management ERP)", 55000, 60000, "Accounting & Finance", "SAP - MM|SMYK-119"], ["SAP PP (Production Planning & Manufacturing ERP)", 96000, 120000, "Accounting & Finance", "SMYK-037"], ["SAP SD (Sales, Billing & Distribution ERP)", 96000, 120000, "Accounting & Finance", "SMYK-167"], ["Selenium WebDriver Automation Testing with Java/Python", 50500, 63125, "Programming & App Dev", "SMYK-214"], ["Shopify D2C Store Creation & Dropshipping E-Commerce", 19500, 24375, "Digital Marketing & E-Com", "SMYK-128"], ["Siemens NX (Unigraphics) CAD/CAM/CAE Mold & Product Design", 25000, 31250, "CAD, Civil & Interior", "SMYK-219"], ["SketchUp 3D Interior & Space Modeling", 12500, 15625, "CAD, Civil & Interior", "Google Sketchup|SMYK-154"], ["SolidWorks 3D Mechanical CAD", 21000, 26250, "CAD, Civil & Interior", "Solidworks|SMYK-221"], ["Spoken & Written French Language — DELF A1 Beginner", 36000, 45000, "Spoken English & Abroad", "SMYK-161"], ["Spoken & Written French Language — DELF A2 Elementary", 39000, 48750, "Spoken English & Abroad", "SMYK-162"], ["Spoken & Written German Language — Goethe A2 Elementary", 53000, 66250, "Spoken English & Abroad", "SMYK-164"], ["Spoken English & Public Speaking", 5500, 8000, "Spoken English & Abroad", "English Speaking / Spoken English|SMYK-021|Spoken English|English Speaking|Public Speaking"], ["Spoken English, Personality Dev & Interview Combo (PLUS)", 11500, 15500, "Spoken English & Abroad", "Spoken English + Personality Dev + Interview PLUS|SMYK-021-PLUS"], ["SQL Database & Data Querying", 8500, 10625, "Data, Excel & AI", "SQL|SMYK-045"], ["STAAD.Pro Structural Analysis & Design", 18500, 23125, "CAD, Civil & Interior", "Staad Pro v8i Structural Designing|SMYK-153"], ["Stock Market, Technical Analysis & Price Action", 38500, 48125, "Accounting & Finance", "Stock Market (Trading Advanced)|SMYK-118|Stock Marketing|Stock Market|Share Market|Trading"], ["Tableau Visual Analytics & Executive BI Storytelling", 36500, 45625, "Data, Excel & AI", "SMYK-120"], ["TallyPrime with GST", 8850, 11063, "Accounting & Finance", "Tally Prime + GST (Tally Authorized Bengaluru Cert)|SMYK-034|Tally + GST|Tally Prime|Tally GST|Financial Tally|Tally ERP 9|tally"], ["TallyPrime, GST & Advanced Excel MIS Combo (PLUS)", 11000, 13750, "Accounting & Finance", "TallyPrime + GST + Advanced Excel PLUS|SMYK-034-PLUS|Advance Excel + Tally GST|Tally + Adv Excel|Tally GST Excel Combo"], ["TOEFL iBT Study-Abroad English Test Preparation", 33000, 41250, "Spoken English & Abroad", "SMYK-117"], ["UI/UX Design with Figma", 25000, 31250, "Web & Full Stack", "UI-UX Designing|SMYK-063"], ["Website Design (HTML, CSS, JS & Live Portfolio)", 10000, 12500, "Web & Full Stack", "Web Designing Course with Project & Logo Design|SMYK-062"], ["Wondershare Filmora Video Editing", 10000, 12500, "Design, Video & 3D", "Filmora (Video Editing)|SMYK-125"], ["WordPress Website Design", 8500, 10625, "Digital Marketing & E-Com", "WordPress- CMS Framework|SMYK-076"], ["WordPress, E-Commerce & On-Page SEO Combo (PLUS)", 13500, 16875, "Digital Marketing & E-Com", "WordPress + E-Commerce & SEO PLUS|SMYK-076-PLUS"]];
var SMYK_METRO_BRANCHES_V269 = ["DL - Delhi - Badarpur", "DL - Delhi - Dashrathpuri", "DL - Delhi - Dwarka", "DL - Delhi - GTB New", "DL - Delhi - Janakpuri", "DL - Delhi - KalkaJi", "DL - Delhi - Krishan Vihar", "DL - Delhi - Nangal Raya", "DL - Delhi - Rajouri Garden", "DL - Delhi - Rohini Sec 8", "DL - Delhi - Uttam Nagar", "DL - New Delhi - Shakarpur", "HR - Gurugram - Badshahpur", "HR - Gurugram - Manesar", "HR - Gurugram - New Colony", "HR - Gurugram - Sector-14", "HR - Gurugram - Sector-56", "MH - Mumbai - Kandivali West", "MH - Mumbai - Mira Road", "MH - Mumbai - Naigaon", "MH - Mumbai - Sion", "MH - Mumbai - Vasai Road", "MH - Pune - Chinchwad Station", "MH - Pune - FC Road", "MH - Pune - Lohegaon", "UP - Greater Noida - West"];
var SMYK_BRAND_OWNED_SEED_V269 = ["DL - Delhi - KalkaJi", "GJ - Ahmedabad - South Bopal", "GJ - Ahmedabad - Thaltej New", "MH - Pune - Lohegaon", "RJ - Dausa - Agra Road", "RJ - Jaipur - Banipark", "RJ - Jaipur - Bhankrota", "RJ - Jaipur - Brahmpuri", "RJ - Jaipur - C Scheme", "RJ - Jaipur - DCM Ajmer RD", "RJ - Jaipur - Gopalpura", "RJ - Jaipur - Hathoj", "RJ - Jaipur - Jagatpura", "RJ - Jaipur - Jhotwara", "RJ - Jaipur - Malviya Nagar", "RJ - Jaipur - Mansarovar", "RJ - Jaipur - Muhana", "RJ - Jaipur - Murlipura", "RJ - Jaipur - Niwaru Road", "RJ - Jaipur - Patrakar", "RJ - Jaipur - Pratap Nagar", "RJ - Jaipur - Raja Park", "RJ - Jaipur - Sanganer", "RJ - Jaipur - Sirsi Road", "RJ - Jaipur - Sodala", "RJ - Jaipur - Vaishali Nagar", "RJ - Jaipur - Vatika", "RJ - Jaipur - Vidhyadhar Nagar", "RJ - Kota - Borkheda", "RJ - Kota - Gumanpura", "RJ - Kota - Station Road", "RJ - Kota - Talwandi"];
var SMYK_PARTNER_STAFF_SEED_V269 = {"AP - Anantpur - Ashok Nagar": ["Alekhya Gadamsetty (Partner)", "Branch Manager / Partner Desk"], "AR - Aalo - Bazoo Gumin": ["ALO - Kensum Tasi", "Kajom (Partner)", "Branch Manager / Partner Desk"], "AS - Guwahati - Paltan Bazaar": ["GHY - Divyanshu Das", "Mr Das (Partner)", "Branch Manager / Partner Desk"], "BR - Munger - Pipal Pati Road": ["MGR - Muskan Sharma", "MGR - Vidit Jalan", "Sanjay Jalan (Partner)", "Branch Manager / Partner Desk"], "BR - Patna - Kankarbagh": ["PAT - Gautam Kumar", "Santosh Kumar (Partner)", "Branch Manager / Partner Desk"], "BR - Patna - Khazanchi Rd": ["PAT - Aashi Kumari", "PAT - Megha Roy", "PAT - Shalu Kumari", "Abhishek Arya (Partner)", "Branch Manager / Partner Desk"], "CG - Raipur - Tatibandh": ["RPR - Annu Sahu", "RPR - Vaishali Awchar", "Vikas Tandon", "Branch Manager / Partner Desk"], "DL - Delhi - Badarpur": ["DL - Zeba", "DL - Komal", "Sanjeev Kumar (Partner)", "Branch Manager / Partner Desk"], "DL - Delhi - Dashrathpuri": ["DL - Bhupinder Singh", "DL - Meenakshi Sharma", "Bhupinder Singh (Partner)", "Branch Manager / Partner Desk"], "DL - Delhi - Dwarka": ["DL - Lata Singh", "DL - Anjali Patel", "GGN - Arpita Johary", "GGN - Tulsi", "Branch Manager / Partner Desk"], "DL - Delhi - Dwarka Mode": ["Harsh\nSanskar (Partner)", "Branch Manager / Partner Desk"], "DL - Delhi - GTB": ["Ankur\nChetna (Partner)", "Branch Manager / Partner Desk"], "DL - Delhi - GTB New": ["DL - Gaurav Arora", "DL - Prince", "DL - Rizwana", "Vaibhav Arora (Partner)", "Branch Manager / Partner Desk"], "DL - Delhi - Janakpuri": ["DL - Janakpuri Desk", "DL - Madhu Singh", "Girish H (Partner)", "Branch Manager / Partner Desk"], "DL - Delhi - Krishan Vihar": ["DL - Ashish Aggarwal", "Abhishek Agrawal (Partner)", "Branch Manager / Partner Desk"], "DL - New Delhi - Shakarpur": ["Raghav (Partner)", "Branch Manager / Partner Desk"], "DL - Delhi - Nangal Raya": ["DL - Anu Chaudhary", "DL - Yukti Rajput", "Anu Chaudhary (Partner)", "Branch Manager / Partner Desk"], "DL - Delhi - Rajouri Garden": ["Rajouri Garden", "Anand Kumar (Partner)", "Branch Manager / Partner Desk"], "DL - Delhi - Rohini Sec 8": ["DL - Anuj Patheja", "DL - Mridula Jain", "DL - Shweta Dubey", "Anuj Patheja (Partner)", "Branch Manager / Partner Desk"], "DL - Delhi - Shahdara": ["Yash Jain (Partner)", "Branch Manager / Partner Desk"], "DL - Delhi - Uttam Nagar": ["DL - Meena Verma", "DL - Ajay Singh", "Ajay Kumar Singh", "Branch Manager / Partner Desk"], "DL - Nangloi - Nazafgarh RD": ["Kamaldeep (Partner)", "Branch Manager / Partner Desk"], "DL - New Delhi - Kamla Nagar": ["Rajinder Singh (Partner)", "Branch Manager / Partner Desk"], "DL - New Delhi - Shakarpur": ["DL - Pooja Sharma", "DL - Himanshu Badola", "DL - Himanshu", "Himanshu Badola (Partner)", "Branch Manager / Partner Desk"], "GJ - Ahemdabad - Maninagar": ["AMD - Amisha Vadhel", "AMD - Chirag Mundhra", "Chirag Mundhra (Partner)", "Branch Manager / Partner Desk"], "GJ - Ahmedabad - CG Road": ["AMD - Adarsh Patel", "AMD - Anshul Goad", "AMD - Ankita Parmar", "Ajay Kumar Pal (Partner)", "Branch Manager / Partner Desk"], "GJ - Ahmedabad - Navrangpura": ["AMD - Meet", "AMD - Disha Nipam Soni", "AMD - Hitansh Dhankecha", "AMD - Garima", "Meet bhatt (Partner)", "Branch Manager / Partner Desk"], "GJ - Ahmedabad - Thaltej": ["Akshay (Partner)", "Branch Manager / Partner Desk"], "GJ - Gandhinagar - Kudasan": ["GNR - Kashish Panchal", "Rajdeep (Partner)", "Branch Manager / Partner Desk"], "GJ - Rajkot - Raval Nagar": ["RJT - Darshna Parama", "Dharmik (Partner)", "Branch Manager / Partner Desk"], "GJ - Surat - Mota Varachha": ["SRT - Dhruvi", "SRT - Hiteshkumar Ishvarbhai Solanki", "SRT - Neil Patel", "Jay (Partner)", "Branch Manager / Partner Desk"], "GJ - Vadodara - Manjalpur": ["BRC - Osian Shah", "Badal Shah (Partner)", "Branch Manager / Partner Desk"], "GJ - Vadodara - Raopura": ["Nirmal Heli", "Ms. Megha (Partner)", "Branch Manager / Partner Desk"], "HP - Mandi - Padhar": ["MND - Karishma Thakur", "R. L. Bharti (Partner)", "Branch Manager / Partner Desk"], "HR - Faridabad - Sec7": ["FBD - Chanchal Sharma", "FBD - Vashnavi", "FBD - Sec7 Desk", "Praveen (Partner)", "Branch Manager / Partner Desk"], "HR - Gurugram - Badshahpur": ["GGN - Harshita Singh", "GGN - Khushi Kumari", "GGN - Chanchal", "GGN - Arpita Johary", "GGN - Tulsi", "Branch Manager / Partner Desk"], "HR - Gurugram - Manesar": ["Aman Goyal (Partner)", "Branch Manager / Partner Desk"], "HR - Gurugram - New Colony": ["Gopal G (Partner)", "Branch Manager / Partner Desk"], "HR - Gurugram - Sector-14": ["GGN - Arpita Johary", "GGN - Tulsi", "GGN - Chanchal Rajput", "GGN - Sector 14 Desk", "Branch Manager / Partner Desk"], "HR - Gurugram - Sector-31": ["Himanshi Gupta (Partner)", "Branch Manager / Partner Desk"], "HR - Gurugram - Sector-56": ["GGN - Ajay Kumar Rai", "GGN - Deepak", "Deepak (Partner)", "Branch Manager / Partner Desk"], "HR - Gurugram - Sector-66": ["Mr. Sood (Partner)", "Branch Manager / Partner Desk"], "HR - Rohtak - Model Town": ["Yashul Nehra (Partner)", "Branch Manager / Partner Desk"], "JK - Kathua - Shivpora Lane": ["KTH - Shivani Sharma", "Jitendra (Partner)", "Branch Manager / Partner Desk"], "JK - Srinagar - Chinar Bagh": ["SXR - Jehangir Ahmad", "Jan Mohammad (Partner)", "Branch Manager / Partner Desk"], "JK - Udhampur - Jamwal Market": ["UDH - Sheetal Devi", "Rahul (Partner)", "Branch Manager / Partner Desk"], "KA - Bangalore - Kengeri": ["Ravish (Partner)", "Branch Manager / Partner Desk"], "MH - Ahmednagar - Savedi": ["ANG - Ashwini Omprakash Bachha", "ANG - Ankita Parameshwar Bhavar", "Shital Waray", "Shailendra (Partner)", "Branch Manager / Partner Desk"], "MH - Akola - Yamuna Sankul": ["Pankaj (Partner)", "Branch Manager / Partner Desk"], "MH - Dhule - Sakri": ["DHL - Bhupesh Mohan Panwar", "DHL - Yogita Pandit Chavan", "Yogita Chavan\nBhupesh Pawar (Partner)", "Branch Manager / Partner Desk"], "MH - Kolhapur - Rajarampuri": ["KOP - Abhishek Alavane", "KOP - Sachi Lalwani", "KOP - Manasi Sadashiv Sarode", "KOP - Suraj Lalwani", "KOP - Yogita Sunil Kurhade", "Sooraj (Partner)", "Branch Manager / Partner Desk"], "MH - Mumbai - Bhayandar": ["Mukesh Sharma (Partner)", "Branch Manager / Partner Desk"], "MH - Mumbai - Ghatkopar": ["MUM - Bhavesh", "Bhavesh Mavanni (Partner)", "Branch Manager / Partner Desk"], "MH - Mumbai - Kandivali West": ["Branch Manager / Partner Desk"], "MH - Mumbai - Mira Road": ["MUM - Santosh Rai", "MUM - Prasanna Bandekar", "MUM - Usaid Khan", "MUM - Vikas Yadav", "Branch Manager / Partner Desk"], "MH - Mumbai - Naigaon": ["Mr Loisan (Partner)", "Branch Manager / Partner Desk"], "MH - Mumbai - Nerul East": ["MUM - Nerul East Desk", "Laxman and Abhishek (Partner)", "Branch Manager / Partner Desk"], "MH - Mumbai - Sion": ["Kunal (Partner)", "Branch Manager / Partner Desk"], "MH - Mumbai - Vasai Road": ["MUM - Loison Nazereth", "Mr Loisan (Partner)", "Branch Manager / Partner Desk"], "MH - Nagpur - Gokulpeth": ["Ali Asgar (Partner)", "Branch Manager / Partner Desk"], "MH - Nagpur - Sadar": ["Siraj Patel (Partner)", "Branch Manager / Partner Desk"], "MH - Nashik - Smaratha Nagar": ["Branch Manager / Partner Desk"], "MH - Pune - Chinchwad Station": ["PUN - Chinchwad Desk", "PUN - Ameya Bhushan Mahajan", "PUN - Bhushan Mahajan", "PUN - Kuntal Vadanglikar", "PUN - Aakansha Suresh Shinde", "Bhushan Mahajan (Partner)", "Branch Manager / Partner Desk"], "MH - Pune - FC Road": ["PUN - Nitin Ganvir", "PUN - Vaishnavi Jadhav", "PUN - Ravi Ramteke", "Ravi Ram (Partner)", "Branch Manager / Partner Desk"], "MH - Pune - Kondhwa": ["PUN - Kontam Rushikesh", "PUN - Rajanandini Anil Kothawale", "Kiran (Partner)", "Branch Manager / Partner Desk"], "MH - Satara - kesarkar peth": ["STR - Manali Mansing Chavan", "STR - Dipali Dilip More", "Mr. Preetam (Partner)", "Branch Manager / Partner Desk"], "MH - Wardha - Arvi Naka": ["Pranay Yewale (Partner)", "Branch Manager / Partner Desk"], "MH -Mumbai - Thane": ["Harsh Wardhan (Partner)", "Branch Manager / Partner Desk"], "MN - Imphal - Sangaiprou": ["IMP - Nula Pitun", "IMP - Siya Maibam", "IMP - Sangaiprou Desk", "Udoy Chand (Partner)", "Branch Manager / Partner Desk"], "MP - Bhopal - Indrapuri": ["BPL - Versha", "BPL - Neha Mehra", "Virendra Sarathey (Partner)", "Branch Manager / Partner Desk"], "MP - Bhopal - MP Nagar": ["BPL - Neha Jayswal", "Mayank Gupta (Partner)", "Branch Manager / Partner Desk"], "MP - Indore - Bhanwarkua": ["IND - Pravisha Dubey", "Tarachand Patidar (Partner)", "Branch Manager / Partner Desk"], "MP - Indore - Vijay Nagar": ["Pinki Pithrode (Partner)", "Branch Manager / Partner Desk"], "MP - Itarsi - Ayudh Nirmani": ["ITS - Neha Mehra", "Eknath Mahajan (Partner)", "Branch Manager / Partner Desk"], "MP - Jabalpur - Napier Town": ["JBP - Anshul Chawla", "JBP - Napier Town Desk", "Rishabh Chawla (Partner)", "Branch Manager / Partner Desk"], "MP - Mandsaur - BPL Chouraha": ["MDS - Lovenish Mathur", "MDS - Tina Damar", "Harshiil (Partner)", "Branch Manager / Partner Desk"], "MP - Ujjain - Freeganj": ["UJN - Rupali Panchal", "UJN - Yamini", "UJN - Harshal", "Harshiil (Partner)", "Branch Manager / Partner Desk"], "OD - Sambalpur - Modipada": ["SBP - Rishika Kumari", "SBP - Swapna Gupta", "Ranjeet Singh Shekhawat (Partner)", "Branch Manager / Partner Desk"], "PB - Dhuri - Sherpur Rd": ["DHR - Sunny Verma", "Branch Manager / Partner Desk"], "RJ - Ajmer - Vaishali Nagar": ["Mamta (Partner)", "Branch Manager / Partner Desk"], "RJ - Alwar - Manu Marg": ["Mamta yadav (Partner)", "Branch Manager / Partner Desk"], "RJ - Alwar - Scheme 3": ["Mamta yadav (Partner)", "Branch Manager / Partner Desk"], "RJ - Baran - Deendayal Park Rd": ["BRN - Chitra Nagar", "BRN - Ajay Nagar", "Ajay (Partner)", "Branch Manager / Partner Desk"], "RJ - Beawar - Chang Gate": ["Yash Verma\nKartik Gupta (Partner)", "Branch Manager / Partner Desk"], "RJ - Churu - Sardar Shahar": ["Ghanshyam Modi (Partner)", "Branch Manager / Partner Desk"], "RJ - Hanumangarh - Bypass Rd": ["HMG - Indra Singh", "HMG - Yogita", "Nitesh (Partner)", "Branch Manager / Partner Desk"], "RJ - Jaipur - Bagru": ["JP - Chandramohan Jangid", "JP - Kaushal Agarwal", "JP - Nikita Agrawal", "Kausahl Agrawal (Partner)", "Branch Manager / Partner Desk"], "RJ - Jaipur - Chomu": ["Gautam (Partner)", "Branch Manager / Partner Desk"], "RJ - Jodhpur - Kudi-Bhagtasni": ["JD - Pratibha Jain", "JD - Jinendra", "Jinendra Jain (Partner)", "Branch Manager / Partner Desk"], "RJ - Jodhpur - Ratanada": ["Branch Manager / Partner Desk"], "RJ - Kotpulti - Behror": ["Rajendra Ji (Partner)", "Branch Manager / Partner Desk"], "RJ - KuchamanCity - Mirdha Nagar": ["KCM - Ramdev Vishnoi", "KCM - Prem Vishnoi", "KCM - Meenakshi Kumawat", "Ramdev Vishnoi (Partner)", "Branch Manager / Partner Desk"], "RJ - Ladnun - Shubham Plaza": ["Branch Manager / Partner Desk"], "RJ - Ladnun - Shuham plaza": ["Irafan Ali (Partner)", "Branch Manager / Partner Desk"], "RJ - Neem Ka Thana - Abhay Colony": ["Rajendra Ji (Partner)", "Branch Manager / Partner Desk"], "RJ - Sikar - Piprali Road": ["Mamta yadav (Partner)", "Branch Manager / Partner Desk"], "RJ - Udaipur - University Road": ["Mamta Yadav (Partner)", "Branch Manager / Partner Desk"], "RJ - Udaipur -HM Sec 4": ["Mamta Yadav (Partner)", "Branch Manager / Partner Desk"], "TN - Chennai - T-Nagar": ["Jagdish (Partner)", "Branch Manager / Partner Desk"], "TN - Coimbatore - Hope College": ["CBE - Aswin", "Branch Manager / Partner Desk"], "TN - Coimbatore - RS Puram": ["CBE - Arul Selvam", "CBE - Ashly A", "Arul Selvam S (Partner)", "Branch Manager / Partner Desk"], "UK - Dehradun - Dharampur Chowk": ["GGN - Arpita Johary", "GGN - Tulsi", "DDN - Preeti Joshi", "DDN - Preeti Negi", "Branch Manager / Partner Desk"], "UP - Agra - Khandari": ["AGR - Manisha Paliwal", "AGR - Nishi Soni", "AGR - Surbhi Verma", "Chanchal Dixit (Partner)", "Branch Manager / Partner Desk"], "UP - Aligarh - Laxmi Bai Marg": ["Aaditya (Partner)", "Branch Manager / Partner Desk"], "UP - Azamgarh - Raidopur": ["AZM - Akansha", "Sourav (Partner)", "Branch Manager / Partner Desk"], "UP - Greater Noida - Alpha2": ["Ankush\nShishir (Partner)", "Branch Manager / Partner Desk"], "UP - Greater Noida - West": ["Romil Tayal (Partner)", "Branch Manager / Partner Desk"], "UP - Kanpur - Barra": ["Abhishek Singh (Partner)", "Branch Manager / Partner Desk"], "UP - Kanpur - Kakadeo": ["KNP - Shalini", "Raunak (Partner)", "Branch Manager / Partner Desk"], "UP - Lucknow - Alambagh": ["Branch Manager / Partner Desk"], "UP - Lucknow - Aliganj": ["Anuj Sachan (Partner)", "Branch Manager / Partner Desk"], "UP - Lucknow - Arjunganj": ["LKO - Prathibha", "LKO - Anushka", "Gorakh Nath Singh (Partner)", "Branch Manager / Partner Desk"], "UP - Lucknow - Gomti Nagar": ["LKO - Bhartendu Asthana", "LKO - Varsha Tiwari", "Priya Singh", "Bhartendu Asthana (Partner)", "Branch Manager / Partner Desk"], "UP - Lucknow - Hazratganj": ["LKO - Nitin Gupta", "Rahul Wadhwa (Partner)", "Branch Manager / Partner Desk"], "UP - Lucknow - Jankipuram": ["LKO - Shrasti", "LKO - Shristi Rai", "LKO - Nishi", "LKO - Nishi Choudhary", "Anurag Jain (Partner)", "Branch Manager / Partner Desk"], "UP - Lucknow - Krishna Nagar": ["LKO - Deepak Jaiswal", "LKO - Parmanshi Agarwal", "Anita Kumari (Partner)", "Branch Manager / Partner Desk"], "UP - Lucknow - LDA Colony": ["LKO - Aayushi Sharma", "Branch Manager / Partner Desk"], "UP - Lucknow - Manas City": ["Branch Manager / Partner Desk"]};

var __SMYK_COURSE_INDEX_CACHE_V269__ = null;

function smyk269_normKey_(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/[\u00A0\u200B-\u200D\uFEFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function smyk269_getCourseIndex_() {
  if (__SMYK_COURSE_INDEX_CACHE_V269__) return __SMYK_COURSE_INDEX_CACHE_V269__;
  var names = [];
  var exactMap = {};
  var aliasMap = {};
  var metroMap = {};
  var dualMap = {};
  for (var i = 0; i < SMYK_CANONICAL_177_COURSES_V269.length; i++) {
    var row = SMYK_CANONICAL_177_COURSES_V269[i];
    var name = row[0];
    var nm = Number(row[1]) || 0;
    var m = Number(row[2]) || nm;
    var dom = row[3] || '';
    var aliases = row[4] ? String(row[4]).split('|') : [];
    names.push(name);
    var nk = smyk269_normKey_(name);
    var info = { name: name, nm: nm, m: m, domain: dom, aliases: aliases };
    exactMap[nk] = info;
    aliasMap[nk] = info;
    metroMap[nk] = m;
    dualMap[nk] = { nm: nm, m: m, name: name, domain: dom };
    var dashBase = smyk269_normKey_(name.split('—')[0]);
    if (dashBase && !aliasMap[dashBase]) {
      aliasMap[dashBase] = info;
      metroMap[dashBase] = m;
    }
    for (var a = 0; a < aliases.length; a++) {
      var ak = smyk269_normKey_(aliases[a]);
      if (ak && !aliasMap[ak]) {
        aliasMap[ak] = info;
      }
      if (ak && !metroMap[ak]) {
        metroMap[ak] = m;
      }
    }
  }
  __SMYK_COURSE_INDEX_CACHE_V269__ = {
    names: names,
    exactMap: exactMap,
    aliasMap: aliasMap,
    metroMap: metroMap,
    dualMap: dualMap
  };
  return __SMYK_COURSE_INDEX_CACHE_V269__;
}

function smyk269_resolveCanonicalCourse_(rawCourse) {
  var k = smyk269_normKey_(rawCourse);
  if (!k) return null;
  var idx = smyk269_getCourseIndex_();
  if (idx.exactMap[k]) return idx.exactMap[k];
  if (idx.aliasMap[k]) return idx.aliasMap[k];
  var base = smyk269_normKey_(k.split('—')[0]);
  if (base && idx.aliasMap[base]) return idx.aliasMap[base];
  return null;
}

function smyk269_isMetroBranch_(branchName) {
  var bk = smyk269_normKey_(branchName);
  if (!bk) return false;
  for (var i = 0; i < SMYK_METRO_BRANCHES_V269.length; i++) {
    if (smyk269_normKey_(SMYK_METRO_BRANCHES_V269[i]) === bk) return true;
  }
  return /^(dl\s*-|mh\s*-\s*mumbai|mh\s*-\s*pune|mh\s*-\s*thane|ka\s*-\s*bangalore|ka\s*-\s*bengaluru|hr\s*-\s*gurugram|hr\s*-\s*faridabad|up\s*-\s*noida|up\s*-\s*ghaziabad|tg\s*-\s*hyderabad|tn\s*-\s*chennai|wb\s*-\s*kolkata)/.test(bk);
}

function smyk269_isBrandOwnedBranch_(branchName) {
  var bk = smyk269_normKey_(branchName);
  if (!bk) return false;
  try {
    if (typeof globalThis.getBrandOwnedBranchMapCached_ === 'function') {
      var liveBo = globalThis.getBrandOwnedBranchMapCached_();
      if (liveBo && typeof liveBo === 'object' && Object.keys(liveBo).length >= 10) {
        if (liveBo[bk]) return true;
        for (var k in liveBo) {
          if (Object.prototype.hasOwnProperty.call(liveBo, k) && smyk269_normKey_(k) === bk && liveBo[k]) return true;
        }
        return false;
      }
    }
  } catch (eBo) {}
  for (var i = 0; i < SMYK_BRAND_OWNED_SEED_V269.length; i++) {
    if (smyk269_normKey_(SMYK_BRAND_OWNED_SEED_V269[i]) === bk) return true;
  }
  return false;
}

function smyk269_generatePartnerAutoReceiptNo_(rawRcpt) {
  var clean = String(rawRcpt === null || rawRcpt === undefined ? '' : rawRcpt).replace(/\D/g, '');
  var blocked = { '0000': 1, '9999': 1, '1234': 1, '12345': 1, '123456': 1, '00000': 1 };
  if (clean.length >= 4 && clean.length <= 9 && !blocked[clean]) {
    return clean;
  }
  var now = new Date();
  var dd = ('0' + now.getDate()).slice(-2);
  var hh = ('0' + now.getHours()).slice(-2);
  var mm = ('0' + now.getMinutes()).slice(-2);
  var ss = ('0' + now.getSeconds()).slice(-2);
  return '8' + dd + hh + mm + ss.slice(-1);
}

function getStrictDropdownMasterBundleV269(creds) {
  if (typeof globalThis.authenticateUser_ === 'function') {
    globalThis.authenticateUser_(creds);
  }
  var cacheKey = 'SMYK_STRICT_COMBO_BUNDLE_V269';
  try {
    var cRaw = CacheService.getScriptCache().get(cacheKey);
    if (cRaw) return JSON.parse(cRaw);
  } catch (eC) {}

  var idx = smyk269_getCourseIndex_();
  var boList = SMYK_BRAND_OWNED_SEED_V269.slice();
  try {
    if (typeof globalThis.getBrandOwnedBranchMapCached_ === 'function') {
      var boMap = globalThis.getBrandOwnedBranchMapCached_();
      var dynBo = [];
      for (var bk in boMap) {
        if (Object.prototype.hasOwnProperty.call(boMap, bk) && boMap[bk]) {
          dynBo.push(typeof boMap[bk] === 'string' ? String(boMap[bk]).trim() : String(bk).trim());
        }
      }
      if (dynBo.length >= 15) boList = dynBo;
    }
  } catch (eB) {}

  var out = {
    ok: true,
    version: SMYK_STRICT_DROPDOWN_SVC_VERSION_V269,
    coursesCount: idx.names.length,
    courses: SMYK_CANONICAL_177_COURSES_V269,
    metroBranches: SMYK_METRO_BRANCHES_V269,
    brandOwnedBranches: boList,
    partnerStaffByBranch: SMYK_PARTNER_STAFF_SEED_V269
  };
  try {
    var serialized = JSON.stringify(out);
    if (serialized.length < 95000) {
      CacheService.getScriptCache().put(cacheKey, serialized, 21600);
    }
  } catch (ePut) {}
  return out;
}

function RUN_ONCE_ACTIVATE_STRICT_DROPDOWNS_V269() {
  var idx = smyk269_getCourseIndex_();
  var hubUpdated = false;
  try {
    var hub = SpreadsheetApp.openById(SMYK_PORTAL_HUB_ID_V269);
    var mdSh = hub.getSheetByName('_Master_Dropdowns');
    if (mdSh) {
      var colB = idx.names.map(function(n) { return [n]; });
      mdSh.getRange(2, 2, colB.length, 1).setValues(colB);
      var maxR = mdSh.getMaxRows();
      if (maxR > colB.length + 1) {
        var clearCount = Math.min(300, maxR - (colB.length + 1));
        if (clearCount > 0) mdSh.getRange(colB.length + 2, 2, clearCount, 1).clearContent();
      }
      hubUpdated = true;
    }
  } catch (eHub) {}

  try {
    var sc = CacheService.getScriptCache();
    sc.removeAll([
      'portal_master_lists_v134',
      'SMYK_METRO_FEE_MAP_V12',
      'SMYK_STRICT_COMBO_BUNDLE_V269',
      'SMYK_SHELL_CANON_V242',
      'SMYK_SAFE_NATIVE_SHELL_GZ_V256'
    ]);
  } catch (eRm) {}
  try {
    if (globalThis.__SMYK_V240_ISOLATE_RAM_CACHE__) globalThis.__SMYK_V240_ISOLATE_RAM_CACHE__ = {};
    if (globalThis.__SMYK_V256_SHELL_RAM__) globalThis.__SMYK_V256_SHELL_RAM__ = null;
  } catch (eRam) {}

  return {
    ok: true,
    version: SMYK_STRICT_DROPDOWN_SVC_VERSION_V269,
    standardCoursesSynced: idx.names.length,
    hubMasterDropdownsSynced: hubUpdated
  };
}

function smyk269_installComposableGlobalHook_(fnName, wrapperFactory) {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var hookRegistryKey = '__smykComposableHooksV269_' + fnName + '__';
  if (g[hookRegistryKey]) return;
  g[hookRegistryKey] = true;

  var currentFn = (typeof g[fnName] === 'function') ? g[fnName] : null;
  var wrappedCache = currentFn ? wrapperFactory(currentFn) : null;
  if (wrappedCache) wrappedCache.__isSmyk269Wrapped__ = true;

  try {
    Object.defineProperty(g, fnName, {
      configurable: true,
      enumerable: true,
      get: function() {
        return wrappedCache || currentFn;
      },
      set: function(newFn) {
        if (typeof newFn === 'function') {
          if (newFn.__isSmyk269Wrapped__) {
            wrappedCache = newFn;
          } else {
            currentFn = newFn;
            var w = wrapperFactory(newFn);
            w.__isSmyk269Wrapped__ = true;
            wrappedCache = w;
          }
        } else {
          currentFn = newFn;
          wrappedCache = null;
        }
      }
    });
  } catch (eDef) {
    if (currentFn && wrappedCache) {
      g[fnName] = wrappedCache;
    }
  }
}

smyk269_installComposableGlobalHook_('loadMasterListsCached_', function(origFn) {
  return function() {
    var res = origFn.apply(this, arguments) || {};
    var idx = smyk269_getCourseIndex_();
    res.courses = idx.names.slice();
    return res;
  };
});

smyk269_installComposableGlobalHook_('lookupMetroCourseFeeByNameV12_', function(origFn) {
  return function(courseName) {
    var hit = smyk269_resolveCanonicalCourse_(courseName);
    if (hit && hit.m > 0) return hit.m;
    return origFn.apply(this, arguments);
  };
});

smyk269_installComposableGlobalHook_('getSmartAdmissionSchema', function(origFn) {
  return function(creds) {
    var res = origFn.apply(this, arguments) || {};
    var idx = smyk269_getCourseIndex_();
    res.courses = idx.names.slice();
    var mergedMetro = res.courseMetroFees || {};
    for (var k in idx.metroMap) {
      if (Object.prototype.hasOwnProperty.call(idx.metroMap, k)) {
        mergedMetro[k] = idx.metroMap[k];
      }
    }
    res.courseMetroFees = mergedMetro;
    res.courseDualFeesV269 = SMYK_CANONICAL_177_COURSES_V269;
    res.metroBranchesV269 = SMYK_METRO_BRANCHES_V269;
    var dynBo = SMYK_BRAND_OWNED_SEED_V269.slice();
    try {
      if (typeof globalThis.getBrandOwnedBranchMapCached_ === 'function') {
        var bMap = globalThis.getBrandOwnedBranchMapCached_();
        var tmpBo = [];
        for (var bk in bMap) {
          if (Object.prototype.hasOwnProperty.call(bMap, bk) && bMap[bk]) {
            tmpBo.push(typeof bMap[bk] === 'string' ? String(bMap[bk]).trim() : String(bk).trim());
          }
        }
        if (tmpBo.length >= 15) dynBo = tmpBo;
      }
    } catch (eBoS) {}
    res.brandOwnedBranchesV269 = dynBo;
    res.partnerStaffByBranchV269 = SMYK_PARTNER_STAFF_SEED_V269;
    return res;
  };
});

smyk269_installComposableGlobalHook_('submitSmartAdmissionEntry', function(origFn) {
  return function(creds, payload) {
    payload = payload || {};
    var resolved = smyk269_resolveCanonicalCourse_(payload.course);
    if (!resolved && payload.portalOfficialCourseVerifiedV12137 === true && String(payload.course || '').trim()) {
      var tfV12137 = Number(payload.totalFees) || 0;
      resolved = { name: String(payload.course).trim(), nm: tfV12137, m: tfV12137 };
    }
    if (!resolved) {
      throw new Error('Please select a valid Course Name from the standard Samyak course list.');
    }
    payload.course = resolved.name;

    if (Array.isArray(payload.extraCourses)) {
      for (var ec = 0; ec < payload.extraCourses.length; ec++) {
        var erow = payload.extraCourses[ec];
        if (erow && erow.course) {
          var eres = smyk269_resolveCanonicalCourse_(erow.course);
          if (!eres) {
            throw new Error('Please select every additional Course Name from the standard Samyak course list.');
          }
          erow.course = eres.name;
        }
      }
    }

    var branch = String(payload.branch || '').trim();
    var isMetroBr = smyk269_isMetroBranch_(branch);
    var isPartner = branch && !smyk269_isBrandOwnedBranch_(branch);

    if (isPartner) {
      var tot = Number(payload.totalFees) || 0;
      var rec = Number(payload.feesReceived) || 0;
      if (rec > 0) {
        payload.receiptNo = smyk269_generatePartnerAutoReceiptNo_(payload.receiptNo);
      }
      var pMode = String(payload.paymentMode || 'Cash').trim().toLowerCase();
      if (rec > 0 && pMode !== 'cash' && !payload.proofBase64 && !payload.existingProofUrl && !String(payload.txnDetails || '').trim()) {
        payload.txnDetails = 'Partner Direct Collection';
      }
      var bal = Math.max(0, tot - rec);
      if (bal > 0 && !(Number(payload.inst1Amt) > 0)) {
        payload.inst1Amt = bal;
      }
      payload.metroBaseFee = isMetroBr ? resolved.m : resolved.nm;
    } else if (!payload.metroBaseFee) {
      payload.metroBaseFee = isMetroBr ? resolved.m : resolved.nm;
    }

    return origFn.call(this, creds, payload);
  };
});

smyk269_installComposableGlobalHook_('submitUnrestrictedDueFeeEntry', function(origFn) {
  return function(creds, payload) {
    payload = payload || {};
    if (String(payload.course || '').trim()) {
      var resolved = smyk269_resolveCanonicalCourse_(payload.course);
      if (!resolved && payload.portalOfficialCourseVerifiedV12137 === true) {
        resolved = { name: String(payload.course).trim() };
      }
      if (!resolved) {
        throw new Error('Please select a valid Course Name from the standard Samyak course list.');
      }
      payload.course = resolved.name;
    }
    var branch = String(payload.branch || '').trim();
    var isPartner = branch && !smyk269_isBrandOwnedBranch_(branch);
    if (isPartner) {
      var amt = Number(payload.amountReceived || payload.feesReceived) || 0;
      if (amt > 0) {
        payload.receiptNo = smyk269_generatePartnerAutoReceiptNo_(payload.receiptNo);
      }
      var pMode = String(payload.paymentMode || 'Cash').trim().toLowerCase();
      if (amt > 0 && pMode !== 'cash' && !payload.proofBase64 && !payload.existingProofUrl && !String(payload.txnDetails || '').trim()) {
        payload.txnDetails = 'Partner Direct Collection';
      }
    }
    return origFn.call(this, creds, payload);
  };
});

function smyk269_buildClientInjectionHtml_() {
  var css = [
    '<style id="smykStrictComboCssV269">',
    '#smyk253TypePop { display: none !important; visibility: hidden !important; pointer-events: none !important; }',
    '.smyk269-sr-select { position: absolute !important; width: 1px !important; height: 1px !important; padding: 0 !important; margin: -1px !important; overflow: hidden !important; clip: rect(0,0,0,0) !important; white-space: nowrap !important; border: 0 !important; opacity: 0 !important; pointer-events: none !important; }',
    '.smyk269-combo-wrap { position: relative; display: inline-flex; align-items: center; width: 100%; min-width: 0; vertical-align: middle; }',
    '.smyk269-combo-wrap.smyk269-auto-w { width: auto; min-width: 136px; max-width: 100%; }',
    '.smyk269-combo-wrap.smyk269-cell-w { width: 146px; min-width: 110px; }',
    '.smyk269-combo-in { width: 100%; box-sizing: border-box; background: #ffffff; color: #0f172a; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 8px 28px 8px 11px; font-size: 13.5px; font-weight: 500; line-height: 1.35; transition: border-color 0.14s ease, box-shadow 0.14s ease; cursor: text; }',
    '.smyk269-combo-wrap.smyk269-slim .smyk269-combo-in { padding: 4px 23px 4px 8px; font-size: 12px; border-radius: 7px; height: auto; }',
    '.smyk269-combo-wrap.smyk269-cell-w .smyk269-combo-in { padding: 3px 21px 3px 7px; font-size: 12px; height: 28px; border-radius: 5px; font-weight: 600; }',
    '.smyk269-combo-in:focus { outline: none; border-color: #2563eb !important; box-shadow: 0 0 0 3px rgba(37,99,235,0.13) !important; background: #ffffff !important; }',
    '.smyk269-combo-in[disabled] { background: #f1f5f9 !important; color: #64748b !important; cursor: not-allowed !important; }',
    '.smyk269-combo-in.smyk269-snap-warn { border-color: #f59e0b !important; box-shadow: 0 0 0 3px rgba(245,158,11,0.2) !important; }',
    '.smyk269-combo-caret { position: absolute; right: 9px; top: 50%; transform: translateY(-50%); color: #64748b; font-size: 11px; pointer-events: none; user-select: none; line-height: 1; }',
    '.smyk269-combo-wrap.smyk269-slim .smyk269-combo-caret, .smyk269-combo-wrap.smyk269-cell-w .smyk269-combo-caret { right: 6px; font-size: 10px; }',
    '#smyk269ComboPop { position: fixed; z-index: 2147483645; display: none; background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 10px; box-shadow: 0 14px 34px rgba(15,23,42,0.18); max-height: 276px; overflow-y: auto; overscroll-behavior: contain; padding: 4px; box-sizing: border-box; font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; }',
    '.smyk269-pop-hdr { padding: 5px 9px 4px; font-size: 10.5px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.03em; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #f1f5f9; margin-bottom: 3px; }',
    '.smyk269-pop-grp { padding: 6px 9px 3px; font-size: 10.5px; font-weight: 800; color: #0369a1; background: #f8fafc; border-radius: 5px; margin-top: 3px; }',
    '.smyk269-pop-item { padding: 7px 10px; border-radius: 7px; font-size: 13px; color: #0f172a; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 8px; line-height: 1.3; }',
    '.smyk269-pop-item:hover, .smyk269-pop-item.smyk269-active { background: #eff6ff; color: #1d4ed8; }',
    '.smyk269-pop-item.smyk269-selected { font-weight: 700; background: #f0fdf4; color: #15803d; }',
    '.smyk269-pop-main { flex: 1; min-width: 0; overflow-wrap: anywhere; }',
    '.smyk269-pop-sub { display: block; font-size: 11px; font-weight: 500; color: #64748b; margin-top: 1px; }',
    '.smyk269-pop-fee { flex-shrink: 0; font-size: 11.5px; font-weight: 700; color: #0f766e; background: #f0fdfa; border: 1px solid #99f6e4; padding: 2px 7px; border-radius: 999px; }',
    '.smyk269-pop-empty { padding: 10px 12px; font-size: 12.5px; color: #64748b; text-align: center; }',
    '.smyk269-tier-pills { display: inline-flex; gap: 6px; margin-bottom: 6px; }',
    '.smyk269-tier-pill { border: 1.5px solid #cbd5e1; background: #f8fafc; color: #334155; border-radius: 999px; padding: 2px 10px; font-size: 11.5px; font-weight: 700; cursor: pointer; line-height: 1.4; }',
    '.smyk269-tier-pill.active { background: #ea580c; border-color: #ea580c; color: #ffffff; }',
    '</style>'
  ].join('\n');

  var js = [
    '<script id="smykStrictComboJsV269">',
    'window.__SMYK_KEEP_INLINE_V269_SD__ = 1;',
    'if (!window.__SMYK_STRICT_COMBO_BOOTED_V269__) {',
    '  window.__SMYK_STRICT_COMBO_BOOTED_V269__ = true;',
    '  var SMYK269_COURSES = ' + JSON.stringify(SMYK_CANONICAL_177_COURSES_V269) + ';',
    '  var SMYK269_METRO_BR = ' + JSON.stringify(SMYK_METRO_BRANCHES_V269) + ';',
    '  var SMYK269_BO_BR = ' + JSON.stringify(SMYK_BRAND_OWNED_SEED_V269) + ';',
    '  var SMYK269_PARTNER_STAFF = ' + JSON.stringify(SMYK_PARTNER_STAFF_SEED_V269) + ';',
    '',
    '  function smyk269Norm(v) {',
    '    return String(v === null || v === undefined ? "" : v).replace(/[\\u00A0\\u200B-\\u200D\\uFEFF]/g, " ").replace(/\\s+/g, " ").trim().toLowerCase();',
    '  }',
    '  function smyk269Clean(v) {',
    '    return String(v === null || v === undefined ? "" : v).replace(/[\\u00A0\\u200B-\\u200D\\uFEFF]/g, " ").replace(/\\s+/g, " ").trim();',
    '  }',
    '  function smyk269FormatRs(n) {',
    '    var num = Math.round(Number(n) || 0);',
    '    return "Rs. " + num.toLocaleString("en-IN");',
    '  }',
    '',
    '  var SMYK269_IDX = (function() {',
    '    var names = [], byExact = {}, byAlias = {}, metroMap = {}, items = [];',
    '    for (var i = 0; i < SMYK269_COURSES.length; i++) {',
    '      var r = SMYK269_COURSES[i];',
    '      var nm = r[0], nonM = Number(r[1]) || 0, met = Number(r[2]) || nonM, dom = r[3] || "", alStr = r[4] || "";',
    '      var alArr = alStr ? alStr.split("|") : [];',
    '      var obj = { value: nm, label: nm, nm: nonM, m: met, domain: dom, aliases: alArr, searchBlob: smyk269Norm(nm + " " + dom + " " + alArr.join(" ")) };',
    '      names.push(nm);',
    '      items.push(obj);',
    '      var nk = smyk269Norm(nm);',
    '      byExact[nk] = obj;',
    '      byAlias[nk] = obj;',
    '      metroMap[nk] = met;',
    '      var bDash = smyk269Norm(nm.split("—")[0]);',
    '      if (bDash && !byAlias[bDash]) { byAlias[bDash] = obj; metroMap[bDash] = met; }',
    '      for (var a = 0; a < alArr.length; a++) {',
    '        var ak = smyk269Norm(alArr[a]);',
    '        if (ak && !byAlias[ak]) byAlias[ak] = obj;',
    '        if (ak && !metroMap[ak]) metroMap[ak] = met;',
    '      }',
    '    }',
    '    var metroSet = {};',
    '    for (var m = 0; m < SMYK269_METRO_BR.length; m++) metroSet[smyk269Norm(SMYK269_METRO_BR[m])] = true;',
    '    var boSet = {};',
    '    for (var b = 0; b < SMYK269_BO_BR.length; b++) boSet[smyk269Norm(SMYK269_BO_BR[b])] = true;',
    '    return { names: names, items: items, byExact: byExact, byAlias: byAlias, metroMap: metroMap, metroSet: metroSet, boSet: boSet };',
    '  })();',
    '',
    '  window.__SMYK269_COURSE_IDX__ = SMYK269_IDX;',
    '',
    '  function smyk269IsMetroBranch(br) {',
    '    var k = smyk269Norm(br);',
    '    if (!k) return false;',
    '    if (SMYK269_IDX.metroSet[k]) return true;',
    '    return /^(dl\\s*-|mh\\s*-\\s*mumbai|mh\\s*-\\s*pune|mh\\s*-\\s*thane|ka\\s*-\\s*bangalore|ka\\s*-\\s*bengaluru|hr\\s*-\\s*gurugram|hr\\s*-\\s*faridabad|up\\s*-\\s*noida|up\\s*-\\s*ghaziabad|tg\\s*-\\s*hyderabad|tn\\s*-\\s*chennai|wb\\s*-\\s*kolkata)/.test(k);',
    '  }',
    '',
    '  function smyk269IsBrandOwnedBranch(br) {',
    '    var k = smyk269Norm(br);',
    '    if (!k) return true;',
    '    if (window.state && window.state.brandOwnedMap && Object.keys(window.state.brandOwnedMap).length >= 10) {',
    '      return Boolean(window.state.brandOwnedMap[k]);',
    '    }',
    '    return Boolean(SMYK269_IDX.boSet[k]);',
    '  }',
    '',
    '  function smyk269ResolveCourse(raw) {',
    '    var k = smyk269Norm(raw);',
    '    if (!k) return null;',
    '    return SMYK269_IDX.byExact[k] || SMYK269_IDX.byAlias[k] || null;',
    '  }',
    '',
    '  function smyk269GetActiveAdmBranch() {',
    '    var el = document.getElementById("adBranch");',
    '    if (el && el.value) return smyk269Clean(el.value);',
    '    if (window.state && window.state.user && window.state.user.defaultBranch) return smyk269Clean(window.state.user.defaultBranch);',
    '    if (window.state && Array.isArray(window.state.branches) && window.state.branches.length === 1) return smyk269Clean(window.state.branches[0]);',
    '    return "";',
    '  }',
    '',
    '  function smyk269SyncGlobalCourseLists() {',
    '    try {',
    '      if (window.state) {',
    '        window.state.courses = SMYK269_IDX.names.slice();',
    '        if (window.state.admSchema) {',
    '          window.state.admSchema.courses = SMYK269_IDX.names.slice();',
    '          var mf = window.state.admSchema.courseMetroFees || {};',
    '          for (var k in SMYK269_IDX.metroMap) {',
    '            if (Object.prototype.hasOwnProperty.call(SMYK269_IDX.metroMap, k)) mf[k] = SMYK269_IDX.metroMap[k];',
    '          }',
    '          window.state.admSchema.courseMetroFees = mf;',
    '        }',
    '      }',
    '      var dl = document.getElementById("dlCourses");',
    '      if (dl && dl.getAttribute("data-smyk269-synced") !== "1") {',
    '        dl.innerHTML = SMYK269_IDX.names.map(function(c) {',
    '          var esc = c.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");',
    '          return "<option value=\\"" + esc + "\\">";',
    '        }).join("");',
    '        dl.setAttribute("data-smyk269-synced", "1");',
    '      }',
    '    } catch (eSync) {}',
    '  }',
    '',
    '  /* ---- Dual-Tier (Metro / Non-Metro) Fee & Partner Banner Sync on Step 3 ---- */',
    '  var _smyk269ManualTierOverride = null;',
    '  var _smyk269LastBranchForTier = "";',
    '',
    '  function smyk269EnsureTierPillsAndSyncFee(forceRecalcNet) {',
    '    var crsEl = document.getElementById("adCourse");',
    '    var baseEl = document.getElementById("adMetroBaseFee");',
    '    var hintEl = document.getElementById("adMetroFeeHintV12");',
    '    if (!crsEl || !baseEl) return;',
    '',
    '    var br = smyk269GetActiveAdmBranch();',
    '    if (br !== _smyk269LastBranchForTier) {',
    '      _smyk269LastBranchForTier = br;',
    '      _smyk269ManualTierOverride = null;',
    '    }',
    '    var isMetro = (_smyk269ManualTierOverride !== null) ? (_smyk269ManualTierOverride === "METRO") : smyk269IsMetroBranch(br);',
    '    var isPartner = br ? !smyk269IsBrandOwnedBranch(br) : false;',
    '',
    '    var pane3 = document.getElementById("admStepPane3");',
    '    if (pane3) {',
    '      var scopeContainer = pane3.parentElement || pane3;',
    '      var banners = scopeContainer.querySelectorAll("div");',
    '      for (var bi = 0; bi < banners.length; bi++) {',
    '        var btxt = banners[bi].textContent || "";',
    '        if (banners[bi].id !== "admStepPane3" && !banners[bi].contains(crsEl) && (btxt.indexOf("mandatory before 4th class") !== -1 || btxt.indexOf("DOJ Special Approval") !== -1)) {',
    '          banners[bi].style.display = isPartner ? "none" : "";',
    '        }',
    '      }',
    '    }',
    '',
    '    var wrapDiv = baseEl.parentElement;',
    '    if (wrapDiv) {',
    '      var lbl = wrapDiv.querySelector("label");',
    '      if (lbl) lbl.textContent = isMetro ? "Standard Metro Course Fee (Rs.) *" : "Standard Non-Metro Course Fee (Rs.) *";',
    '      var existingOtherPills = wrapDiv.querySelectorAll("button, span");',
    '      var hasExternalPills = false;',
    '      for (var ep = 0; ep < existingOtherPills.length; ep++) {',
    '        var pt = smyk269Clean(existingOtherPills[ep].textContent);',
    '        if (!existingOtherPills[ep].classList.contains("smyk269-tier-pill") && (pt === "Metro" || pt === "Non-Metro")) {',
    '          hasExternalPills = true;',
    '          existingOtherPills[ep].onclick = (function(tMode) {',
    '            return function() { _smyk269ManualTierOverride = tMode; smyk269EnsureTierPillsAndSyncFee(true); };',
    '          })(pt === "Metro" ? "METRO" : "NON_METRO");',
    '        }',
    '      }',
    '      var pillBox = document.getElementById("smyk269TierPills");',
    '      if (!hasExternalPills && !pillBox) {',
    '        pillBox = document.createElement("div");',
    '        pillBox.id = "smyk269TierPills";',
    '        pillBox.className = "smyk269-tier-pills";',
    '        pillBox.innerHTML = "<button type=\\"button\\" class=\\"smyk269-tier-pill\\" data-tier=\\"METRO\\">Metro</button><button type=\\"button\\" class=\\"smyk269-tier-pill\\" data-tier=\\"NON_METRO\\">Non-Metro</button>";',
    '        baseEl.parentNode.insertBefore(pillBox, baseEl);',
    '        var btns = pillBox.querySelectorAll("button");',
    '        for (var bIdx = 0; bIdx < btns.length; bIdx++) {',
    '          btns[bIdx].addEventListener("click", function(ev) {',
    '            _smyk269ManualTierOverride = ev.currentTarget.getAttribute("data-tier");',
    '            smyk269EnsureTierPillsAndSyncFee(true);',
    '          });',
    '        }',
    '      }',
    '      if (pillBox) {',
    '        var pbs = pillBox.querySelectorAll(".smyk269-tier-pill");',
    '        for (var pj = 0; pj < pbs.length; pj++) {',
    '          var tAttr = pbs[pj].getAttribute("data-tier");',
    '          pbs[pj].className = "smyk269-tier-pill" + (((tAttr === "METRO" && isMetro) || (tAttr === "NON_METRO" && !isMetro)) ? " active" : "");',
    '        }',
    '      }',
    '    }',
    '',
    '    var hit = smyk269ResolveCourse(crsEl.value);',
    '    if (hit) {',
    '      if (crsEl.value !== hit.label) crsEl.value = hit.label;',
    '      crsEl.dataset.smyk269Valid = hit.label;',
    '      var appliedFee = isMetro ? hit.m : hit.nm;',
    '      baseEl.value = appliedFee;',
    '      var shortCity = br ? smyk269Clean(br.split("-")[1] || br) : (isMetro ? "Metro" : "Non-Metro");',
    '      if (hintEl) {',
    '        hintEl.style.color = "#15803d";',
    '        hintEl.textContent = (isMetro ? "Metro" : "Non-Metro") + " fee applied (" + shortCity + "): " + smyk269FormatRs(appliedFee) + " [Metro " + smyk269FormatRs(hit.m) + " | Non-Metro " + smyk269FormatRs(hit.nm) + "]";',
    '      }',
    '      if (forceRecalcNet !== false && typeof window.recalcAdmMetroDiscountV12 === "function") {',
    '        window.recalcAdmMetroDiscountV12();',
    '      }',
    '      if (isPartner) {',
    '        var warnEl = document.getElementById("adSilentDiscWarnV12");',
    '        if (warnEl) warnEl.style.display = "none";',
    '      }',
    '    }',
    '  }',
    '',
    '  function smyk269EnrichPartnerStaffSelects(branchVal) {',
    '    var br = smyk269Clean(branchVal || smyk269GetActiveAdmBranch());',
    '    if (!br || smyk269IsBrandOwnedBranch(br)) return;',
    '    var extras = (SMYK269_PARTNER_STAFF[br] || []).slice();',
    '    if (window.state && window.state.user && window.state.user.staffName) {',
    '      var uName = smyk269Clean(window.state.user.staffName);',
    '      if (uName && extras.indexOf(uName) === -1) extras.unshift(uName);',
    '    }',
    '    if (extras.indexOf("Branch Manager / Partner Desk") === -1) extras.push("Branch Manager / Partner Desk");',
    '    var staffSelIds = ["adMainC", "adHelpC", "adTele", "adCollBy", "dfFront"];',
    '    for (var s = 0; s < staffSelIds.length; s++) {',
    '      var sel = document.getElementById(staffSelIds[s]);',
    '      if (!sel || sel.tagName !== "SELECT") continue;',
    '      var existingMap = {};',
    '      for (var o = 0; o < sel.options.length; o++) {',
    '        existingMap[smyk269Norm(sel.options[o].value)] = true;',
    '      }',
    '      for (var e = extras.length - 1; e >= 0; e--) {',
    '        var ex = extras[e];',
    '        if (ex && !existingMap[smyk269Norm(ex)]) {',
    '          var opt = document.createElement("option");',
    '          opt.value = ex;',
    '          opt.textContent = ex;',
    '          if (sel.options.length > 0 && sel.options[0].value === "") {',
    '            sel.insertBefore(opt, sel.options[1] || null);',
    '          } else {',
    '            sel.insertBefore(opt, sel.options[0] || null);',
    '          }',
    '        }',
    '      }',
    '      if (staffSelIds[s] === "adCollBy" && !sel.value && extras.length > 0) {',
    '        sel.value = extras[0];',
    '      }',
    '      if (sel.__smyk269SyncDisplay__) sel.__smyk269SyncDisplay__();',
    '    }',
    '  }',
    '',
    '  /* ---- Field Classification: ONLY Faculty Name Allows Free Text ---- */',
    '  var SMYK269_FACULTY_IDS = { "adFac1": 1, "adFac2": 1, "fcbFacultyCode": 1 };',
    '  var SMYK269_FREE_NOTE_LISTS = { "dlStudentFeedbackV172": 1, "fcTopicDatalist": 1, "plEvCompList": 1 };',
    '  var SMYK269_COURSE_IDS = {',
    '    "adCourse": 1, "dfCourse": 1, "nlCourse": 1, "fcbCourse": 1, "wizCourseInput": 1,',
    '    "fclCourse": 1, "fcnCourse": 1, "v14LdCourse": 1, "v14MgCourse": 1, "v14RqCourse": 1,',
    '    "sh148NwCrs": 1, "mp193OppCourse": 1, "plDeskCrsV146": 1',
    '  };',
    '  var SMYK269_STAFF_STRICT_IDS = { "adMainC": 1, "adHelpC": 1, "adTele": 1, "adCollBy": 1, "dfFront": 1 };',
    '',
    '  function smyk269ClassifyInput(inp) {',
    '    if (!inp || inp.tagName !== "INPUT") return null;',
    '    var t = (inp.getAttribute("type") || "text").toLowerCase();',
    '    if (t !== "text" && t !== "search" && t !== "") return null;',
    '    var id = inp.id || "";',
    '    var origList = inp.getAttribute("data-smyk269-orig-list") || inp.getAttribute("list") || "";',
    '    var ph = (inp.getAttribute("placeholder") || "").toLowerCase();',
    '    var cls = inp.className || "";',
    '',
    '    if (cls.indexOf("smyk269-combo-in") !== -1) return null;',
    '',
    '    /* 1. Faculty / Trainer inputs -> Free text ALLOWED + 2-3 char trainer suggestions */',
    '    if (SMYK269_FACULTY_IDS[id] || origList === "dlFaculties" || origList === "dlFacultiesScopedV134" || /faculty|trainer|teacher/i.test(id) || (/trainer|teacher|faculty/.test(ph) && id !== "cfNewVal")) {',
    '      return { kind: "FACULTY", allowFreeText: true, origList: origList || "dlFacultiesScopedV134" };',
    '    }',
    '',
    '    /* 2. Corrections dynamic #cfNewVal input */',
    '    if (id === "cfNewVal") {',
    '      var fSel = document.getElementById("cfFieldSel");',
    '      var fKey = fSel ? smyk269Norm(fSel.value) : "";',
    '      if (!fKey) return null;',
    '      if (fKey.indexOf("faculty") !== -1 || fKey.indexOf("trainer") !== -1) {',
    '        return { kind: "FACULTY", allowFreeText: true, origList: "dlFaculties" };',
    '      }',
    '      if (fKey === "course" || (fKey.indexOf("course") !== -1 && fKey.indexOf("type") === -1 && fKey.indexOf("pct") === -1)) {',
    '        return { kind: "COURSE", allowFreeText: false, origList: "dlCourses" };',
    '      }',
    '      if (window.corrState && Array.isArray(window.corrState.activeMasterOptions) && window.corrState.activeMasterOptions.length > 0) {',
    '        return { kind: "CORR_MASTER", allowFreeText: false, origList: "" };',
    '      }',
    '      return null;',
    '    }',
    '',
    '    /* 3. Course inputs (including Multi-Course extra rows & filter library) */',
    '    var isFilterLibrary = origList === "dlCourses" && ph.indexOf("filter library") !== -1;',
    '    if (SMYK269_COURSE_IDS[id] || origList === "dlCourses" || origList === "plDeskCrsList146" || /mc.*course|extracourse|multicourse/i.test(id + " " + cls + " " + (inp.name || "")) || /(course name|another course|extra course|2nd course|select course)/i.test(ph)) {',
    '      return { kind: isFilterLibrary ? "COURSE_FILTER" : "COURSE", allowFreeText: false, origList: "dlCourses" };',
    '    }',
    '',
    '    /* 4. Counselor/Staff inputs (if any script swapped a staff select into input) */',
    '    if (SMYK269_STAFF_STRICT_IDS[id]) {',
    '      return { kind: "DATALIST_STRICT", allowFreeText: false, origList: origList || "dlCounselors" };',
    '    }',
    '',
    '    /* 5. Genuine free-text remark/diary inputs -> leave as normal text */',
    '    if (SMYK269_FREE_NOTE_LISTS[origList]) return null;',
    '',
    '    /* 6. All other datalist-backed dropdown inputs -> STRICT select-only (zero free text) */',
    '    if (origList) {',
    '      return { kind: "DATALIST_STRICT", allowFreeText: false, origList: origList };',
    '    }',
    '    return null;',
    '  }',
    '',
    '  /* ---- Floating Combobox Popover Engine ---- */',
    '  var _popEl = null;',
    '  var _activeCtx = null;',
    '  var _activeItems = [];',
    '  var _hiIdx = 0;',
    '',
    '  function smyk269GetPop() {',
    '    if (_popEl && document.body && document.body.contains(_popEl)) return _popEl;',
    '    _popEl = document.createElement("div");',
    '    _popEl.id = "smyk269ComboPop";',
    '    if (document.body) document.body.appendChild(_popEl);',
    '    return _popEl;',
    '  }',
    '',
    '  function smyk269ScoreOption(queryNorm, qTokens, item) {',
    '    if (!queryNorm) return 10;',
    '    var lbl = smyk269Norm(item.label);',
    '    var val = smyk269Norm(item.value);',
    '    var blob = item.searchBlob || (lbl + " " + val);',
    '    if (lbl === queryNorm || val === queryNorm) return 200;',
    '    if (lbl.indexOf(queryNorm) === 0 || val.indexOf(queryNorm) === 0) return 150;',
    '    if (item.aliases && item.aliases.length) {',
    '      for (var a = 0; a < item.aliases.length; a++) {',
    '        var ak = smyk269Norm(item.aliases[a]);',
    '        if (ak === queryNorm) return 145;',
    '        if (ak.indexOf(queryNorm) === 0) return 125;',
    '      }',
    '    }',
    '    for (var t = 0; t < qTokens.length; t++) {',
    '      if (blob.indexOf(qTokens[t]) === -1) return 0;',
    '    }',
    '    var wordHit = (" " + lbl.replace(/[^a-z0-9]+/g, " ")).indexOf(" " + queryNorm) !== -1;',
    '    return wordHit ? 105 : 75;',
    '  }',
    '',
    '  function smyk269CollectOptionsForCtx(ctx) {',
    '    var out = [];',
    '    if (ctx.mode === "SELECT" && ctx.selectEl) {',
    '      var opts = ctx.selectEl.options;',
    '      for (var i = 0; i < opts.length; i++) {',
    '        var o = opts[i];',
    '        if (o.disabled && o.value === "") continue;',
    '        var grp = (o.parentElement && o.parentElement.tagName === "OPTGROUP") ? (o.parentElement.label || "") : "";',
    '        var lbl = smyk269Clean(o.textContent || o.innerText || o.value);',
    '        if (o.value === "" && (/^--|^select\\b|^choose\\b/i.test(lbl) || !lbl)) {',
    '          if (!ctx.selectEl.required) {',
    '            out.push({ value: "", label: lbl || "(Clear / None)", group: grp, isPlaceholder: true, searchBlob: "clear none empty " + smyk269Norm(lbl) });',
    '          }',
    '          continue;',
    '        }',
    '        out.push({ value: o.value, label: lbl || o.value, group: grp, searchBlob: smyk269Norm((lbl || "") + " " + o.value + " " + grp) });',
    '      }',
    '      return out;',
    '    }',
    '',
    '    if (ctx.kind === "COURSE" || ctx.kind === "COURSE_FILTER") {',
    '      var br = smyk269GetActiveAdmBranch();',
    '      var isMet = (_smyk269ManualTierOverride !== null) ? (_smyk269ManualTierOverride === "METRO") : smyk269IsMetroBranch(br);',
    '      if (ctx.kind === "COURSE_FILTER") {',
    '        out.push({ value: "ALL", label: "ALL (All Standard Courses)", domain: "", feeText: "", aliases: [], searchBlob: "all courses" });',
    '      }',
    '      for (var c = 0; c < SMYK269_IDX.items.length; c++) {',
    '        var it = SMYK269_IDX.items[c];',
    '        var feeVal = isMet ? it.m : it.nm;',
    '        out.push({',
    '          value: it.value,',
    '          label: it.label,',
    '          group: it.domain,',
    '          nm: it.nm,',
    '          m: it.m,',
    '          feeText: feeVal > 0 ? ("Rs. " + feeVal.toLocaleString("en-IN")) : "",',
    '          aliases: it.aliases,',
    '          searchBlob: it.searchBlob',
    '        });',
    '      }',
    '      return out;',
    '    }',
    '',
    '    if (ctx.kind === "CORR_MASTER" && window.corrState && Array.isArray(window.corrState.activeMasterOptions)) {',
    '      var seenC = {};',
    '      for (var cm = 0; cm < window.corrState.activeMasterOptions.length; cm++) {',
    '        var cv = smyk269Clean(window.corrState.activeMasterOptions[cm]);',
    '        if (cv && !seenC[smyk269Norm(cv)]) {',
    '          seenC[smyk269Norm(cv)] = true;',
    '          out.push({ value: cv, label: cv, searchBlob: smyk269Norm(cv) });',
    '        }',
    '      }',
    '      return out;',
    '    }',
    '',
    '    var dlEl = ctx.origList ? document.getElementById(ctx.origList) : null;',
    '    var seenD = {};',
    '    var addOpt = function(v, grp) {',
    '      var sv = smyk269Clean(v);',
    '      var nk = smyk269Norm(sv);',
    '      if (!sv || seenD[nk]) return;',
    '      seenD[nk] = true;',
    '      out.push({ value: sv, label: sv, group: grp || "", searchBlob: nk });',
    '    };',
    '    if (dlEl) {',
    '      var dOpts = dlEl.querySelectorAll("option");',
    '      for (var d = 0; d < dOpts.length; d++) {',
    '        addOpt(dOpts[d].value || dOpts[d].textContent || "");',
    '      }',
    '    }',
    '    if (ctx.kind === "FACULTY" && window.state && Array.isArray(window.state.faculties)) {',
    '      for (var f = 0; f < window.state.faculties.length; f++) addOpt(window.state.faculties[f]);',
    '    }',
    '    if (ctx.kind === "DATALIST_STRICT" && /counselor|approver|due|By|adMainC|adHelpC|adTele|adCollBy|dfFront/i.test(ctx.origList + " " + (ctx.inputEl.id || ""))) {',
    '      var curBr = smyk269GetActiveAdmBranch();',
    '      if (curBr && !smyk269IsBrandOwnedBranch(curBr)) {',
    '        var pStaff = SMYK269_PARTNER_STAFF[curBr] || [];',
    '        for (var ps = 0; ps < pStaff.length; ps++) addOpt(pStaff[ps], "Partner Branch");',
    '      }',
    '      if (window.state && window.state.user && window.state.user.staffName) addOpt(window.state.user.staffName);',
    '      if (window.state && Array.isArray(window.state.counselors)) {',
    '        for (var sc = 0; sc < window.state.counselors.length; sc++) addOpt(window.state.counselors[sc]);',
    '      }',
    '    }',
    '    return out;',
    '  }',
    '',
    '  function smyk269PositionPop(anchorEl) {',
    '    var pop = smyk269GetPop();',
    '    if (!anchorEl || pop.style.display === "none") return;',
    '    var rect = anchorEl.getBoundingClientRect ? anchorEl.getBoundingClientRect() : { left: 16, top: 40, bottom: 72, width: 280 };',
    '    var vw = window.innerWidth || (document.documentElement && document.documentElement.clientWidth) || 1024;',
    '    var vh = window.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 768;',
    '    var minW = Math.max(rect.width || 240, 250);',
    '    var maxW = Math.min(480, vw - 16);',
    '    var w = Math.min(Math.max(rect.width || 240, minW), maxW);',
    '    var left = Math.max(8, Math.min(rect.left || 8, vw - w - 8));',
    '    pop.style.width = w + "px";',
    '    pop.style.left = left + "px";',
    '    var spaceBelow = vh - (rect.bottom || 0) - 10;',
    '    var spaceAbove = (rect.top || 0) - 10;',
    '    if (spaceBelow < 180 && spaceAbove > spaceBelow) {',
    '      var maxHUp = Math.min(270, Math.max(120, spaceAbove));',
    '      pop.style.maxHeight = maxHUp + "px";',
    '      pop.style.top = Math.max(8, (rect.top || 0) - Math.min(pop.scrollHeight || maxHUp, maxHUp) - 4) + "px";',
    '    } else {',
    '      var maxHDown = Math.min(276, Math.max(130, spaceBelow));',
    '      pop.style.maxHeight = maxHDown + "px";',
    '      pop.style.top = ((rect.bottom || 0) + 4) + "px";',
    '    }',
    '  }',
    '',
    '  function smyk269EscHtml(s) {',
    '    return String(s === null || s === undefined ? "" : s)',
    '      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");',
    '  }',
    '',
    '  function smyk269RenderPop(ctx, filterQuery) {',
    '    var pop = smyk269GetPop();',
    '    var allOpts = smyk269CollectOptionsForCtx(ctx);',
    '    var qNorm = smyk269Norm(filterQuery);',
    '    var qTokens = qNorm ? qNorm.split(" ").filter(Boolean) : [];',
    '    var scored = [];',
    '    for (var i = 0; i < allOpts.length; i++) {',
    '      var sc = smyk269ScoreOption(qNorm, qTokens, allOpts[i]);',
    '      if (sc > 0) scored.push({ item: allOpts[i], score: sc, idx: i });',
    '    }',
    '    if (qNorm) {',
    '      scored.sort(function(a, b) { return (b.score - a.score) || (a.idx - b.idx); });',
    '    }',
    '    _activeItems = scored.slice(0, 80).map(function(x) { return x.item; });',
    '    var curValNorm = smyk269Norm(ctx.getCommittedValue());',
    '    _hiIdx = 0;',
    '    for (var h = 0; h < _activeItems.length; h++) {',
    '      if (smyk269Norm(_activeItems[h].value) === curValNorm || smyk269Norm(_activeItems[h].label) === curValNorm) {',
    '        _hiIdx = h; break;',
    '      }',
    '    }',
    '    if (qNorm && _activeItems.length > 0) _hiIdx = 0;',
    '',
    '    var hdrRight = ctx.allowFreeText ? "Select or type Faculty freely" : "Type 2-3 letters & select";',
    '    var html = "<div class=\\"smyk269-pop-hdr\\"><span>" + (qNorm ? (scored.length + " matching") : (allOpts.length + " standard options")) + "</span><span>" + hdrRight + "</span></div>";',
    '    if (_activeItems.length === 0) {',
    '      if (ctx.allowFreeText && filterQuery) {',
    '        html += "<div class=\\"smyk269-pop-empty\\" style=\\"color:#15803d;font-weight:700;\\">Custom Faculty Name: &ldquo;" + smyk269EscHtml(smyk269Clean(filterQuery)) + "&rdquo;</div>";',
    '      } else {',
    '        html += "<div class=\\"smyk269-pop-empty\\">No matching option in standard list — type 2-3 different letters</div>";',
    '      }',
    '    } else {',
    '      var lastGrp = "";',
    '      for (var k = 0; k < _activeItems.length; k++) {',
    '        var it = _activeItems[k];',
    '        if (!qNorm && it.group && it.group !== lastGrp && ctx.mode === "SELECT") {',
    '          lastGrp = it.group;',
    '          html += "<div class=\\"smyk269-pop-grp\\">" + smyk269EscHtml(lastGrp) + "</div>";',
    '        }',
    '        var isSel = curValNorm && (smyk269Norm(it.value) === curValNorm || smyk269Norm(it.label) === curValNorm);',
    '        var cls = "smyk269-pop-item" + (k === _hiIdx ? " smyk269-active" : "") + (isSel ? " smyk269-selected" : "");',
    '        var aliasHint = "";',
    '        if (qNorm && it.aliases && smyk269Norm(it.label).indexOf(qNorm) === -1) {',
    '          for (var al = 0; al < it.aliases.length; al++) {',
    '            if (smyk269Norm(it.aliases[al]).indexOf(qNorm) !== -1) { aliasHint = "Matches: " + it.aliases[al]; break; }',
    '          }',
    '        }',
    '        html += "<div class=\\"" + cls + "\\" data-idx=\\"" + k + "\\">" +',
    '          "<div class=\\"smyk269-pop-main\\">" + smyk269EscHtml(it.label) +',
    '          (aliasHint ? ("<span class=\\"smyk269-pop-sub\\">" + smyk269EscHtml(aliasHint) + "</span>") : "") +',
    '          "</div>" +',
    '          (it.feeText ? ("<span class=\\"smyk269-pop-fee\\">" + smyk269EscHtml(it.feeText) + "</span>") : "") +',
    '          "</div>";',
    '      }',
    '    }',
    '    pop.innerHTML = html;',
    '    pop.style.display = "block";',
    '    smyk269PositionPop(ctx.inputEl);',
    '  }',
    '',
    '  function smyk269ClosePop() {',
    '    if (_popEl) _popEl.style.display = "none";',
    '    _activeCtx = null;',
    '    _activeItems = [];',
    '  }',
    '',
    '  function smyk269HighlightPopIdx(newIdx) {',
    '    if (!_popEl || !_activeItems.length) return;',
    '    _hiIdx = Math.max(0, Math.min(_activeItems.length - 1, newIdx));',
    '    var rows = _popEl.querySelectorAll(".smyk269-pop-item");',
    '    for (var i = 0; i < rows.length; i++) {',
    '      if (i === _hiIdx) {',
    '        rows[i].classList.add("smyk269-active");',
    '        if (rows[i].scrollIntoView) rows[i].scrollIntoView({ block: "nearest" });',
    '      } else {',
    '        rows[i].classList.remove("smyk269-active");',
    '      }',
    '    }',
    '  }',
    '',
    '  function smyk269CommitOption(ctx, item) {',
    '    if (!ctx || !item) return;',
    '    ctx.commitItem(item);',
    '    smyk269ClosePop();',
    '  }',
    '',
    '  document.addEventListener("mousedown", function(ev) {',
    '    var pop = _popEl;',
    '    if (pop && pop.style.display !== "none" && pop.contains && pop.contains(ev.target)) {',
    '      var row = ev.target.closest ? ev.target.closest(".smyk269-pop-item") : null;',
    '      if (row && _activeCtx) {',
    '        ev.preventDefault();',
    '        var idx = parseInt(row.getAttribute("data-idx"), 10);',
    '        if (!isNaN(idx) && _activeItems[idx]) {',
    '          smyk269CommitOption(_activeCtx, _activeItems[idx]);',
    '        }',
    '      }',
    '      return;',
    '    }',
    '    if (_activeCtx && _activeCtx.inputEl && (ev.target === _activeCtx.inputEl || (_activeCtx.wrapEl && _activeCtx.wrapEl.contains && _activeCtx.wrapEl.contains(ev.target)))) {',
    '      return;',
    '    }',
    '    /* Synchronously enforce strict selection BEFORE any external button click fires! */',
    '    if (_activeCtx && typeof _activeCtx.enforceStrictNow === "function") {',
    '      _activeCtx.enforceStrictNow();',
    '    }',
    '    smyk269ClosePop();',
    '  }, true);',
    '',
    '  window.addEventListener("scroll", function(ev) {',
    '    if (_popEl && _popEl.style.display !== "none" && _activeCtx && ev.target !== _popEl) {',
    '      smyk269PositionPop(_activeCtx.inputEl);',
    '    }',
    '  }, true);',
    '',
    '  /* ---- Bind Native <select> into Sleek Type-to-Select Text Box ---- */',
    '  function smyk269BindSelect(sel) {',
    '    if (!sel || sel.tagName !== "SELECT" || sel.__smyk269Bound__) return;',
    '    if (sel.multiple || sel.size > 1 || sel.classList.contains("smyk269-no-combo") || sel.classList.contains("smyk269-sr-select")) return;',
    '    if (!sel.parentNode) return;',
    '',
    '    sel.__smyk269Bound__ = true;',
    '    var isSlim = sel.classList.contains("smyk-slim-in") || sel.id === "pageSizeSelect" || sel.id === "viewAsUserSelect" || Boolean(sel.closest && (sel.closest(".top-bar") || sel.closest("#subTabsBar")));',
    '    var isCell = sel.classList.contains("cell-select");',
    '',
    '    var wrap = document.createElement("div");',
    '    wrap.className = "smyk269-combo-wrap" + (isSlim ? " smyk269-slim smyk269-auto-w" : "") + (isCell ? " smyk269-cell-w" : "");',
    '    if (sel.style && sel.style.width && sel.style.width !== "100%" && sel.style.width !== "auto") {',
    '      wrap.style.width = sel.style.width;',
    '    }',
    '    if (sel.style && sel.style.minWidth) wrap.style.minWidth = sel.style.minWidth;',
    '',
    '    var inp = document.createElement("input");',
    '    inp.type = "text";',
    '    inp.className = "smyk269-combo-in";',
    '    inp.setAttribute("autocomplete", "off");',
    '    inp.setAttribute("spellcheck", "false");',
    '    inp.placeholder = isCell ? "Type..." : "Type 2-3 letters to select...";',
    '',
    '    var caret = document.createElement("span");',
    '    caret.className = "smyk269-combo-caret";',
    '    caret.innerHTML = "&#9662;";',
    '    wrap.appendChild(inp);',
    '    wrap.appendChild(caret);',
    '',
    '    var syncVisibility = function() {',
    '      var hiddenInline = Boolean(sel.hidden || (sel.style && sel.style.display === "none"));',
    '      wrap.style.display = hiddenInline ? "none" : "";',
    '    };',
    '    syncVisibility();',
    '',
    '    sel.classList.add("smyk269-sr-select");',
    '    sel.tabIndex = -1;',
    '    sel.parentNode.insertBefore(wrap, sel.nextSibling);',
    '',
    '    var isTyping = false;',
    '    var getSelectedLabel = function() {',
    '      var idx = sel.selectedIndex;',
    '      if (idx >= 0 && sel.options[idx]) {',
    '        var o = sel.options[idx];',
    '        var txt = smyk269Clean(o.textContent || o.innerText || o.value);',
    '        if (o.value === "" && /^--|^select\\b|^choose\\b/i.test(txt)) return "";',
    '        return txt;',
    '      }',
    '      return "";',
    '    };',
    '    var syncFromSelect = function() {',
    '      syncVisibility();',
    '      inp.disabled = Boolean(sel.disabled);',
    '      if (!isTyping && document.activeElement !== inp) {',
    '        inp.value = getSelectedLabel();',
    '      }',
    '      var phOpt = (sel.options.length > 0 && sel.options[0].value === "") ? smyk269Clean(sel.options[0].textContent) : "";',
    '      if (phOpt) inp.placeholder = phOpt.replace(/^--+\\s*|\\s*--+$/g, "");',
    '    };',
    '    sel.__smyk269SyncDisplay__ = syncFromSelect;',
    '    syncFromSelect();',
    '',
    '    var enforceSelectStrict = function() {',
    '      if (!isTyping) {',
    '        inp.value = getSelectedLabel();',
    '        return;',
    '      }',
    '      var raw = smyk269Clean(inp.value);',
    '      var rn = smyk269Norm(raw);',
    '      var all = smyk269CollectOptionsForCtx(ctx);',
    '      var exact = null;',
    '      if (!raw && !sel.required) {',
    '        for (var z = 0; z < all.length; z++) { if (all[z].value === "") { exact = all[z]; break; } }',
    '      }',
    '      if (!exact && rn) {',
    '        for (var k = 0; k < all.length; k++) {',
    '          if (smyk269Norm(all[k].label) === rn || smyk269Norm(all[k].value) === rn) { exact = all[k]; break; }',
    '        }',
    '      }',
    '      isTyping = false;',
    '      if (exact) {',
    '        ctx.commitItem(exact);',
    '      } else {',
    '        inp.value = getSelectedLabel();',
    '        inp.classList.add("smyk269-snap-warn");',
    '        setTimeout(function() { inp.classList.remove("smyk269-snap-warn"); }, 1400);',
    '      }',
    '    };',
    '',
    '    var ctx = {',
    '      mode: "SELECT",',
    '      allowFreeText: false,',
    '      selectEl: sel,',
    '      inputEl: inp,',
    '      wrapEl: wrap,',
    '      getCommittedValue: function() { return sel.value; },',
    '      enforceStrictNow: enforceSelectStrict,',
    '      commitItem: function(item) {',
    '        isTyping = false;',
    '        var prevVal = sel.value;',
    '        sel.value = item.value;',
    '        inp.value = item.isPlaceholder ? "" : item.label;',
    '        inp.classList.remove("smyk269-snap-warn");',
    '        if (prevVal !== item.value) {',
    '          sel.dispatchEvent(new Event("input", { bubbles: true }));',
    '          sel.dispatchEvent(new Event("change", { bubbles: true }));',
    '        }',
    '        if (sel.id === "adBranch") {',
    '          smyk269EnrichPartnerStaffSelects(sel.value);',
    '          smyk269EnsureTierPillsAndSyncFee(true);',
    '        }',
    '        if (sel.id === "cfFieldSel") {',
    '          setTimeout(function() {',
    '            var nv = document.getElementById("cfNewVal");',
    '            if (nv) { nv.__smyk269Bound__ = false; smyk269BindStrictOrFacultyInput(nv); }',
    '          }, 20);',
    '        }',
    '      }',
    '    };',
    '',
    '    inp.addEventListener("focus", function(ev) {',
    '      if (inp.disabled) return;',
    '      isTyping = false;',
    '      if (typeof sel.onfocus === "function") { try { sel.onfocus.call(sel, ev); } catch (eOf) {} }',
    '      _activeCtx = ctx;',
    '      smyk269RenderPop(ctx, "");',
    '      setTimeout(function() { try { inp.select(); } catch (eS) {} }, 0);',
    '    });',
    '    inp.addEventListener("click", function() {',
    '      if (inp.disabled) return;',
    '      _activeCtx = ctx;',
    '      smyk269RenderPop(ctx, isTyping ? inp.value : "");',
    '    });',
    '    inp.addEventListener("input", function() {',
    '      if (inp.disabled) return;',
    '      isTyping = true;',
    '      _activeCtx = ctx;',
    '      smyk269RenderPop(ctx, inp.value);',
    '    });',
    '    inp.addEventListener("keydown", function(ev) {',
    '      if (ev.key === "ArrowDown") {',
    '        ev.preventDefault();',
    '        if (!_activeCtx) { _activeCtx = ctx; smyk269RenderPop(ctx, isTyping ? inp.value : ""); }',
    '        else smyk269HighlightPopIdx(_hiIdx + 1);',
    '      } else if (ev.key === "ArrowUp") {',
    '        ev.preventDefault();',
    '        smyk269HighlightPopIdx(_hiIdx - 1);',
    '      } else if (ev.key === "Enter") {',
    '        if (_activeCtx === ctx && _popEl && _popEl.style.display !== "none" && _activeItems[_hiIdx]) {',
    '          ev.preventDefault();',
    '          smyk269CommitOption(ctx, _activeItems[_hiIdx]);',
    '        }',
    '      } else if (ev.key === "Tab") {',
    '        if (isTyping && _activeCtx === ctx && _activeItems.length > 0 && _activeItems[_hiIdx]) {',
    '          smyk269CommitOption(ctx, _activeItems[_hiIdx]);',
    '        } else {',
    '          enforceSelectStrict();',
    '        }',
    '      } else if (ev.key === "Escape") {',
    '        isTyping = false;',
    '        inp.value = getSelectedLabel();',
    '        smyk269ClosePop();',
    '      }',
    '    });',
    '    inp.addEventListener("blur", function() {',
    '      enforceSelectStrict();',
    '      if (_activeCtx === ctx) smyk269ClosePop();',
    '    });',
    '',
    '    sel.addEventListener("change", syncFromSelect);',
    '    try {',
    '      var mo = new MutationObserver(syncFromSelect);',
    '      mo.observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "value", "style", "hidden"] });',
    '    } catch (eMo) {}',
    '  }',
    '',
    '  /* ---- Bind Course / Staff / Status / Faculty <input> ---- */',
    '  function smyk269BindStrictOrFacultyInput(inp) {',
    '    var spec = smyk269ClassifyInput(inp);',
    '    if (!spec) return;',
    '    if (inp.__smyk269Bound__ && inp.__smyk269Kind__ === spec.kind) return;',
    '    inp.__smyk269Bound__ = true;',
    '    inp.__smyk269Kind__ = spec.kind;',
    '',
    '    if (inp.hasAttribute("list")) {',
    '      inp.setAttribute("data-smyk269-orig-list", inp.getAttribute("list"));',
    '      inp.removeAttribute("list");',
    '    }',
    '    inp.setAttribute("autocomplete", "off");',
    '    inp.setAttribute("spellcheck", "false");',
    '',
    '    if (!spec.allowFreeText) {',
    '      if (spec.kind === "COURSE") {',
    '        inp.placeholder = "Type 2-3 letters to select standard course...";',
    '        var initHit = smyk269ResolveCourse(inp.value);',
    '        inp.dataset.smyk269Valid = initHit ? initHit.label : "";',
    '        if (initHit) inp.value = initHit.label;',
    '        else if (inp.value) inp.value = "";',
    '      } else {',
    '        inp.dataset.smyk269Valid = smyk269Clean(inp.value);',
    '      }',
    '      if (inp.parentElement) {',
    '        var sibs = inp.parentElement.querySelectorAll("div, span, small");',
    '        for (var sb = 0; sb < sibs.length; sb++) {',
    '          if ((sibs[sb].textContent || "").indexOf("Free typing enabled") !== -1) {',
    '            sibs[sb].style.display = "none";',
    '          }',
    '        }',
    '      }',
    '    } else {',
    '      inp.placeholder = "Type 2-3 letters to pick or type Faculty name...";',
    '      if (inp.parentElement) {',
    '        var fsibs = inp.parentElement.querySelectorAll("div, span, small");',
    '        for (var fs = 0; fs < fsibs.length; fs++) {',
    '          if ((fsibs[fs].textContent || "").indexOf("Free typing enabled") !== -1) {',
    '            fsibs[fs].textContent = "✓ Faculty Name: Type 2-3 letters to pick or enter trainer name";',
    '          }',
    '        }',
    '      }',
    '    }',
    '',
    '    var isTyping = false;',
    '    var enforceInputStrict = function() {',
    '      var curSpec = smyk269ClassifyInput(inp) || spec;',
    '      ctx.kind = curSpec.kind; ctx.allowFreeText = curSpec.allowFreeText; ctx.origList = curSpec.origList;',
    '      if (ctx.allowFreeText) {',
    '        inp.value = smyk269Clean(inp.value);',
    '        isTyping = false;',
    '        return;',
    '      }',
    '      var raw = smyk269Clean(inp.value);',
    '      if (!raw) {',
    '        inp.dataset.smyk269Valid = "";',
    '        inp.value = "";',
    '      } else if (ctx.kind === "COURSE" || ctx.kind === "COURSE_FILTER") {',
    '        if (ctx.kind === "COURSE_FILTER" && smyk269Norm(raw) === "all") {',
    '          inp.value = "ALL"; inp.dataset.smyk269Valid = "ALL";',
    '        } else {',
    '          var hit = smyk269ResolveCourse(raw);',
    '          if (hit) {',
    '            ctx.commitItem({ value: hit.label, label: hit.label, nm: hit.nm, m: hit.m });',
    '          } else {',
    '            inp.value = inp.dataset.smyk269Valid || "";',
    '            inp.classList.add("smyk269-snap-warn");',
    '            setTimeout(function() { inp.classList.remove("smyk269-snap-warn"); }, 1400);',
    '          }',
    '        }',
    '      } else {',
    '        var opts = smyk269CollectOptionsForCtx(ctx);',
    '        var rn = smyk269Norm(raw);',
    '        var match = null;',
    '        for (var m = 0; m < opts.length; m++) {',
    '          if (smyk269Norm(opts[m].value) === rn || smyk269Norm(opts[m].label) === rn) { match = opts[m]; break; }',
    '        }',
    '        if (match) {',
    '          ctx.commitItem(match);',
    '        } else {',
    '          inp.value = inp.dataset.smyk269Valid || "";',
    '          inp.classList.add("smyk269-snap-warn");',
    '          setTimeout(function() { inp.classList.remove("smyk269-snap-warn"); }, 1400);',
    '        }',
    '      }',
    '      isTyping = false;',
    '    };',
    '',
    '    var ctx = {',
    '      mode: "INPUT",',
    '      kind: spec.kind,',
    '      origList: spec.origList,',
    '      allowFreeText: spec.allowFreeText,',
    '      inputEl: inp,',
    '      wrapEl: inp.parentElement,',
    '      getCommittedValue: function() { return ctx.allowFreeText ? inp.value : (inp.dataset.smyk269Valid || ""); },',
    '      enforceStrictNow: enforceInputStrict,',
    '      commitItem: function(item) {',
    '        isTyping = false;',
    '        inp.value = item.value;',
    '        inp.dataset.smyk269Valid = item.value;',
    '        inp.classList.remove("smyk269-snap-warn");',
    '        inp.dispatchEvent(new Event("input", { bubbles: true }));',
    '        inp.dispatchEvent(new Event("change", { bubbles: true }));',
    '        if (inp.id === "adCourse") {',
    '          smyk269EnsureTierPillsAndSyncFee(true);',
    '        } else if (ctx.kind === "COURSE" && inp.parentElement) {',
    '          /* Multi-Course extra row auto-fee sync */',
    '          var hitExtra = smyk269ResolveCourse(item.value);',
    '          if (hitExtra) {',
    '            var rowContainer = (inp.closest && inp.closest(".mc-row, tr, .form-row")) || inp.parentElement.parentElement;',
    '            if (rowContainer && rowContainer.id !== "admStepPane3") {',
    '              var numInps = rowContainer.querySelectorAll("input[type=\\"number\\"]");',
    '              if (numInps.length > 0 && (!numInps[0].value || Number(numInps[0].value) === 0)) {',
    '                var isMetE = smyk269IsMetroBranch(smyk269GetActiveAdmBranch());',
    '                numInps[0].value = isMetE ? hitExtra.m : hitExtra.nm;',
    '                numInps[0].dispatchEvent(new Event("input", { bubbles: true }));',
    '              }',
    '            }',
    '          }',
    '        }',
    '      }',
    '    };',
    '',
    '    if (!inp.__smyk269ListenersAttached__) {',
    '      inp.__smyk269ListenersAttached__ = true;',
    '      inp.addEventListener("focus", function() {',
    '        if (inp.disabled || inp.readOnly) return;',
    '        isTyping = false;',
    '        var curSpec = smyk269ClassifyInput(inp) || spec;',
    '        ctx.kind = curSpec.kind; ctx.allowFreeText = curSpec.allowFreeText; ctx.origList = curSpec.origList;',
    '        if (ctx.kind === "FACULTY" && typeof window.bindScopedFacultyInputV134 === "function" && inp.id) {',
    '          try { window.bindScopedFacultyInputV134(inp, smyk269GetActiveAdmBranch(), inp.value); } catch (eF) {}',
    '        }',
    '        _activeCtx = ctx;',
    '        smyk269RenderPop(ctx, "");',
    '        if (!ctx.allowFreeText) {',
    '          setTimeout(function() { try { inp.select(); } catch (eSel) {} }, 0);',
    '        }',
    '      });',
    '      inp.addEventListener("click", function() {',
    '        if (inp.disabled || inp.readOnly) return;',
    '        _activeCtx = ctx;',
    '        smyk269RenderPop(ctx, isTyping ? inp.value : "");',
    '      });',
    '      inp.addEventListener("input", function() {',
    '        if (inp.disabled || inp.readOnly) return;',
    '        isTyping = true;',
    '        _activeCtx = ctx;',
    '        smyk269RenderPop(ctx, inp.value);',
    '      });',
    '      inp.addEventListener("keydown", function(ev) {',
    '        if (ev.key === "ArrowDown") {',
    '          ev.preventDefault();',
    '          if (!_activeCtx) { _activeCtx = ctx; smyk269RenderPop(ctx, isTyping ? inp.value : ""); }',
    '          else smyk269HighlightPopIdx(_hiIdx + 1);',
    '        } else if (ev.key === "ArrowUp") {',
    '          ev.preventDefault();',
    '          smyk269HighlightPopIdx(_hiIdx - 1);',
    '        } else if (ev.key === "Enter") {',
    '          if (_activeCtx === ctx && _popEl && _popEl.style.display !== "none" && _activeItems[_hiIdx]) {',
    '            ev.preventDefault();',
    '            smyk269CommitOption(ctx, _activeItems[_hiIdx]);',
    '          }',
    '        } else if (ev.key === "Tab") {',
    '          if (!ctx.allowFreeText && isTyping && _activeCtx === ctx && _activeItems.length > 0 && _activeItems[_hiIdx]) {',
    '            smyk269CommitOption(ctx, _activeItems[_hiIdx]);',
    '          } else {',
    '            enforceInputStrict();',
    '          }',
    '        } else if (ev.key === "Escape") {',
    '          isTyping = false;',
    '          if (!ctx.allowFreeText) inp.value = inp.dataset.smyk269Valid || "";',
    '          smyk269ClosePop();',
    '        }',
    '      });',
    '      inp.addEventListener("blur", function() {',
    '        enforceInputStrict();',
    '        if (_activeCtx === ctx) smyk269ClosePop();',
    '      });',
    '    }',
    '  }',
    '',
    '  /* ---- Install Client-Side Hooks on Fee Sync, Step 3 -> 4 & Partner Submit ---- */',
    '  function smyk269InstallFormHooks() {',
    '    if (typeof window.lookupMetroCourseFeeClientV12_ === "function" && !window.lookupMetroCourseFeeClientV12_.__smyk269__) {',
    '      var origLk = window.lookupMetroCourseFeeClientV12_;',
    '      var lkWrap = function(courseVal) {',
    '        var hit = smyk269ResolveCourse(courseVal);',
    '        if (hit) {',
    '          var br = smyk269GetActiveAdmBranch();',
    '          var isMet = (_smyk269ManualTierOverride !== null) ? (_smyk269ManualTierOverride === "METRO") : smyk269IsMetroBranch(br);',
    '          return isMet ? hit.m : hit.nm;',
    '        }',
    '        return origLk.apply(this, arguments);',
    '      };',
    '      lkWrap.__smyk269__ = true;',
    '      window.lookupMetroCourseFeeClientV12_ = lkWrap;',
    '    }',
    '',
    '    if (typeof window.onAdmCourseMetroSyncV12 === "function" && !window.onAdmCourseMetroSyncV12.__smyk269__) {',
    '      var syncWrap = function() {',
    '        var crsEl = document.getElementById("adCourse");',
    '        if (crsEl && smyk269ResolveCourse(crsEl.value)) {',
    '          smyk269EnsureTierPillsAndSyncFee(true);',
    '          return;',
    '        }',
    '        var prevValid = crsEl && crsEl.dataset ? crsEl.dataset.smyk269Valid : "";',
    '        if (!prevValid) {',
    '          var hintEl = document.getElementById("adMetroFeeHintV12");',
    '          if (hintEl) {',
    '            var isM = smyk269IsMetroBranch(smyk269GetActiveAdmBranch());',
    '            hintEl.style.color = "#64748b";',
    '            hintEl.textContent = "Type 2-3 letters and select a standard course to auto-load " + (isM ? "Metro" : "Non-Metro") + " fee";',
    '          }',
    '        }',
    '      };',
    '      syncWrap.__smyk269__ = true;',
    '      window.onAdmCourseMetroSyncV12 = syncWrap;',
    '    }',
    '',
    '    if (typeof window.goAdmStep === "function" && !window.goAdmStep.__smyk269__) {',
    '      var origGo = window.goAdmStep;',
    '      var goWrap = function(targetStep) {',
    '        var curStep = (window.state && window.state.admStep) ? window.state.admStep : 1;',
    '        if (targetStep > curStep && curStep === 3) {',
    '          var crsEl = document.getElementById("adCourse");',
    '          var hit = crsEl ? smyk269ResolveCourse(crsEl.value) : null;',
    '          if (!hit) {',
    '            if (typeof window.showAdmAlert === "function") {',
    '              window.showAdmAlert("Please type 2-3 letters and select a Course Name from our standard Samyak course list.");',
    '            }',
    '            if (crsEl) crsEl.focus();',
    '            return;',
    '          }',
    '          crsEl.value = hit.label;',
    '          crsEl.dataset.smyk269Valid = hit.label;',
    '',
    '          var br = smyk269GetActiveAdmBranch();',
    '          var isPartner = br ? !smyk269IsBrandOwnedBranch(br) : false;',
    '          if (isPartner) {',
    '            var tot = parseFloat((document.getElementById("adTotFees") || {}).value) || 0;',
    '            var rec = parseFloat((document.getElementById("adRecdFees") || {}).value);',
    '            if (tot <= 0) {',
    '              if (typeof window.showAdmAlert === "function") window.showAdmAlert("Total Course Fees must be greater than Rs. 0.");',
    '              return;',
    '            }',
    '            if (isNaN(rec) || rec < 0 || rec > tot) {',
    '              if (typeof window.showAdmAlert === "function") window.showAdmAlert("Enter valid Fees Received Today (between 0 and Total Fees).");',
    '              return;',
    '            }',
    '            var bal = Math.max(0, tot - rec);',
    '            if (bal > 0) {',
    '              var i1El = document.getElementById("adInst1Amt");',
    '              var i2El = document.getElementById("adInst2Amt");',
    '              if (i1El) i1El.value = bal;',
    '              if (i2El) i2El.value = "";',
    '            }',
    '            if (typeof window.showAdmAlert === "function") window.showAdmAlert("");',
    '            window.state.admStep = targetStep;',
    '            for (var s = 1; s <= 4; s++) {',
    '              var pEl = document.getElementById("admStepPane" + s);',
    '              var pillEl = document.getElementById("admStpPill" + s);',
    '              if (pEl) pEl.style.display = (s === targetStep) ? "block" : "none";',
    '              if (pillEl) pillEl.className = "wiz-step" + (s === targetStep ? " active" : (s < targetStep ? " done" : ""));',
    '            }',
    '            smyk269EnrichPartnerStaffSelects(br);',
    '            smyk269ScanDom(document.getElementById("admStepPane4"));',
    '            return;',
    '          }',
    '        }',
    '        var res = origGo.apply(this, arguments);',
    '        var activePane = document.getElementById("admStepPane" + targetStep);',
    '        if (activePane) {',
    '          if (targetStep === 3) smyk269EnsureTierPillsAndSyncFee(false);',
    '          if (targetStep === 4) smyk269EnrichPartnerStaffSelects();',
    '          smyk269ScanDom(activePane);',
    '        }',
    '        return res;',
    '      };',
    '      goWrap.__smyk269__ = true;',
    '      window.goAdmStep = goWrap;',
    '    }',
    '',
    '    var formRenderers = ["renderAdmissionWizardFresh", "renderPortalDueFormFresh", "renderSmartExpenseFormV8"];',
    '    for (var fr = 0; fr < formRenderers.length; fr++) {',
    '      var fnKey = formRenderers[fr];',
    '      if (typeof window[fnKey] === "function" && !window[fnKey].__smyk269__) {',
    '        window[fnKey] = (function(origFn) {',
    '          var w = function() {',
    '            var r = origFn.apply(this, arguments);',
    '            smyk269ScanDom(document.getElementById("formsFrameWrap") || document);',
    '            return r;',
    '          };',
    '          w.__smyk269__ = true;',
    '          return w;',
    '        })(window[fnKey]);',
    '      }',
    '    }',
    '',
    '    if (typeof window.assertPaymentSlaReadyBeforeSubmitV128 === "function" && !window.assertPaymentSlaReadyBeforeSubmitV128.__smyk269__) {',
    '      var origSla = window.assertPaymentSlaReadyBeforeSubmitV128;',
    '      var slaWrap = function(prefix) {',
    '        var brEl = document.getElementById(prefix === "df" ? "dfBranch" : "adBranch");',
    '        var br = (brEl && brEl.value) ? smyk269Clean(brEl.value) : smyk269GetActiveAdmBranch();',
    '        if (br && !smyk269IsBrandOwnedBranch(br)) return "";',
    '        return origSla.apply(this, arguments);',
    '      };',
    '      slaWrap.__smyk269__ = true;',
    '      window.assertPaymentSlaReadyBeforeSubmitV128 = slaWrap;',
    '    }',
    '',
    '    if (typeof window.submitSmartAdmissionUi === "function" && !window.submitSmartAdmissionUi.__smyk269__) {',
    '      var origSub = window.submitSmartAdmissionUi;',
    '      var subWrap = function(e, forceDuplicate) {',
    '        var crsEl = document.getElementById("adCourse");',
    '        var hit = crsEl ? smyk269ResolveCourse(crsEl.value) : null;',
    '        if (!hit) {',
    '          if (e && e.preventDefault) e.preventDefault();',
    '          if (typeof window.showAdmAlert === "function") window.showAdmAlert("Please select a valid Course Name from our standard Samyak course list.");',
    '          return;',
    '        }',
    '        crsEl.value = hit.label;',
    '        var br = smyk269GetActiveAdmBranch();',
    '        if (br && !smyk269IsBrandOwnedBranch(br)) {',
    '          var rec = parseFloat((document.getElementById("adRecdFees") || {}).value) || 0;',
    '          var rcptEl = document.getElementById("adRcptNo");',
    '          if (rec > 0 && rcptEl) {',
    '            var rClean = smyk269Clean(rcptEl.value).replace(/\\D/g, "");',
    '            if (rClean.length < 4 || /^(0000|9999|1234|12345|123456)$/.test(rClean)) {',
    '              var nw = new Date();',
    '              rcptEl.value = "8" + ("0" + nw.getDate()).slice(-2) + ("0" + nw.getHours()).slice(-2) + ("0" + nw.getMinutes()).slice(-2) + String(Math.floor(Math.random() * 9) + 1);',
    '            }',
    '          }',
    '          var pm = smyk269Norm((document.getElementById("adPayMode") || {}).value || "cash");',
    '          var prEl = document.getElementById("adProofFile");',
    '          var txEl = document.getElementById("adTxn");',
    '          if (rec > 0 && pm !== "cash" && (!prEl || !prEl.files || !prEl.files.length) && txEl && !smyk269Clean(txEl.value)) {',
    '            txEl.value = "Partner Direct Collection";',
    '          }',
    '        }',
    '        return origSub.apply(this, arguments);',
    '      };',
    '      subWrap.__smyk269__ = true;',
    '      window.submitSmartAdmissionUi = subWrap;',
    '    }',
    '  }',
    '',
    '  function smyk269ScanDom(root) {',
    '    smyk269SyncGlobalCourseLists();',
    '    smyk269InstallFormHooks();',
    '    var scope = (root && root.querySelectorAll) ? root : document;',
    '    var selects = scope.querySelectorAll("select");',
    '    for (var i = 0; i < selects.length; i++) {',
    '      smyk269BindSelect(selects[i]);',
    '    }',
    '    var inputs = scope.querySelectorAll("input");',
    '    for (var j = 0; j < inputs.length; j++) {',
    '      smyk269BindStrictOrFacultyInput(inputs[j]);',
    '    }',
    '    if (document.getElementById("adCourse") && document.getElementById("adMetroBaseFee")) {',
    '      smyk269EnrichPartnerStaffSelects();',
    '      smyk269EnsureTierPillsAndSyncFee(false);',
    '    }',
    '  }',
    '',
    '  var _scanTimer = null;',
    '  function smyk269ScheduleScan() {',
    '    if (_scanTimer) return;',
    '    _scanTimer = setTimeout(function() {',
    '      _scanTimer = null;',
    '      smyk269ScanDom(document);',
    '    }, 35);',
    '  }',
    '',
    '  if (document.readyState === "loading") {',
    '    document.addEventListener("DOMContentLoaded", function() { smyk269ScanDom(document); });',
    '  } else {',
    '    smyk269ScanDom(document);',
    '  }',
    '  try {',
    '    var domObs = new MutationObserver(function(muts) {',
    '      for (var m = 0; m < muts.length; m++) {',
    '        if (muts[m].target && muts[m].target.id === "smyk269ComboPop") continue;',
    '        if (muts[m].addedNodes && muts[m].addedNodes.length > 0) { smyk269ScheduleScan(); break; }',
    '      }',
    '    });',
    '    if (document.documentElement) {',
    '      domObs.observe(document.documentElement, { childList: true, subtree: true });',
    '    }',
    '  } catch (eObs) {}',
    '}',
    '</script>'
  ].join('\n');

  return css + '\n' + js;
}

function smyk269_injectIntoHtmlString_(rawHtml) {
  var s = String(rawHtml === null || rawHtml === undefined ? '' : rawHtml);
  if (!s || s.indexOf('smykStrictComboJsV269') !== -1) return s;
  if (!/<\/body>|<\/html>/i.test(s)) return s;
  var payload = smyk269_buildClientInjectionHtml_();
  var lower = s.toLowerCase();
  var lastBody = lower.lastIndexOf('</body>');
  var lastHtml = lower.lastIndexOf('</html>');
  var lastScriptClose = lower.lastIndexOf('</script>');
  if (lastScriptClose > lastBody && lastScriptClose > lastHtml) {
    return s + '\n' + payload + '\n';
  }
  if (lastBody !== -1) {
    return s.slice(0, lastBody) + payload + '\n' + s.slice(lastBody);
  }
  if (lastHtml !== -1) {
    return s.slice(0, lastHtml) + payload + '\n' + s.slice(lastHtml);
  }
  return s + '\n' + payload + '\n';
}

(function smyk269_installHtmlServiceHook_() {
  if (typeof HtmlService === 'undefined' || !HtmlService) return;
  if (HtmlService.__smykStrictComboHtmlHookV269__) return;
  HtmlService.__smykStrictComboHtmlHookV269__ = true;

  var wrapOutputObj = function(outObj) {
    if (!outObj || typeof outObj !== 'object' || outObj.__smyk269OutWrapped__) return outObj;
    outObj.__smyk269OutWrapped__ = true;
    if (typeof outObj.getContent === 'function' && typeof outObj.setContent === 'function') {
      var origSet = outObj.setContent;
      outObj.setContent = function(content) {
        return origSet.call(this, smyk269_injectIntoHtmlString_(content));
      };
      try {
        var initial = outObj.getContent();
        if (initial && /<\/body>|<\/html>/i.test(initial) && initial.indexOf('smykStrictComboJsV269') === -1) {
          origSet.call(outObj, smyk269_injectIntoHtmlString_(initial));
        }
      } catch (eInit) {}
    }
    return outObj;
  };

  if (typeof HtmlService.createHtmlOutput === 'function') {
    var origCreate = HtmlService.createHtmlOutput;
    HtmlService.createHtmlOutput = function(html) {
      var patched = (typeof html === 'string') ? smyk269_injectIntoHtmlString_(html) : html;
      var out = origCreate.apply(this, arguments.length ? [patched] : []);
      return wrapOutputObj(out);
    };
  }
  if (typeof HtmlService.createHtmlOutputFromFile === 'function') {
    var origCreateFile = HtmlService.createHtmlOutputFromFile;
    HtmlService.createHtmlOutputFromFile = function(filename) {
      var out = origCreateFile.apply(this, arguments);
      return wrapOutputObj(out);
    };
  }
  if (typeof HtmlService.createTemplateFromFile === 'function') {
    var origTpl = HtmlService.createTemplateFromFile;
    HtmlService.createTemplateFromFile = function(filename) {
      var tpl = origTpl.apply(this, arguments);
      if (tpl && typeof tpl.evaluate === 'function' && !tpl.__smyk269TplWrapped__) {
        tpl.__smyk269TplWrapped__ = true;
        var origEval = tpl.evaluate;
        tpl.evaluate = function() {
          return wrapOutputObj(origEval.apply(this, arguments));
        };
      }
      return tpl;
    };
  }
})();