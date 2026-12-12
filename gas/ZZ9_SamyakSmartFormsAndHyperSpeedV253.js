/**
 * ============================================================================
 * SAMYAK ONE PORTAL — SMART FORMS, CLEAN STATUS, SAFE NATIVE SPEED & HYGIENE
 * File #35: ZZ9_SamyakSmartFormsAndHyperSpeedV253.gs
 * Version: v25.6.1-SMART-FORMS-SAFE-NATIVE-HYGIENE
 * ----------------------------------------------------------------------------
 * Drop-in replacement for #35 ZZ9_SamyakSmartFormsAndHyperSpeedV253 (100%
 * compatible alongside #36 ZZZ1_SamyakAddedByTeamAndAlignV255 and with or
 * without #37 ZZZZ_SamyakInstantPortalUnblockerV256 — zero edits to other files).
 *
 * ALL CLUBBED UPGRADES & ROOT-CAUSE FIXES IN ONE FILE:
 *  1. Safe Native <4.7 MiB HTML Shell (Zero document.write Iframe Freeze!):
 *     - Replaces client-side Base64 Gzip + document.open()/document.write()
 *       (which Google HtmlService strips/blocks inside userHtmlFrame) with
 *       tag-matched O(N) native HTML compaction (~4.63 MiB, ~390 KB safely
 *       below Apps Script's 5.0 MiB limit), dynamic per-request OAuth/OTP
 *       token hydration, 0-RPC cached resolveExecUrl_(), Z2 createHtmlOutput
 *       fast-exit, and CacheService.getAll() key-unmapping healing.
 *  2. Seamless ZZZ1 v25.5 Bridge (Added By Team + Branch Team):
 *     - Exposes smyk251_tuneFullHtmlBeforeCompress_() so #36 ZZZ1's client UI
 *       is baked right into the native shell, routes window.toast7 into the
 *       bottom status strip, and shows <optgroup> badges ("Added By Team" vs
 *       "Branch") inside the universal dropdown filter menu.
 *  3. Clean Single-Line Bottom Status Strip (#smyk253StatusBar):
 *     - Silences all 7 right-bottom popups/stacks and auto-clears immediately
 *       when work finishes, any field is edited, or tabs switch.
 *  4. Universal Click-or-Type Dropdown Selector (#smyk253TypePop) + Zero
 *     Browser/Google History Prefill + New Admission Metro/Non-Metro 3D Switch:
 *     - Instant substring/prefix filtering on every <select> & <input list>,
 *       100% browser autofill block, and Branch-City Metro/Non-Metro fee sync.
 *  5. Clubbed Compliance & Hygiene Fixes (Live Runtime + 1-Click Cleanup):
 *     - Stops CLOUD_SYNC historical receipt echo (restricts export-delta to
 *       source=PORTAL_LIVE below #33 SamyakCloudMigratorV2) and purges the 356
 *       CLOUD_SYNC echo rows + exact double-click duplicates from
 *       _Official_Receipts_Ledger.
 *     - Enforces _Official_Receipts_Ledger append idempotency + hard-blocks
 *       dummy Receipt 1234 / 0000 and dummy UTR 1234567890 / repeated digits.
 *     - Adds 4-hour per-(staff + signal) cooldown on Foul-Play HIGH/MEDIUM
 *       alerts (WRONG_CITY_LOGIN, UNTRUSTED_OFF_BRANCH_WIFI) and consolidates
 *       repeat same-day spam rows while preserving CRITICAL alerts.
 *     - Fixes Z6 drainPeakDeferredQueueV240_ to pull and drain overflow rows
 *       from _Peak_Deferred_Queue_V240 (clearing all 30 queued jobs).
 * ============================================================================
 */

var SMYK_V253_CFG = {
  VERSION: 'v25.6.2-TOMORROW-ROCKSOLID-CLUBBED',
  CDN_DEFAULT_BASE: 'https://samyak-one-portal-o2sib3unyq-el.a.run.app/portal-cdn/v256',
  HUB_SHEET_ID: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
  NATIVE_SHELL_KEY: 'SMYK_SAFE_NATIVE_SHELL_GZ_V256',
  TTL_SEC: 21600,
  TOK_EXEC: '__SMYK256_EXEC_URL__',
  TOK_SSO_URL: '__SMYK256_SSO_AUTH_URL__',
  TOK_OTP_GATE: '__SMYK256_OTP_GATE__',
  FOULPLAY_HIGH_COOLDOWN_SEC: 14400,
  FOULPLAY_CRIT_COOLDOWN_SEC: 1800
};

var __SMYK_V253_NATIVE_RAM__ = { tpl: '', exp: 0 };
var __SMYK_V253_EXEC_URL_RAM__ = { url: '', exp: 0 };
var __SMYK_V253_OAUTH_PROPS_RAM__ = { cid: '', csec: '', exp: 0 };
var __SMYK_V253_ACTIVE_ADM_TIER__ = '';
var __SMYK_V253_CLEARING__ = false;

var SMYK_V253_METRO_BRANCHES_ = ["dl - delhi - badarpur","dl - delhi - dashrathpuri","dl - delhi - dwarka","dl - delhi - gtb new","dl - delhi - janakpuri","dl - delhi - kalkaji","dl - delhi - krishan vihar","dl - delhi - nangal raya","dl - delhi - rajouri garden","dl - delhi - rohini sec 8","dl - delhi - uttam nagar","dl - new delhi - shakarpur","hr - gurugram - badshahpur","hr - gurugram - manesar","hr - gurugram - new colony","hr - gurugram - sector-14","hr - gurugram - sector-56","mh - mumbai - kandivali west","mh - mumbai - mira road","mh - mumbai - naigaon","mh - mumbai - sion","mh - mumbai - vasai road","mh - pune - chinchwad station","mh - pune - fc road","mh - pune - lohegaon","up - greater noida - west"];
var SMYK_V253_DUAL_COURSE_FEES_ = {"personality development (pd)":[5500,6875],"english speaking / spoken english":[5500,8000],"english speaking":[5500,8000],"spoken english":[5500,8000],"interview skills":[5500,6875],"ielts ( international english language testing system)":[14750,18438],"toefl":[21000,26250],"oet":[21000,26250],"pte":[21000,26250],"french language ( beginner level) a1":[22500,28125],"french language ( advance level) a2":[25000,31250],"german language ( beginner level ) a1":[28000,35000],"german language ( advance level ) a2":[34000,42500],"aptitude & reasoning crt(campus recruitment training) includes spoken english & interview skills":[10030,12538],"english typing":[2800,3500],"hindi typing":[5900,7375],"basic computers":[3500,4375],"rs-cit - a course by rajasthan govt & vmou a rs-cit book included":[4200,5250],"rs-cit re-exam":[425,531],"ms-cit - a course by maharashtra govt":[6000,7500],"basic excel":[2800,3500],"advanced excel":[3000,3750],"combo of basic + advanced excel":[4700,5875],"excel vba (macros) microsoft office certificate (microsoft office specialist, mos) included with extra fees 1500":[8500,10625],"microsoft certified ms office microsoft office certificate (microsoft office specialist, mos) included":[7500,10000],"efficiency test without typing fees 3500/":[10000,12500],"efficiency test without typing fees 3500":[10000,12500],"data/computer operator":[15500,19375],"data":[15500,19375],"computer operator":[15500,19375],"ms access":[15500,19375],"stock market ( trading advanced )":[38500,48125],"tally erp 9 complete course with gst (no excel, no certificate from tally)":[5900,7375],"from tally authorized center (bengluru) : tally + gst certification course (advanced tally prime6.0 version latest & erp 9 ) financial accounting / financial tally with gst tally portal login included having soft copy contents. tally solutions verifyable certificate (tally level 2 highest ) included placement opportunities from tally company included":[8850,11063],"rs-cfa ( a course by rajasthan govt & vmou accounting course )":[6000,7500],"cap ( certified accounts professional) job oriented tally+excel 1. computer fundamentals 2. word & ppt total 7 days 3. advanced tally (as above) 4. advanced excel spoken english ( complementory ) govt of india certificate ( nsdc ) tally solutions verifyable certificate (tally ace) included placement opportunities from tally company included":[16500,22500],"cia ( diploma in certified insdustrial accountant ) govt of india certificate ( nsdc ) tally solutions verifyable certificate (tally ace) included placement opportunities from tally company included":[18500,23125],"dfa ( diploma in financial accounting) / diploma in commercial accountant - tally certificate & nsdc":[37500,46875],"gst ( a certificate course varifyable from tally academy) practical course":[5000,6250],"busy ( accounting software )":[12500,15625],"quickbook":[35000,43750],"sap (systems applications and products in data processing) - fico (financial & controling) - sap authorized training centre - sap login, server access - 2 months":[50000,55000],"sap - mm - sap authorized training centre - sap login, server access - 2 months - certificate from sap":[55000,60000],"sap - sd ( sales & distribution )":[60000,75000],"sap - pp ( production planning )":[60000,75000],"sap - hcm":[60000,75000],"power bi microsoft office certificate (microsoft office specialist,) included":[22000,27500],"tableau data visualization course":[22000,27500],"diploma in banking & finance tally solutions verifyable certificate (tally ace) included microsoft office certificate (microsoft office specialist, mos) included":[21000,26250],"smart ai skills for beginners - new course for everyone":[6000,7500],"diploma in generative & digital ai career skills":[75000,93750],"diploma in mis and data analysis microsoft office certificate (microsoft office specialist, mos) included indian govt (skill development ministry) certificate -nsdc":[20500,25625],"diploma in data analytics or analysis( advanced ) microsoft office certificate (microsoft office specialist, mos) included indian govt (skill development ministry) certificate -nsdc":[50000,62500],"diploma in data analytics or analysis ( beginner) microsoft office certificate (microsoft office specialist, mos) included indian govt (skill development ministry) certificate -nsdc":[37000,46250],"business analyst (ba)":[20500,25625],"- sql":[8500,10625],"tally pro certification course from tally advanced level verifyable certification from tally":[15930,19913],"graphic designing diploma without ai adobe certificate for photoshop not included indian govt (skill development ministry) certificate -nsdc":[20000,30000],"dtp - desk top publishing ( for publishing & printing work) ( graphic design short address )":[10000,12500],"coreldraw advanced course":[5000,6250],"photoshop advanced course":[5000,6250],"canva ( designing tool )":[3500,4375],"figma advanced - online designing tool for ui-ux":[12500,15625],"adobe illustrator advanced course":[10000,12500],"adobe indesign advanced course":[4500,5625],"fashion designing":[27500,34375],"adobe flash":[8500,10625],"blender 3d animation":[20500,25625],"2d & 3d animation adobe certification included":[26500,33125],"maya for 3d anmitaion adobe certification included":[29500,36875],"zbrush 3d":[29500,36875],"diploma course in animation, multimedia & designig adobe certification included":[65000,81250],"adobe premier pro - video editing (adobe certificate only in combo of photoshop + premier pro)":[25000,31250],"filmora ( video editing )":[10000,12500],"adobe after effect - visual effects adobe certification included":[25000,31250],"doap - diploma in office automation & publishing ditom (diploma in it & office management) indian govt (skill development ministry) certificate -nsdc":[22500,28125],"diploma in computer application (dca) indian govt (skill development ministry) certificate -nsdc":[20000,25000],"computer anudeshak exam / vacancy full syllabus & practice":[25000,31250],"computer anudeshak exam":[25000,31250],"vacancy full syllabus & practice":[25000,31250],"computer teacher training diploma":[33500,41875],"rpsc computer teacher training vacancy 2021 14601 posts 80% syllabus will be covered gk & reasoning not to be covered (20%) to be covered : professional knowledge paper (70%) general english paper (10%)":[17700,22125],"rsmssb ia - informatics assistant - suchna sahayak ( computer paper -1 ) 2021 vacancy typing charges extra - for phase 2, if phase-1 is pass":[11800,14750],"computer proficiency test ( cpt ) microsoft office certificate (microsoft office specialist, mos) included":[5900,7375],"pgdca (distance mode is discountinued from govt, only regular is possible)":[26000,32500],"nielit (national institute of electronics & information technology) / doeacc o level (exams conduct in jan & july) without classes with practicals & lab (don't give this option in general to anyone) - fees rs 37,500/-":[18000,22500],"nielit (national institute of electronics & information technology) / doeacc a level (exams conduct in jan & july) a level with class 65000/":[40000,100000],"ccc ( course on computer concepts )by nielit":[3800,4200],"ccc plus ( course on computer concepts plus )by nielit":[4000,5000],"ecc ( expert computer course ) by nielit":[4500,5625],"acc ( awareness in computer concepts )by nielit with class fees 3750":[2500,3125],"mca from uot ( deepshikha group ) no classes / regular degree exams online / offline depending on university":[180000,225000],"bca from uot ( deepshikha group ) no classes / regular degree exams online / offline depending on university":[90000,112500],"mba from sgvu university no classes / exams online / offline depending on university note : 4th sem | 1 project and 3 papers | need to be submitted by student depends on university":[59000,73750],"mba with advanced specialization from sgvu university no classes / exams online / offline depending on university":[80000,100000],"bba from sgvu university no classes / exams online / offline depending on university":[75000,93750],"ba from no classes / exams online / offline depending on university":[15000,18750],"mcom from sgvu university no classes / exams online / offline depending on university":[48000,60000],"dpharma from uot university (jaipur) diploma in pharmecy no classes / exams online / offline depending on university":[302250,377813],"b.a. from jnu (history/pol science/sociology)":[55047,68809],"b.a. from jnu (history":[55047,68809],"pol science":[55047,68809],"sociology)":[55047,68809],"b.com from jnu":[55047,68809],"bsc in maths or bio from jnu":[55047,68809],"nios (10th or 12th) - open school only admissions, no classes studens should be able to read/write and need to have some subject knowledge":[18000,23000],"early childhood care and education ( ecce ) by nios":[15000,18750],"web designing course with project & logo design 10 days photoshop & coreldraw indian govt (skill development ministry) certificate -nsdc":[10000,12500],"ui-ux designing indian govt (skill development ministry) certificate -nsdc":[25000,31250],"java script":[4800,6000],"web designing diploma course advanced web designing, php/java/python (any one)development , c programming, interview skills & digital marketing diploma indian govt (skill development ministry) certificate -nsdc google certificate included":[38500,48000],"core php & mysql - web development indian govt (skill development ministry) certificate -nsdc":[7900,9875],"full stack ( php & web design ) indian govt (skill development ministry) certificate -nsdc":[16500,25000],"full stack ( python & web design ) indian govt (skill development ministry) certificate -nsdc":[16500,25000],"full stack ( web design & python with django framework ) indian govt (skill development ministry) certificate -nsdc":[28500,35625],"full stack ( web design & react js with mongo db ) indian govt (skill development ministry) certificate -nsdc":[33500,45000],"full stack ( .net ) indian govt (skill development ministry) certificate -nsdc":[55000,68750],"full stack ( java ) indian govt (skill development ministry) certificate -nsdc":[16500,25000],"blockchain certification course":[20650,25813],"cake php / advanced php":[14750,18438],"cake php":[14750,18438],"advanced php":[14750,18438],"google certified digital marketing (seo / smo) / internet marketing / online marketing with ai (artifical intelligence) indian govt (skill development ministry) certificate -nsdc google partner, offering google cetificate with nominal cost ! rcadm (rkcl) only for rajasthan certificate for rs 1000/- extra":[17500,22500],"google certified digital marketing (seo / smo) with wordpress / internet marketing / online marketing with ai (artifical intelligence) indian govt (skill development ministry) certificate -nsdc google partner, offering google cetificate with nominal cost ! rcadm (rkcl) only for rajasthan certificate for rs 1000/- extra":[22500,30000],"e-commerce / ecommerce e-commerce certification course google partner, offering google cetificate with nominal cost !":[17500,22500],"wordpress- cms framework":[8500,10625],"shopify e commerce platform ( web development )":[12500,15625],"affiliate marketing indian govt (skill development ministry) certificate -nsdc google partner, offering google cetificate in nominal cost !":[17500,21875],"magento framework for ecommerece":[22500,28125],"angular js":[15000,18750],"html5":[5000,6250],"css 5.01":[5000,6250],"11th / 12th cbse book it":[22000,27500],"11th":[22000,27500],"12th cbse book it":[22000,27500],"dreamweaver":[5900,7375],"node js":[20500,25625],"mongo db":[20500,25625],"mean/mern stack development":[40000,50000],"mean":[40000,50000],"mern stack development":[40000,50000],"laravel (php based mvc framework)":[22000,27500],"n+ - networking basics indian govt (skill development ministry) certificate -nsdc":[5900,7375],"a+ - hardware diploma indian govt (skill development ministry) certificate -nsdc":[11500,14375],"chip level hardware / laptop repairing indian govt (skill development ministry) certificate -nsdc":[22500,28125],"hardware & networking diploma chne ( certified hardware and networking engineer) indian govt (skill development ministry) certificate -nsdc ccc govt certificate included":[55000,70000],"mobile repairing course":[35500,44375],"ethical hacking ( cyber security) - ceh syllabus indian govt (skill development ministry) certificate -nsdc":[14750,18438],"ccna (global certification) (200-120) advanced (world class lab in house) cisco certified network administrator cisco routers 1841, 2811,2611xm) ios15 switches (2950) l3 switch 3550 indian govt (skill development ministry) certificate -nsdc":[14500,18125],"ccnp lab is ready and accessible to all locations / centers":[38500,48125],"ccnp lab is ready and accessible to all locations":[38500,48125],"centers":[38500,48125],"mcsa ( microsoft certified solutions associate ) - windows server - 2012":[38500,48125],"linux / rhce / red hat certification training":[17700,22125],"linux":[17700,22125],"rhce":[17700,22125],"red hat certification training":[17700,22125],"cloud computing":[15500,19375],"devops ( development operations )":[27500,34375],"devops with aws diploma ( development operations )":[42000,55000],"openstack / aws cloud / azure amazon web services cloud":[21000,26250],"openstack":[21000,26250],"aws cloud":[21000,26250],"azure amazon web services cloud":[21000,26250],"cloud admin - salesforce-admin":[25000,31250],"cloud development - salesforce - development":[40000,50000],"oracle dba -oca level":[30000,37500],"oracle dba - ocp level":[55000,68750],"- oracle admin i":[35000,43750],"- oracle admin ii":[20000,25000],"electrical cad ( autocad )":[12500,15625],"embedded systems":[17700,22125],"advanced robotics for seniors / engineers":[17700,22125],"advanced robotics for seniors":[17700,22125],"engineers":[17700,22125],"arduino (uno & mega)":[17700,22125],"rasberry pi with python basics":[17700,22125],"pcb designing":[17700,22125],"solar energy":[17700,22125],"solar + pvsyst + sketchup + autocad ( diploma course )":[47200,59000],"robotics & embedded systems":[29500,36875],"plc/scada beginner course- 30 days only simulation not machine or hardware":[12500,15625],"plc scada certificate course - 45 days only simulation not on machine or hardware":[17500,21875],"plc/scada ( job oriented) diploma course industrial automation engineer only simulation not on machine or hardware":[55000,68750],"vlsi vhdl":[25000,31250],"matlab simulink":[22000,27500],"ai - artificial intelligency":[17700,22125],"machine learning (ml)":[17700,22125],"machine learning diploma course ai (artificial intelligency) with machine learning & python basics (data science diploma) indian govt (skill development ministry) certificate -nsdc":[32000,50000],"iot - internet of things with python":[17700,22125],"python indian govt (skill development ministry) certificate -nsdc":[7500,9500],"advanced python - django framework":[17500,21875],"r programming language":[23600,29500],"bigdata & hadoop admin":[20500,25625],"big data & hadoop development":[26500,33125],"c programming":[3500,4375],"c++ programming":[3000,3750],"c/c++ combo (one time payment)":[5700,7125],"c++ combo (one time payment)":[5700,7125],"dsa using c (data structure & algorithm )":[11500,14375],"core java (j2se)":[5900,7375],"advanced java (j2ee)":[10700,13375],"comprehensive java (core + advanced java)":[15000,18750],"kotlin":[9500,11875],"complete android with kotlin combo":[22500,28125],"project oriented android course practical based, live project in the end":[13500,16875],"complete android with java combo":[17700,22125],"dart":[12000,15000],"flutter":[18000,22500],"apple certified iphone / ios / mobile with objective c or swift students must carry his own apple device for practicals etc. apple certification included":[50000,62500],"react native app develoment":[17700,22125],"ionic app develoment / hybrid app development":[21000,26250],"ionic app develoment":[21000,26250],"hybrid app development":[21000,26250],"c# programming (c sharp) .net":[9000,11250],"asp .net / vb .net advanced":[10700,13375],"asp .net":[10700,13375],"vb .net advanced":[10700,13375],".net mvc":[17700,22125],"sharepoint":[25000,31250],"ocjp (oracle certification) preparation java certification exam preparation":[12000,15000],"dcs diploma in computer science software development diploma course ( programming & s/w development )":[33500,41875],"unity - game development course --with c sharp 35000/ rs":[33000,41250],"unity - game development course --with c sharp 35000":[33000,41250],"job oriented istqb software testing certificate course istqb certificate cost 10000-15000 (extra amount)":[40500,50625],"manual(software ) testing course":[15500,19375],"selenium in depth - professional advanced course includes java":[32500,40625],"jmeter - performance testing":[29500,36875],"qtp in depth - professional advanced course":[25000,31250],"cad / cam (electrical/civil/mechanical/interior/architecture) advance autocad, includes 3d":[8500,10625],"hvac":[29500,36875],"mep ( mechanical electrical plumbing )":[32500,40625],"creo pro-e":[17500,21875],"catia automobile designing course":[22000,27500],"unigraphic nx":[15500,19375],"ansys":[35000,43750],"solidworks":[21000,26250],"fusion 360":[22500,28125],"cnc programming only simulation not on machine or hardware":[25000,31250],"primavera (project management tool)":[20000,25000],"3ds max for interior & architecture designing course (3d max)":[13000,16250],"v-ray (veeray)":[9500,11875],"3ds max with v-ray combo indian govt (skill development ministry) certificate -nsdc":[20000,25000],"diploma course in interior designing & architecture":[23500,29375],"diploma course in interior designing & architecture international autodesk certificate included":[45500,56875],"mx road":[22500,28125],"revit architecture":[18500,23125],"enscape course":[17500,21875],"d5 render course":[35000,43750],"etabs":[25000,30000],"corona course":[22500,28125],"lumion":[15500,19375],"staad pro v8i structural designing course":[18500,23125],"ms project":[25000,31250],"artcam":[25000,31250],"civil 3d":[22000,27500],"mxroad":[25000,31250],"google sketchup":[12500,15625],"google sketchup vray / veeray":[20000,25000],"google sketchup vray":[20000,25000],"veeray":[20000,25000],"rhino 3d / computerized jewellery designig course":[38000,47500],"rhino 3d":[38000,47500],"computerized jewellery designig course":[38000,47500],"computerized jewellery designing certificate course( 3d rhino 3d )":[45000,56250],"matrix 3d cad jewellery design":[45000,56250],"pre-dac / c-cat for c-dac admission only computer paper (section-b)":[7500,9375],"robotics for kids ( for age : 5 + years ) ** kits are available for practical, but will not be given for home* microsoft certificate (microsoft technology associate, mta (temporarily not available)) included":[9000,11250],"ntt ( nursery teacher training ) for nursery to prep class":[29500,36875],"nptt ( nursery & primary teacher training ) for nursery to v class":[33040,41300],"brain key (gmit, dmit, mi - multiple intelligence test) fingerprint never changes in life and this test need to be done only once in lifetime, age can be any !":[5900,7375],"c-cat (cdac entrance exam)":[20650,25813],"nimcet (mca entrance exam)":[29500,36875],"adca":[120000,150000],"advanced diploma in computer application":[120000,150000],"adca - advanced diploma in computer application":[120000,150000],"apds":[120000,150000],"advanced programme in data science":[120000,150000],"apds - advanced programme in data science":[120000,150000],"adda":[120000,150000],"advanced diploma in data ( business ) analytics course":[120000,150000],"adda - advanced diploma in data ( business ) analytics course":[120000,150000],"adchn":[120000,150000],"advanced diploma in computer hardware and networking":[120000,150000],"adchn - advanced diploma in computer hardware and networking":[120000,150000],"dam 3d":[120000,150000],"diploma in 3d animation and multimedia":[120000,150000],"dam 3d - diploma in 3d animation and multimedia":[120000,150000],"adwdd":[100000,125000],"advanced diploma in web development and design":[100000,125000],"adwdd - advanced diploma in web development and design":[100000,125000],"mpdm":[120000,150000],"master program in digital marketing":[120000,150000],"mpdm - master program in digital marketing":[120000,150000],"adeh":[120000,150000],"advanced diploma in ethical hacking":[120000,150000],"adeh - advanced diploma in ethical hacking":[120000,150000],"adjd":[120000,150000],"advanced diploma in jewellery design":[120000,150000],"adjd - advanced diploma in jewellery design":[120000,150000],"dafa":[100000,125000],"diploma in advanced finance accounting with sap-fico":[100000,125000],"dafa - diploma in advanced finance accounting with sap-fico":[100000,125000],"adid":[120000,150000],"advanced diploma in interior design":[120000,150000],"adid - advanced diploma in interior design":[120000,150000],"adma":[110000,137500],"advanced diploma in mobile app":[110000,137500],"adma - advanced diploma in mobile app":[110000,137500],"adgd":[120000,150000],"advanced diploma in game development":[120000,150000],"adgd - advanced diploma in game development":[120000,150000],"adsm":[100000,125000],"advanced diploma in stock marketing":[100000,125000],"adsm - advanced diploma in stock marketing":[100000,125000],"adftd":[120000,150000],"advanced diploma in fashion & textile design":[120000,150000],"adftd - advanced diploma in fashion & textile design":[120000,150000],"adce":[120000,150000],"advanced diploma in civil engineering":[120000,150000],"adce - advanced diploma in civil engineering":[120000,150000],"adhrm":[100000,125000],"advanced diploma in human resource management":[100000,125000],"adhrm - advanced diploma in human resource management":[100000,125000],"adsms":[100000,125000],"advanced diploma in sales & marketing skills":[100000,125000],"adsms - advanced diploma in sales & marketing skills":[100000,125000],"microsoft office specialist":[9000,9000],"mos":[9000,9000],"microsoft office specialist (mos)":[9000,9000],"rkcl certificate in basic digital marketing":[9000,9000],"rcdm":[9000,9000],"rkcl certificate in basic digital marketing (rcdm)":[9000,9000],"rkcl certificate in advanced digital marketing":[14000,14000],"rcadm":[14000,14000],"rkcl certificate in advanced digital marketing (rcadm)":[14000,14000],"rkcl certificate in dtp (desktop publishing)":[4000,4000],"rcdtp":[4000,4000],"rkcl certificate in dtp (desktop publishing) (rcdtp)":[4000,4000],"rkcl certificate in basic graphic designing":[7000,7000],"rcgd":[7000,7000],"rkcl certificate in basic graphic designing (rcgd)":[7000,7000],"rkcl certificate in advanced graphic designing":[10000,10000],"rcagd":[10000,10000],"rkcl certificate in advanced graphic designing (rcagd)":[10000,10000],"rkcl certificate in web development using php":[7000,7000],"rcwdphp":[7000,7000],"rkcl certificate in web development using php (rcwdphp)":[7000,7000],"rkcl certificate in web designing using react":[7000,7000],"rcwds":[7000,7000],"rkcl certificate in web designing using react (rcwds)":[7000,7000],"rkcl certificate in basic python programming":[3000,3000],"rcbpp":[3000,3000],"rkcl certificate in basic python programming (rcbpp)":[3000,3000],"rkcl certificate in advanced python programming":[6000,6000],"rcapp":[6000,6000],"rkcl certificate in advanced python programming (rcapp)":[6000,6000],"rajasthan state certificate in spoken english & personality development - basic level":[6000,6000],"rs-csep basic level":[6000,6000],"rajasthan state certificate in spoken english & personality development - basic level (rs-csep basic level)":[6000,6000],"rajasthan state certificate in spoken english - faculty mode":[6000,6000],"rs-csep faculty mode":[6000,6000],"rajasthan state certificate in spoken english - faculty mode (rs-csep faculty mode)":[6000,6000],"rajasthan state certificate in spoken english & personality development - advanced level":[10000,10000],"rs-csep advanced level":[10000,10000],"rajasthan state certificate in spoken english & personality development - advanced level (rs-csep advanced level)":[10000,10000],"course_name":[1,1],"course_id":[1,1],"dassault catia v5 automotive & aerospace 3d surface cad":[35500,44375],"maxon zbrush digital 3d sculpting & character design":[47500,59375],"react native cross-platform mobile app development":[28500,35625],"full-stack microsoft .net core & c# enterprise development":[88000,110000],"salesforce certified administrator & crm cloud setup":[40000,50000],"tableau visual analytics & executive bi storytelling":[36500,45625],"adobe indesign editorial, magazine & book layout design":[14500,18125],"blender 3d modeling, rigging & character animation":[33000,41250],"autodesk civil 3d land survey, grading & highway bim":[35500,44375],"autodesk maya 3d character animation & vfx":[47500,59375],"figma ui/ux prototyping, wireframing & design systems":[21000,26250],"manual software qa testing, jira & live test cases":[25000,31250],"angular & typescript single-page web application development":[25000,31250],"node.js & express.js scalable rest api development":[34000,42500],"intuit quickbooks global bookkeeping & us/uk accounting":[56000,70000],"devops foundations (git, linux, jenkins ci/cd & docker)":[44000,55000],"complete android mobile app development with java combo":[29500,36875],"busy accounting, inventory & gst billing software":[22500,28125],"sap pp (production planning & manufacturing erp)":[96000,120000],"sap sd (sales, billing & distribution erp)":[96000,120000],"microsoft project (ms project) planning, gantt & resource tracking":[40000,50000],"siemens nx (unigraphics) cad/cam/cae mold & product design":[25000,31250],"it business analyst (brd, frd, srs & agile scrum)":[33000,41250],"ms excel vba macros & workflow automation":[14500,18125],"r programming for statistical computing & data science":[39000,48750],"nielit 'a' level \u2014 1.5-year govt. of india advanced it diploma":[88000,110000],"nielit 'a' level":[88000,110000],"red hat enterprise linux (rhel / rhcsa & rhce) system admin":[28500,35625],"c# (c-sharp) & .net object-oriented programming":[15000,18750],"job-oriented full-stack qa & istqb software testing":[65000,81250],"oet (occupational english test) for healthcare professionals":[34000,42500],"spoken & written french language \u2014 delf a1 beginner":[36000,45000],"spoken & written french language":[39000,48750],"laravel php modern full-stack mvc web development":[36500,45625],"sap hcm (human capital & hr payroll erp)":[93000,116250],"ansys finite element analysis (fea) & cfd simulation":[54500,68125],"autodesk fusion 360 cloud 3d cad, cam & 3d printing":[35000,43750],"csi etabs high-rise building structural analysis & design":[39000,48750],"d5 render ai-assisted real-time architectural visualization":[54500,68125],"enscape real-time 3d architectural walkthrough & vr":[27500,34375],"lumion 3d landscape & architectural animation walkthrough":[24500,30625],"shopify d2c store creation & dropshipping e-commerce":[19500,24375],"cisco ccnp enterprise core & advanced networking":[60000,75000],"microsoft windows server & active directory administration (mcsa)":[60000,75000],"salesforce apex & lightning web components (lwc) development":[62000,77500],"selenium webdriver automation testing with java/python":[50500,63125],"pte academic computer-based test prep":[33000,41250],"spoken & written french language \u2014 delf a2 elementary":[39000,48750],"spoken & written german language \u2014 goethe a2 elementary":[53000,66250],"spoken & written german language":[53000,66250],"toefl ibt study-abroad english test preparation":[33000,41250],"48":[42667,53333],"total / average":[42667,53333],"rs-cit (rajasthan govt. & rkcl computer course)":[4200,5250],"rs-cit - a course by rajasthan govt & vmou":[4200,5250],"rs-cit":[4200,5250],"spoken english & public speaking":[5500,8000],"tallyprime with gst":[8850,11063],"tally prime + gst (tally authorized bengaluru cert)":[8850,11063],"digital marketing, seo & meta/google ads":[17500,22500],"google certified digital marketing (3.5 to 4 months)":[17500,22500],"basic computer & ms office":[3500,4375],"ms office 365 (word, excel & powerpoint)":[7500,10000],"microsoft certified ms office":[7500,10000],"ms office 365":[7500,10000],"cap":[16500,22500],"cap \u2014 certified accounts professional (tally, gst & tax)":[16500,22500],"cap ( certified accounts professional)":[16500,22500],"advanced ms excel & mis formulas":[3000,3750],"basic & advanced ms excel combo":[4700,5875],"python programming":[7500,9500],"python":[7500,9500],"graphic design diploma (photoshop, illustrator, coreldraw & indesign)":[20000,30000],"graphic designing diploma without ai":[20000,30000],"graphic design diploma":[20000,30000],"diploma in data analytics (excel, sql & bi)":[37000,46250],"diploma in data analytics or analysis ( beginner)":[37000,46250],"autocad (2d & 3d)":[8500,10625],"cad / cam":[8500,10625],"autocad":[8500,10625],"nielit ccc (govt. exam computer course)":[3800,4200],"ccc ( course on computer concepts ) by nielit":[3800,4200],"nielit ccc":[3800,4200],"c & c++ programming combo":[5700,7125],"english touch typing (govt & court exams)":[2800,3500],"english touch typing":[2800,3500],"data science & machine learning with python":[17700,22125],"website design (html, css, js & live portfolio)":[10000,12500],"web designing course with project & logo design":[10000,12500],"website design":[10000,12500],"adobe premiere pro video editing":[25000,31250],"adobe premier pro - video editing":[25000,31250],"rs-cfa":[6000,7500],"rs-cfa \u2014 rajasthan govt. financial accounting certificate":[6000,7500],"rs-cfa (rajasthan govt & vmou accounting course)":[6000,7500],"adca \u2014 advanced diploma in computer applications":[120000,150000],"adca \u2014 advanced diploma in computer application":[120000,150000],"dca":[20000,25000],"dca \u2014 diploma in computer applications (6 months)":[20000,25000],"diploma in computer application (dca)":[20000,25000],"adeh \u2014 advanced diploma in cyber security & ethical hacking":[120000,150000],"adeh \u2014 advanced diploma in ethical hacking":[120000,150000],"nielit 'o' level (1-year govt. it diploma)":[40500,50625],"nielit / doeacc o level (1 year)":[40500,50625],"full-stack python web development":[16500,25000],"full stack ( python & web design )":[16500,25000],"pgdca":[26000,32500],"pgdca \u2014 post graduate diploma in computer applications":[26000,32500],"pgdca (1 year university post graduate diploma)":[26000,32500],"sap fico (finance & controlling erp)":[50000,55000],"sap (systems applications and products in data processing) - fico (financial & controlling)":[50000,55000],"sap fico":[50000,55000],"ethical hacking & cyber security (ceh)":[14750,18438],"ethical hacking ( cyber security) - ceh syllabus":[14750,18438],"adda \u2014 advanced diploma in data & business analytics":[120000,150000],"adda \u2014 advanced diploma in data ( business ) analytics course":[120000,150000],"diploma in banking & finance (bfsi)":[21000,26250],"diploma in banking & finance":[21000,26250],"e-commerce management (amazon, flipkart & d2c)":[17500,22500],"e-commerce / ecommerce":[17500,22500],"e-commerce management":[17500,22500],"mpdm \u2014 master program in ai digital marketing":[120000,150000],"mpdm \u2014 master program in digital marketing":[120000,150000],"hindi typing \u2014 krutidev & mangal (govt exams)":[5900,7375],"core java programming":[5900,7375],"basic ms excel":[2800,3500],"cia":[18500,23125],"cia \u2014 certified industrial accountant (tally, gst, tds & audit)":[18500,23125],"cia ( diploma in certified industrial accountant )":[18500,23125],"adobe photoshop":[5000,6250],"full-stack java web development":[16500,25000],"full stack ( java )":[16500,25000],"nielit ccc plus":[4000,5000],"ccc plus by nielit":[4000,5000],"ielts academic & general preparation":[14750,18438],"apds \u2014 advanced programme in data science & ai":[120000,150000],"apds \u2014 advanced programme in data science":[120000,150000],"dam 3d \u2014 diploma in 3d animation, vfx & multimedia":[120000,150000],"dam 3d \u2014 diploma in 3d animation and multimedia":[120000,150000],"artificial intelligence (ai) foundations":[17700,22125],"ai - artificial intelligence":[17700,22125],"nios 10th / 12th open schooling":[21000,26250],"nios (10th or 12th) open school":[21000,26250],"dafa \u2014 diploma in corporate finance, tallyprime & sap fico":[100000,125000],"dafa \u2014 diploma in advanced finance accounting with sap-fico":[100000,125000],"desktop publishing (dtp \u2014 coreldraw, photoshop & indesign)":[10000,12500],"desktop publishing (dtp":[10000,12500],"dtp - desk top publishing ( for publishing & printing work)":[10000,12500],"desktop publishing":[10000,12500],"generative ai, chatgpt & office productivity":[6000,7500],"smart ai skills for beginners":[6000,7500],"coreldraw graphic & print design":[5000,6250],"high court & ldc computer efficiency test":[10000,12500],"efficiency test":[10000,12500],"autodesk 3ds max (3d interior & architecture)":[13000,16250],"3ds max for interior & architecture designing":[13000,16250],"autodesk 3ds max":[13000,16250],"diploma in mis reporting, excel & sql":[20500,25625],"diploma in mis and data analysis":[20500,25625],"diploma in frontend web design & ui":[38500,48000],"web designing diploma course":[38500,48000],"data structures & algorithms (dsa in c/c++)":[11500,14375],"diploma in interior design & 3d architecture (6 months)":[45500,56875],"diploma course in interior designing & architecture (6 months)":[45500,56875],"nielit acc":[2500,3125],"nielit acc \u2014 awareness in computer concepts":[2500,3125],"acc (awareness in computer concepts) by nielit":[2500,3125],"stock market, technical analysis & price action":[38500,48125],"stock market (trading advanced)":[38500,48125],"c++ object-oriented programming":[3000,3750],"3d jewellery cad design (rhino 3d & matrix)":[38000,47500],"rhino 3d / computerized jewellery designing course":[38000,47500],"ui/ux design with figma":[25000,31250],"ui-ux designing":[25000,31250],"doap \u2014 diploma in office automation, tally & publishing":[22500,28125],"doap":[22500,28125],"doap - diploma in office automation & publishing":[22500,28125],"adid \u2014 advanced diploma in interior design & 3d visualization":[120000,150000],"adid \u2014 advanced diploma in interior design":[120000,150000],"sql database & data querying":[8500,10625],"sql":[8500,10625],"microsoft power bi & interactive dashboards":[22000,27500],"power bi":[22000,27500],"cisco ccna (routing & switching)":[14500,18125],"ccna (global certification) (200-120) advanced":[14500,18125],"cisco ccna":[14500,18125],"personality development & public confidence":[5500,6875],"autodesk artcam (2d/3d cnc router & wood design)":[25000,31250],"autodesk artcam":[25000,31250],"complete java developer diploma (core + advanced java)":[15000,18750],"adwdd \u2014 advanced diploma in web design & full-stack development":[100000,125000],"adwdd \u2014 advanced diploma in web development and design":[100000,125000],"mern full-stack web development":[40000,50000],"cnc & vmc programming (g-code & m-code)":[25000,31250],"cnc programming":[25000,31250],"cnc & vmc programming":[25000,31250],"german language (goethe a1 beginner)":[28000,35000],"german language (beginner level) a1":[28000,35000],"german language":[28000,35000],"html5 web foundations":[5000,6250],"mba":[61000,76250],"mba \u2014 master of business administration (2 years, ugc)":[61000,76250],"uni-v05":[61000,76250],"mba distance / online (ugc entitled)":[61000,76250],"php & mysql web development":[7900,9875],"core php & mysql - web development":[7900,9875],"comptia a+ pc hardware & troubleshooting":[11500,14375],"a+ - hardware diploma":[11500,14375],"sap mm (materials management erp)":[55000,60000],"sap - mm":[55000,60000],"sap mm":[55000,60000],"gst return filing, e-invoicing & e-way bill":[5000,6250],"gst ( a certificate course verifiable from tally academy)":[5000,6250],"javascript (es6+)":[4800,6000],"javascript":[4800,6000],"solidworks 3d mechanical cad":[21000,26250],"aws, azure & devops cloud computing":[21000,26250],"openstack / aws cloud / azure":[21000,26250],"diploma in data science, machine learning & ai":[32000,50000],"machine learning diploma course":[32000,50000],"wordpress website design":[8500,10625],"tallyprime, gst & advanced excel mis combo (plus)":[11000,13750],"tallyprime + gst + advanced excel plus":[11000,13750],"bca":[64000,64000],"bca \u2014 bachelor of computer applications (3 years, ugc)":[64000,64000],"uni-v03":[64000,64000],"vgu distance bca (3 years)":[64000,64000],"spoken english, personality dev & interview combo (plus)":[11500,15500],"spoken english + personality dev + interview plus":[11500,15500],"advanced diploma in data analytics, power bi & python":[50000,62500],"diploma in data analytics or analysis( advanced )":[50000,62500],"advanced excel, power bi & ai mis automation (plus)":[14500,18125],"advanced excel + vba macros plus":[14500,18125],"complete ms excel & ai copilot combo (plus)":[6000,7500],"combo of basic + advanced excel with ai plus":[6000,7500],"graphic design, ai creative tools & adobe cert diploma (plus)":[25500,35500],"graphic designing diploma with ai & adobe plus":[25500,35500],"advanced performance marketing, ga4 & ai automation":[22500,30000],"google certified digital marketing (4-5 months)":[22500,30000],"autocad 2d/3d + revit architecture bim combo (plus)":[24500,30625],"autocad + revit architecture bim plus":[24500,30625],"sketchup 3d interior & space modeling":[12500,15625],"diploma in data analytics & ai tools (plus)":[39000,48750],"diploma in data analytics beginner with ai plus":[39000,48750],"advanced python & django framework":[17500,21875],"full-stack python, django, react & genai diploma (plus)":[22500,28125],"full stack (python) + smart ai plus":[22500,28125],"comptia network+ (n+) networking":[5900,7375],"n+ - networking basics":[5900,7375],"comptia network+":[5900,7375],"oracle primavera p6 project planning":[20000,25000],"adchn \u2014 advanced diploma in hardware, ccna & cloud networking":[120000,150000],"adchn \u2014 advanced diploma in computer hardware and networking":[120000,150000],"react.js & mongodb frontend stack":[33500,45000],"full stack ( web design & react js with mongo db )":[33500,45000],"certificate diploma in interior design & autocad (4 months)":[23500,29375],"diploma course in interior designing & architecture (3-4 months)":[23500,29375],"autocad + 3ds max + v-ray interior design combo (plus)":[25500,31875],"autocad + 3ds max + v-ray interior plus":[25500,31875],"premiere pro video editing + photoshop combo (plus)":[29500,36875],"premiere pro + photoshop + adobe cert plus":[29500,36875],"adobe illustrator":[10000,12500],"ms-cit (maharashtra govt. & mkcl computer course)":[6000,7500],"ms-cit":[6000,7500],"interior design, 3ds max & v-ray studio diploma (plus)":[54500,68125],"6m interior design diploma + enscape vr plus":[54500,68125],"wondershare filmora video editing":[10000,12500],"filmora (video editing)":[10000,12500],"dfa \u2014 1-year diploma in financial accounting & taxation":[37500,46875],"dfa":[37500,46875],"dfa ( diploma in financial accounting)":[37500,46875],"autodesk revit architecture (3d bim)":[18500,23125],"mdgai \u2014 master diploma in generative ai & digital skills":[150000,187500],"mdgai":[150000,187500],"mdgai \u2014 master diploma in generative ai and digital career skills":[150000,187500],"advanced data analytics, power bi, python & genai (plus)":[52500,65625],"diploma in data analytics advanced with ai plus":[52500,65625],"corporate interview, gd & resume preparation":[5500,6875],"mca":[61000,76250],"mca \u2014 master of computer applications (2 years, ugc)":[61000,76250],"uni-v06":[61000,76250],"mca distance / online (ugc entitled)":[61000,76250],"diploma in mis, excel, sql & ai analytics (plus)":[23000,28750],"diploma in mis and data analysis with ai plus":[23000,28750],"adda plus \u2014 data & business analytics + genai diploma (13 months)":[126000,157500],"adda plus":[126000,157500],"adda-plus":[126000,157500],"adda + generative ai bootcamp plus":[126000,157500],"adobe after effects (motion graphics & vfx)":[25000,31250],"adobe after effect - visual effects":[25000,31250],"adobe after effects":[25000,31250],"premiere pro video editing + after effects vfx studio (plus)":[44000,55000],"premiere pro + after effects motion vfx plus":[44000,55000],"canva pro & social media design":[3500,4375],"flutter mobile app development (android & ios)":[18000,22500],"wordpress, e-commerce & on-page seo combo (plus)":[13500,16875],"wordpress + e-commerce & seo plus":[13500,16875],"adjd \u2014 advanced diploma in 3d cad jewellery design":[120000,150000],"adjd \u2014 advanced diploma in jewellery design":[120000,150000],"diploma in it hardware, networking & cloud (chne)":[55000,68750],"hardware & networking diploma chne":[55000,68750],"chaos v-ray photorealistic rendering":[9500,11875],"bba":[64000,80000],"bba \u2014 bachelor of business administration (3 years, ugc)":[64000,80000],"uni-v02":[64000,80000],"bba distance / online (ugc entitled)":[64000,80000],"advanced java (j2ee, jsp & servlets)":[10700,13375],"advanced java":[10700,13375],"staad.pro structural analysis & design":[18500,23125],"staad pro v8i structural designing":[18500,23125],"adce \u2014 advanced diploma in civil cad, revit bim & structural design":[120000,150000],"adce \u2014 advanced diploma in civil engineering":[120000,150000],"b.com \u2014 bachelor of commerce (3 years, ugc)":[46000,57500],"b.com":[46000,57500],"uni-v04":[46000,57500],"b.com distance / online (ugc entitled)":[46000,57500],"129 active core courses (113 base + 16 plus)":[30731,38457],"total catalog":[30731,38457],"295 legacy aliases preserved":[30731,38457],"rscit":[4200,5250],"computer basics":[4500,5625],"basic computer":[4500,5625],"ms office":[5500,6875],"basic & adv excel":[6500,8125],"tally + gst":[8850,11063],"tallyprime + gst":[8850,11063]};

/* --------------------------------------------------------------------------
 * 1. UNIVERSAL CacheService.getAll() KEY-UNMAPPING HEALER + 0-RPC EXEC URL
 * -------------------------------------------------------------------------- */
(function installUniversalCacheAndExecFastPathsV253_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;

  try {
    if (typeof CacheService !== 'undefined' && CacheService && !CacheService.__smyk253Healed) {
      var prevGetScriptCache = CacheService.getScriptCache;
      if (typeof prevGetScriptCache === 'function') {
        var sdaTag = (typeof SDA239_CACHE_TAG === 'string' && SDA239_CACHE_TAG) ? SDA239_CACHE_TAG : '_SDA2471';
        CacheService.getScriptCache = function() {
          var c = prevGetScriptCache.apply(CacheService, arguments);
          if (!c || c.__smyk253ProxyFixed || c.__smyk251ProxyFixed || c.__sda247GetAllFixed) return c;
          var origGetAll = c.getAll;
          if (typeof origGetAll !== 'function') return c;

          var healed = Object.create(c);
          healed.__smyk253ProxyFixed = true;
          healed.get = function(k) { return c.get(k); };
          healed.put = function(k, v, t) { return t !== undefined ? c.put(k, v, t) : c.put(k, v); };
          healed.putAll = function(o, t) { return t !== undefined ? c.putAll(o, t) : c.putAll(o); };
          healed.remove = function(k) { return c.remove(k); };
          healed.removeAll = function(ks) { return c.removeAll(ks); };
          healed.getAll = function(keysArr) {
            var reqKeys = Array.isArray(keysArr) ? keysArr : [];
            var rawObj = origGetAll.call(c, reqKeys) || {};
            var out = {};
            var rawKeys = Object.keys(rawObj);
            for (var r = 0; r < rawKeys.length; r++) out[rawKeys[r]] = rawObj[rawKeys[r]];
            for (var i = 0; i < reqKeys.length; i++) {
              var k = String(reqKeys[i] || '');
              if (out[k] !== undefined) continue;
              var cand1 = (k + sdaTag).slice(0, 240);
              if (rawObj[cand1] !== undefined) { out[k] = rawObj[cand1]; continue; }
              for (var j = 0; j < rawKeys.length; j++) {
                if (rawKeys[j].indexOf(k) === 0) { out[k] = rawObj[rawKeys[j]]; break; }
              }
            }
            return out;
          };
          return healed;
        };
        CacheService.__smyk253Healed = true;
      }
    }
  } catch (_eCh253) {}

  // Cache-first resolveExecUrl_ (avoids calling ScriptApp.getService().getUrl() on every fresh worker!)
  if (typeof g.resolveExecUrl_ === 'function' && !g.resolveExecUrl_.__smyk253Fast) {
    var origResolveExec = g.resolveExecUrl_;
    g.resolveExecUrl_ = function() {
      var now = Date.now();
      if (__SMYK_V253_EXEC_URL_RAM__.url && __SMYK_V253_EXEC_URL_RAM__.exp > now) {
        return __SMYK_V253_EXEC_URL_RAM__.url;
      }
      if (g.__smykExecUrlV90 && /\/exec$/i.test(String(g.__smykExecUrlV90))) {
        __SMYK_V253_EXEC_URL_RAM__ = { url: String(g.__smykExecUrlV90), exp: now + 600000 };
        return __SMYK_V253_EXEC_URL_RAM__.url;
      }
      try {
        var cUrl = CacheService.getScriptCache().get('SMYK_EXEC_URL90');
        if (cUrl && /\/exec$/i.test(cUrl)) {
          g.__smykExecUrlV90 = cUrl;
          __SMYK_V253_EXEC_URL_RAM__ = { url: cUrl, exp: now + 600000 };
          return cUrl;
        }
      } catch (_eCe) {}
      var resolved = String(origResolveExec.apply(this, arguments) || '').replace(/\/macros\/u\/\d+\/s\//i, '/macros/s/');
      if (resolved) {
        __SMYK_V253_EXEC_URL_RAM__ = { url: resolved, exp: now + 600000 };
      }
      return resolved;
    };
    g.resolveExecUrl_.__smyk253Fast = true;
  }

  // Single-RPC 28-chunk reader for smyk240GetMaxGzipCache_ + Z2 createHtmlOutput fast-exit
  if (typeof g.smyk240GetMaxGzipCache_ === 'function' && !g.smyk240GetMaxGzipCache_.__smyk253SingleRpc) {
    var origGetGz240 = g.smyk240GetMaxGzipCache_;
    g.smyk240GetMaxGzipCache_ = function(baseKey) {
      if (!baseKey) return null;
      var ramMap = g.__SMYK_V240_ISOLATE_RAM_CACHE__;
      if (ramMap && ramMap[baseKey] && ramMap[baseKey].exp > Date.now()) {
        return ramMap[baseKey].val;
      }
      try {
        var cache = CacheService.getScriptCache();
        var spec = [baseKey + '_META'];
        for (var s = 0; s < 26; s++) spec.push(baseKey + '_C' + s);
        var got = cache.getAll(spec);
        var metaRaw = got && got[baseKey + '_META'];
        if (!metaRaw) return null;
        var meta = JSON.parse(metaRaw);
        if (!meta || !meta.n || meta.n > 35) return null;
        if (meta.n > 26) return origGetGz240.apply(this, arguments);
        var parts = [];
        for (var i = 0; i < meta.n; i++) {
          if (!got[baseKey + '_C' + i]) return null;
          parts.push(got[baseKey + '_C' + i]);
        }
        var gzBytes = Utilities.base64Decode(parts.join(''));
        var strVal = Utilities.ungzip(Utilities.newBlob(gzBytes, 'application/x-gzip', 'c.gz')).getDataAsString('UTF-8');
        if (ramMap) ramMap[baseKey] = { exp: Date.now() + 300000, val: strVal };
        return strVal;
      } catch (_eGzFast) {
        return origGetGz240.apply(this, arguments);
      }
    };
    g.smyk240GetMaxGzipCache_.__smyk253SingleRpc = true;
  }

  // Instant 0ms fast-exit on Z2's 4.65 MB HTML sanitizer when shell is already pre-compacted & escaped
  if (typeof g.sanitizePortalHtmlShellForSafeSpliceV226_ === 'function' && !g.sanitizePortalHtmlShellForSafeSpliceV226_.__smyk253FastExit) {
    var origSan226 = g.sanitizePortalHtmlShellForSafeSpliceV226_;
    g.sanitizePortalHtmlShellForSafeSpliceV226_ = function(rawHtml) {
      if (typeof rawHtml === 'string' && rawHtml.indexOf('smykSmartFormsAndStatusV253Js') !== -1 && rawHtml.indexOf('smykConcurrencyGovernorV226') !== -1) {
        var fb = rawHtml.indexOf('</body>');
        if (fb !== -1 && fb === rawHtml.lastIndexOf('</body>')) return rawHtml;
      }
      return origSan226.apply(this, arguments);
    };
    g.sanitizePortalHtmlShellForSafeSpliceV226_.__smyk253FastExit = true;
  }
})();

/* --------------------------------------------------------------------------
 * 2. SERVER METRO / NON-METRO CITY TIER + DUMMY 1234 / UTR HARD-BLOCK +
 *    HYGIENE HOOKS (CLOUD_SYNC, RECEIPT IDEMPOTENCY, FOUL-PLAY 4H, PDQ DRAIN)
 * -------------------------------------------------------------------------- */
function smyk253_normKey_(s) {
  return String(s == null ? '' : s).replace(/[\u00A0\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
}

function smyk253_isMetroBranchServer_(branchRaw) {
  var b = smyk253_normKey_(branchRaw);
  if (!b) return false;
  if (SMYK_V253_METRO_BRANCHES_.indexOf(b) !== -1) return true;
  if (/\b(faridabad|ahmedabad|ahemdabad|gandhinagar|jaipur|kota|jodhpur|ajmer|udaipur|alwar|sikar|beawar|chomu|dausa|bhilwara|baran|hanumangarh|churu|kuchaman|lucknow|kanpur|agra|aligarh|azamgarh|dehradun|bhopal|indore|jabalpur|ujjain|surat|vadodara|rajkot|patna|munger|raipur|guwahati|coimbatore|nashik|kolhapur|satara|srinagar)\b/i.test(b)) {
    return false;
  }
  return /^(dl\s*-)|\b(delhi|new delhi|gurugram|gurgaon|mumbai|navi mumbai|thane|mira road|vasai|naigaon|nerul|ghatkopar|kandivali|sion|pune|lohegaon|chinchwad|kondhwa|fc road|greater noida|noida|bengaluru|bangalore|hyderabad|chennai|kolkata)\b/i.test(b);
}

function smyk253_lookupCoursePairServer_(courseName) {
  var k = smyk253_normKey_(courseName);
  if (!k) return null;
  if (SMYK_V253_DUAL_COURSE_FEES_[k]) return SMYK_V253_DUAL_COURSE_FEES_[k];
  var base = smyk253_normKey_(k.split('\u2014')[0].split(' - ')[0]);
  if (base && SMYK_V253_DUAL_COURSE_FEES_[base]) return SMYK_V253_DUAL_COURSE_FEES_[base];
  var noParen = smyk253_normKey_(k.replace(/\([^)]*\)/g, ''));
  if (noParen && SMYK_V253_DUAL_COURSE_FEES_[noParen]) return SMYK_V253_DUAL_COURSE_FEES_[noParen];
  return null;
}

function smyk256_isDummyReceiptNumber_(val) {
  var s = String(val == null ? '' : val).trim();
  if (!s) return false;
  var clean = s.replace(/[^A-Za-z0-9]/g, '').toLowerCase();
  if (!clean) return true;
  if (/^(0+|9{4,})$/.test(clean)) return true;
  if (/^(123|1234|12345|123456|1234567|12345678|123456789|1234567890|0123|01234|4321|9876|98765|0000|9999|test|dummy|sample|na|nil|none|temp)$/.test(clean)) {
    return true;
  }
  return false;
}

function smyk256_isDummyUtrNumber_(val, payMode) {
  var mode = String(payMode == null ? '' : payMode).trim().toLowerCase();
  if (mode === 'cash') return false;
  var s = String(val == null ? '' : val).trim();
  if (!s) return false;
  var clean = s.replace(/[^A-Za-z0-9]/g, '').toLowerCase();
  if (!clean) return false;
  if (/^(0{4,}|1{5,}|2{5,}|3{5,}|4{5,}|5{5,}|6{5,}|7{5,}|8{5,}|9{4,}|1234|12345|123456|1234567|12345678|123456789|1234567890|123456789012|0123456789\d*|0987654321|9876543210\d*|test|dummy|sample|na|nil|none|temp)$/.test(clean)) {
    return true;
  }
  return false;
}

function smyk256_assertValidPaymentFieldsAndLock_(kindLabel, payload) {
  var p = (payload && typeof payload === 'object') ? payload : {};
  var amtRaw = p.feesReceived !== undefined ? p.feesReceived : (p.amount !== undefined ? p.amount : 0);
  var amt = Number(String(amtRaw == null ? '' : amtRaw).replace(/[^0-9.-]/g, '')) || 0;
  var rcpt = String(p.receiptNo !== undefined ? p.receiptNo : (p.rcptNo !== undefined ? p.rcptNo : (p.receiptNumber || ''))).trim();
  var utr = String(p.utr !== undefined ? p.utr : (p.txnRef || p.utrNo || p.transactionId || '')).trim();
  var pMode = String(p.paymentMode || p.mode || '').trim();

  if (amt > 0 && rcpt && smyk256_isDummyReceiptNumber_(rcpt)) {
    throw new Error('Please enter the actual printed Receipt Number from the receipt book (placeholder numbers like "' + rcpt + '" are not allowed).');
  }
  if (utr && smyk256_isDummyUtrNumber_(utr, pMode)) {
    throw new Error('Please enter the genuine bank or UPI Transaction Reference Number from the payment screen (placeholder numbers like "' + utr + '" are not allowed).');
  }
  if (amt <= 0) return null;

  var who = String(p.enrolId || p.enrollmentId || p.mobile || p.studentName || p.paidTo || '').replace(/\s+/g, '').toLowerCase().slice(0, 32);
  var br = String(p.branch || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase().slice(0, 24);
  if (who && (rcpt || utr)) {
    var fpKey = 'SMYK_PAYIDEMP256_' + kindLabel + '_' + br + '_' + who + '_' + Math.round(amt) + '_' + (rcpt || utr).replace(/[^a-zA-Z0-9]/g, '').toLowerCase().slice(0, 24);
    try {
      var sc = CacheService.getScriptCache();
      var existing = sc.get(fpKey);
      if (existing === 'DONE') {
        throw new Error('This payment receipt (Rs. ' + Math.round(amt) + ', Receipt #' + (rcpt || utr) + ') was already saved in the last 2 minutes. Please refresh once before entering another payment.');
      }
      if (existing === 'INFLIGHT') {
        throw new Error('This payment entry is currently saving right now. Please wait 5 seconds and do not click Submit twice.');
      }
      sc.put(fpKey, 'INFLIGHT', 45);
      return {
        markCommitted: function() { try { sc.put(fpKey, 'DONE', 120); } catch (_eOk) {} },
        releaseOnError: function() { try { sc.remove(fpKey); } catch (_eRm) {} }
      };
    } catch (eGuard) {
      if (eGuard && eGuard.message && eGuard.message.indexOf('This payment') === 0) throw eGuard;
    }
  }
  return null;
}

function smyk253_makeReceiptIdempKey_(rowVals) {
  if (!Array.isArray(rowVals) || !rowVals.length) return '';
  var rType = String(rowVals[2] || '').trim().toUpperCase();
  var eid = String(rowVals[3] || '').trim().toUpperCase();
  var brRcpt = String(rowVals[4] || '').replace(/\.0$/, '').trim().toUpperCase();
  var pDate = String(rowVals[12] || '').slice(0, 15).trim();
  var paidAmt = Math.round(Number(String(rowVals[16] || '0').replace(/[^0-9.-]/g, '')) || 0);
  if (!eid || paidAmt <= 0) return String(rowVals[0] || '').trim().toUpperCase();
  return [rType, eid, brRcpt, paidAmt, pDate].join('|');
}

(function installServerSmartFormsAndHygieneHooksV253_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  if (typeof g.V205_BLOCKED_TOOLBAR_FNS_ === 'object' && g.V205_BLOCKED_TOOLBAR_FNS_) {
    g.V205_BLOCKED_TOOLBAR_FNS_.RUN_ONCE_ACTIVATE_SMART_FORMS_AND_CLEAN_UI_V253 = 1;
    g.V205_BLOCKED_TOOLBAR_FNS_.RUN_ONCE_APPLY_DAY1_HYGIENE_V252 = 1;
    g.V205_BLOCKED_TOOLBAR_FNS_.RUN_ONCE_MAKE_TOMORROW_FANTASTIC_V256 = 1;
    g.V205_BLOCKED_TOOLBAR_FNS_.ENABLE_MUMBAI_CDN_FAST_SHELL_1SEC = 1;
    g.V205_BLOCKED_TOOLBAR_FNS_.REVERT_TO_CLASSIC_INLINE_1SEC = 1;
  }

  // A. Metro / Non-Metro numeric map + schema + tier-scoped discount check
  if (typeof g.buildCourseMetroFeeMapV12_ === 'function' && !g.buildCourseMetroFeeMapV12_.__smyk253Fixed) {
    var origBuildMap = g.buildCourseMetroFeeMapV12_;
    g.buildCourseMetroFeeMapV12_ = function() {
      var raw = {};
      try { raw = origBuildMap.apply(this, arguments) || {}; } catch (_eBm) { raw = {}; }
      var clean = {};
      var rKeys = Object.keys(raw);
      for (var i = 0; i < rKeys.length; i++) {
        var rk = smyk253_normKey_(rKeys[i]);
        var rv = raw[rKeys[i]];
        var num = (rv && typeof rv === 'object') ? (Number(rv.metro) || Number(rv.nonMetro) || 0) : (Number(rv) || 0);
        if (rk && num > 0) clean[rk] = Math.round(num);
      }
      var sKeys = Object.keys(SMYK_V253_DUAL_COURSE_FEES_);
      for (var j = 0; j < sKeys.length; j++) {
        var sk = sKeys[j];
        var pair = SMYK_V253_DUAL_COURSE_FEES_[sk];
        if (pair && pair[1] > 0 && !clean[sk]) clean[sk] = pair[1];
      }
      return clean;
    };
    g.buildCourseMetroFeeMapV12_.__smyk253Fixed = true;
  }

  if (typeof g.getAdmissionFormSchema === 'function' && !g.getAdmissionFormSchema.__smyk253Dual) {
    var origSchema = g.getAdmissionFormSchema;
    g.getAdmissionFormSchema = function() {
      var res = origSchema.apply(this, arguments);
      if (res && typeof res === 'object') {
        var mOut = {};
        var nmOut = {};
        var existing = res.courseMetroFees || {};
        Object.keys(existing).forEach(function(k) {
          var nk = smyk253_normKey_(k);
          var v = existing[k];
          if (v && typeof v === 'object') {
            if (Number(v.metro) > 0) mOut[nk] = Math.round(Number(v.metro));
            if (Number(v.nonMetro) > 0) nmOut[nk] = Math.round(Number(v.nonMetro));
          } else if (Number(v) > 0) {
            mOut[nk] = Math.round(Number(v));
          }
        });
        Object.keys(SMYK_V253_DUAL_COURSE_FEES_).forEach(function(k) {
          var p = SMYK_V253_DUAL_COURSE_FEES_[k];
          if (p[0] > 0) nmOut[k] = p[0];
          if (p[1] > 0) mOut[k] = p[1];
        });
        res.courseMetroFees = mOut;
        res.courseNonMetroFees = nmOut;
      }
      return res;
    };
    g.getAdmissionFormSchema.__smyk253Dual = true;
  }

  if (typeof g.lookupMetroCourseFeeByNameV12_ === 'function' && !g.lookupMetroCourseFeeByNameV12_.__smyk253TierAware) {
    var origLookup12 = g.lookupMetroCourseFeeByNameV12_;
    g.lookupMetroCourseFeeByNameV12_ = function(courseName) {
      var pair = smyk253_lookupCoursePairServer_(courseName);
      if (__SMYK_V253_ACTIVE_ADM_TIER__ === 'NON_METRO' && pair && pair[0] > 0) {
        return pair[0];
      }
      if (pair && pair[1] > 0) {
        var baseVal = 0;
        try { baseVal = Number(origLookup12.apply(this, arguments)) || 0; } catch (_eL) {}
        return baseVal > 0 ? baseVal : pair[1];
      }
      var v = 0;
      try {
        var r = origLookup12.apply(this, arguments);
        v = (r && typeof r === 'object') ? (Number(r.metro) || Number(r.nonMetro) || 0) : (Number(r) || 0);
      } catch (_eL2) {}
      return v;
    };
    g.lookupMetroCourseFeeByNameV12_.__smyk253TierAware = true;
  }

  // B. Server Form Entry Guards: Metro/Non-Metro Tier + Dummy 1234 Block + 120s Atomic Payment Fingerprint Lock
  if (typeof g.submitSmartAdmissionEntry === 'function' && !g.submitSmartAdmissionEntry.__smyk253TierWrap) {
    var origSubAdm253 = g.submitSmartAdmissionEntry;
    g.submitSmartAdmissionEntry = function(creds, payload) {
      var p = (payload && typeof payload === 'object') ? payload : {};
      var guard = smyk256_assertValidPaymentFieldsAndLock_('ADM', p);
      var reqTier = String(p.feeCityTier || '').toUpperCase();
      if (reqTier !== 'METRO' && reqTier !== 'NON_METRO') {
        reqTier = smyk253_isMetroBranchServer_(p.branch) ? 'METRO' : 'NON_METRO';
      }
      var prevTier = __SMYK_V253_ACTIVE_ADM_TIER__;
      __SMYK_V253_ACTIVE_ADM_TIER__ = reqTier;
      try {
        var res = origSubAdm253.apply(this, arguments);
        if (guard && res && res.ok !== false) guard.markCommitted();
        return res;
      } catch (err) {
        if (guard) guard.releaseOnError();
        throw err;
      } finally {
        __SMYK_V253_ACTIVE_ADM_TIER__ = prevTier;
      }
    };
    g.submitSmartAdmissionEntry.__smyk253TierWrap = true;
  }

  [
    { fn: 'submitUnrestrictedDueFeeEntry', tag: 'DUE' },
    { fn: 'submitSmartExpenseEntryV8', tag: 'EXP' }
  ].forEach(function(spec) {
    if (typeof g[spec.fn] === 'function' && !g[spec.fn].__smyk256Guarded) {
      g[spec.fn] = (function(_origFn, _tag) {
        return function(creds, payload) {
          var guard = smyk256_assertValidPaymentFieldsAndLock_(_tag, payload);
          try {
            var res = _origFn.apply(this, arguments);
            if (guard && res && res.ok !== false) guard.markCommitted();
            return res;
          } catch (err) {
            if (guard) guard.releaseOnError();
            throw err;
          }
        };
      })(g[spec.fn], spec.tag);
      g[spec.fn].__smyk256Guarded = true;
    }
  });

  // C. Official Receipts Ledger Idempotency Guard (eliminates double-click & deferred duplicate rows)
  if (typeof g.ensureOfficialReceiptsLedgerSheetV175_ === 'function' && !g.ensureOfficialReceiptsLedgerSheetV175_.__smyk253Idemp) {
    var origEnsureRcptSh = g.ensureOfficialReceiptsLedgerSheetV175_;
    g.ensureOfficialReceiptsLedgerSheetV175_ = function() {
      var sh = origEnsureRcptSh.apply(this, arguments);
      if (!sh || sh.__smyk253AppendGuarded || typeof sh.appendRow !== 'function') return sh;
      var proxySh = Object.create(sh);
      proxySh.__smyk253AppendGuarded = true;
      proxySh.appendRow = function(rowVals) {
        try {
          var uid = String((rowVals && rowVals[0]) || '').trim().toUpperCase();
          var bizKey = smyk253_makeReceiptIdempKey_(rowVals);
          var sc = CacheService.getScriptCache();
          var cKeyUid = uid ? ('SMYK_RIDEMP_U_' + uid).slice(0, 240) : '';
          var cKeyBiz = bizKey ? ('SMYK_RIDEMP_B_' + bizKey.replace(/[^A-Z0-9|]/g, '')).slice(0, 240) : '';
          if ((cKeyUid && sc.get(cKeyUid)) || (cKeyBiz && sc.get(cKeyBiz))) {
            return sh;
          }
          var lr = sh.getLastRow();
          if (lr >= 2) {
            var startR = Math.max(2, lr - 60);
            var tail = sh.getRange(startR, 1, lr - startR + 1, 17).getDisplayValues();
            for (var i = tail.length - 1; i >= 0; i--) {
              var exUid = String(tail[i][0] || '').trim().toUpperCase();
              if (uid && exUid === uid) {
                if (cKeyUid) sc.put(cKeyUid, '1', 21600);
                return sh;
              }
              if (bizKey && smyk253_makeReceiptIdempKey_(tail[i]) === bizKey) {
                if (cKeyBiz) sc.put(cKeyBiz, '1', 21600);
                return sh;
              }
            }
          }
          var res = sh.appendRow(rowVals);
          if (cKeyUid) sc.put(cKeyUid, '1', 21600);
          if (cKeyBiz) sc.put(cKeyBiz, '1', 21600);
          return res;
        } catch (_eIdemp) {
          return sh.appendRow(rowVals);
        }
      };
      return proxySh;
    };
    g.ensureOfficialReceiptsLedgerSheetV175_.__smyk253Idemp = true;
  }

  // D. Override #33 SamyakCloudMigratorV2's smykTwoWayCloudSheetsSyncCron_ (strict PORTAL_LIVE only + peak yield!)
  if (typeof g.smykTwoWayCloudSheetsSyncCron_ === 'function' && !g.smykTwoWayCloudSheetsSyncCron_.__smyk253LiveOnly) {
    g.smykTwoWayCloudSheetsSyncCron_ = function(opts) {
      if (!(opts && opts.forceNow) && typeof g.isPeakOfficeHoursClockV240_ === 'function' && g.isPeakOfficeHoursClockV240_()) {
        return { ok: true, deferredDuringPeak: true };
      }
      var lk = LockService.getScriptLock();
      if (!lk.tryLock(1500)) return { ok: true, skippedBusyLock: true };
      try {
        var props = PropertiesService.getScriptProperties();
        var baseUrl = props.getProperty('SMYK_CLOUD_RUN_URL') || (g.SMYK_CLOUD_CFG && g.SMYK_CLOUD_CFG.CLOUD_RUN_URL) || '';
        var secret = props.getProperty('SMYK_CLOUD_MIGRATION_SECRET') || (g.SMYK_CLOUD_CFG && g.SMYK_CLOUD_CFG.MIGRATION_SECRET) || '';
        if (!baseUrl || baseUrl.indexOf('https://') !== 0) return { skipped: true };

        var resp = UrlFetchApp.fetch(baseUrl.replace(/\/+$/, '') + '/api/admin/export-delta?minutes=30&source=PORTAL_LIVE', {
          headers: { 'x-migration-secret': secret },
          muteHttpExceptions: true
        });
        var data = JSON.parse(resp.getContentText() || '{}');
        var toAppend = [];

        if (data && data.ok && Array.isArray(data.fee_receipts) && data.fee_receipts.length > 0) {
          var hubSs = SpreadsheetApp.openById(SMYK_V253_CFG.HUB_SHEET_ID);
          var rcptSh = hubSs.getSheetByName('_Official_Receipts_Ledger');
          if (rcptSh) {
            var lr = rcptSh.getLastRow();
            var seenUids = {};
            var seenBiz = {};
            if (lr >= 2) {
              var exVals = rcptSh.getRange(2, 1, lr - 1, 17).getDisplayValues();
              for (var i = 0; i < exVals.length; i++) {
                var u0 = String(exVals[i][0] || '').trim().toUpperCase();
                if (u0) seenUids[u0] = 1;
                var b0 = smyk253_makeReceiptIdempKey_(exVals[i]);
                if (b0) seenBiz[b0] = 1;
              }
            }
            for (var j = 0; j < data.fee_receipts.length; j++) {
              var r = data.fee_receipts[j];
              if (!r || !r.receipt_no) continue;
              var srcTag = String(r.source || r.origin || '').trim().toUpperCase();
              var rNo = String(r.receipt_no || '').trim();
              // Block historical migrated backfill rows (missing PORTAL_LIVE source or matching NEW-...-R123 / DUE-...-R123)
              if (srcTag !== 'PORTAL_LIVE' || /^(NEW|DUE)-.*-R\d+$/i.test(rNo) || /^(NEW|DUE)-R\d+$/i.test(rNo)) {
                continue;
              }
              var uUp = rNo.toUpperCase();
              var candRow = [
                rNo, new Date(r.created_at || new Date()), r.receipt_type || '',
                r.enrollment_id || '', rNo, r.student_name || '', '', '', '', r.branch_code || r.branch || '',
                '', '', r.receipt_date || new Date(), r.payment_mode || '', r.utr_number || '',
                0, r.amount || 0, r.amount || 0, 0, '', r.collected_by || 'CloudPortal', '', 'PORTAL_LIVE_CLOUD', ''
              ];
              var cBiz = smyk253_makeReceiptIdempKey_(candRow);
              if (!seenUids[uUp] && (!cBiz || !seenBiz[cBiz])) {
                toAppend.push(candRow);
                seenUids[uUp] = 1;
                if (cBiz) seenBiz[cBiz] = 1;
              }
            }
            if (toAppend.length > 0) {
              rcptSh.getRange(lr + 1, 1, toAppend.length, toAppend[0].length).setValues(toAppend);
            }
          }
        }
        return { ok: true, appendedToSheets: toAppend.length, sourceFilter: 'PORTAL_LIVE', ts: new Date().toISOString() };
      } catch (eSync) {
        return { ok: false, error: String(eSync && eSync.message || eSync) };
      } finally {
        try { lk.releaseLock(); } catch (_eRl) {}
      }
    };
    g.smykTwoWayCloudSheetsSyncCron_.__smyk253LiveOnly = true;
  }

  // E. 4-Hour Per-(Staff + Signal) Cooldown on Foul-Play HIGH/MEDIUM Alerts (#32 Z9)
  if (typeof g.smyk250_recordAndDispatchAlarm_ === 'function' && !g.smyk250_recordAndDispatchAlarm_.__smyk253Cooldown4h) {
    var origRecordAlarm250 = g.smyk250_recordAndDispatchAlarm_;
    g.smyk250_recordAndDispatchAlarm_ = function(alertObj) {
      if (!alertObj || !alertObj.email) return origRecordAlarm250.apply(this, arguments);
      var sev = String(alertObj.severity || 'HIGH').toUpperCase();
      var sig = String(alertObj.signalCode || 'ANOMALY').toUpperCase();
      var emSlug = String(alertObj.email || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24);
      var isCrit = (sev === 'CRITICAL' || sig === 'DUAL_LIVE_SESSION' || sig === 'IMPOSSIBLE_TRAVEL' || sig === 'BULK_COPY_PRINT_SCRAPE' || sig === 'BULK_COPY_PRINT' || sig === 'PHONE_HARVESTING_SPIKE');
      var cdSec = isCrit ? SMYK_V253_CFG.FOULPLAY_CRIT_COOLDOWN_SEC : SMYK_V253_CFG.FOULPLAY_HIGH_COOLDOWN_SEC;
      var cdKey = 'SMYK_FP4H_' + emSlug + '_' + sig;
      var nowMs = Date.now();

      if (!alertObj.forceImmediate) {
        try {
          var sc = CacheService.getScriptCache();
          if (sc.get(cdKey)) {
            return { recorded: false, cooldownActive: true, cooldownSec: cdSec };
          }
          // Durable fallback in ScriptProperties so CacheService LRU never re-spams emails
          var props = PropertiesService.getScriptProperties();
          var rawMap = props.getProperty('SMYK_FP256_CD_MAP');
          var cdMap = rawMap ? JSON.parse(rawMap) : {};
          var expAt = Number(cdMap[cdKey] || 0);
          if (expAt > nowMs) {
            sc.put(cdKey, '1', Math.max(60, Math.ceil((expAt - nowMs) / 1000)));
            return { recorded: false, cooldownActive: true, cooldownSec: cdSec };
          }
          // Prune expired entries & record new cooldown window
          var mKeys = Object.keys(cdMap);
          for (var mi = 0; mi < mKeys.length; mi++) {
            if ((Number(cdMap[mKeys[mi]]) || 0) <= nowMs) delete cdMap[mKeys[mi]];
          }
          cdMap[cdKey] = nowMs + (cdSec * 1000);
          var serCd = JSON.stringify(cdMap);
          if (serCd.length < 8500) props.setProperty('SMYK_FP256_CD_MAP', serCd);
          sc.put(cdKey, '1', cdSec);
        } catch (_eCd) {}
      }

      return origRecordAlarm250.apply(this, arguments);
    };
    g.smyk250_recordAndDispatchAlarm_.__smyk253Cooldown4h = true;
  }

  // F. Fix Z6's drainPeakDeferredQueueV240_ so it ALSO drains overflow rows from _Peak_Deferred_Queue_V240!
  if (typeof g.drainPeakDeferredQueueV240_ === 'function' && !g.drainPeakDeferredQueueV240_.__smyk253OverflowDrain) {
    var origDrainPdq240 = g.drainPeakDeferredQueueV240_;
    g.drainPeakDeferredQueueV240_ = function(opts) {
      var o = opts || {};
      var res1 = origDrainPdq240.call(this, o) || { ok: true, processed: 0 };
      if (res1.skippedPeakPriority || res1.skippedLocked) return res1;

      var overflowMoved = 0;
      try {
        var hubSs = SpreadsheetApp.openById(SMYK_V253_CFG.HUB_SHEET_ID);
        var oSh = hubSs.getSheetByName('_Peak_Deferred_Queue_V240');
        if (oSh && oSh.getLastRow() >= 2 && typeof g.enqueuePeakDeferredJobV240_ === 'function') {
          var lr = oSh.getLastRow();
          var pullCnt = Math.min(lr - 1, o.forceNow ? 120 : 40);
          var rows = oSh.getRange(2, 1, pullCnt, 4).getValues();
          oSh.deleteRows(2, pullCnt);
          for (var r = 0; r < rows.length; r++) {
            var jType = String(rows[r][2] || '').trim();
            if (!jType) continue;
            var pObj = {};
            try { pObj = JSON.parse(String(rows[r][3] || '{}')); } catch (_ePj) { pObj = {}; }
            g.enqueuePeakDeferredJobV240_(jType, pObj);
            overflowMoved++;
          }
        }
        if (overflowMoved > 0 || (o.forceNow && (Number(res1.remaining) || 0) > 0)) {
          var res2 = origDrainPdq240.call(this, {
            forceNow: Boolean(o.forceNow),
            maxJobs: (o.maxJobs || 80) + overflowMoved,
            maxRunMs: o.maxRunMs || 35000
          }) || {};
          res1.processed = (Number(res1.processed) || 0) + (Number(res2.processed) || 0);
          if (res2.remaining !== undefined) res1.remaining = res2.remaining;
          res1.overflowSheetDrained = overflowMoved;
        }
      } catch (_eOv) {
        res1.overflowNote = String(_eOv && _eOv.message || _eOv);
      }
      return res1;
    };
    g.drainPeakDeferredQueueV240_.__smyk253OverflowDrain = true;
  }
})();

/* --------------------------------------------------------------------------
 * 3. CLIENT SMART UX PACK:
 *    - Clean Bottom Status Bar (#smyk253StatusBar) + window.toast7 hook
 *    - Universal Dropdown Type-Ahead (#smyk253TypePop) + <optgroup> Team badges
 *    - 100% Zero Browser/Google History Prefill Shield
 *    - New Admission Metro / Non-Metro 3D Switch + City Auto-Default
 *    - Instant Client Dummy 1234 Receipt / UTR Blocker
 * -------------------------------------------------------------------------- */
function smyk253_buildClientBundleHtml_() {
  return "<style id=\"smykSmartFormsAndStatusV253Css\">\n/* 1. Permanently silence all 7 competing right-bottom popups & sticky clutter */\n#smykBottomMomentumDockV176,#smykIdleCoachCardV166,.smyk-idle-coach-v166,\n.smyk-flash-toast-v145,#smyk2390ToastHost,#toast,#ef218ToastBanner,\n#smyk234Toast,#smykXpPopToastV166,#liveOpsHud,.live-ops-hud,\n#smyk250WatchdogRibbon,.smyk2387-toast{display:none!important;visibility:hidden!important;pointer-events:none!important;}\n\n/* 2. Single Crisp Non-Blocking Bottom Status Strip (#smyk253StatusBar) */\n#smyk253StatusBar{position:fixed;left:50%;bottom:10px;transform:translateX(-50%) translateY(14px);z-index:2147483646;display:none;align-items:center;gap:8px;max-width:min(760px,calc(100vw - 24px));min-height:34px;padding:5px 10px 5px 12px;border-radius:999px;background:#ffffff;color:#0f172a;border:1.5px solid #cbd5e1;border-bottom-width:3px;box-shadow:0 10px 26px rgba(15,23,42,0.14),0 2px 6px rgba(15,23,42,0.06);font-family:Inter,system-ui,-apple-system,sans-serif;font-size:12.5px;font-weight:650;line-height:1.25;opacity:0;transition:opacity 0.15s ease,transform 0.15s ease;pointer-events:auto;}\n#smyk253StatusBar.is-open{display:inline-flex;opacity:1;transform:translateX(-50%) translateY(0);}\n@media (max-width:768px){#smyk253StatusBar{bottom:calc(58px + env(safe-area-inset-bottom,0px));max-width:calc(100vw - 16px);border-radius:14px;}}\n#smyk253StatusBar.kind-ok{background:#f0fdf4;border-color:#86efac;border-bottom-color:#059669;color:#065f46;}\n#smyk253StatusBar.kind-work{background:#f0fdfa;border-color:#99f6e4;border-bottom-color:#0f766e;color:#115e59;}\n#smyk253StatusBar.kind-warn{background:#fffbeb;border-color:#fde68a;border-bottom-color:#d97706;color:#92400e;}\n#smyk253StatusBar.kind-err{background:#fff1f2;border-color:#fecdd3;border-bottom-color:#e11d48;color:#9f1239;}\n.smyk253-sb-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0;background:#0f766e;}\n#smyk253StatusBar.kind-ok .smyk253-sb-dot{background:#10b981;}\n#smyk253StatusBar.kind-warn .smyk253-sb-dot{background:#f59e0b;}\n#smyk253StatusBar.kind-err .smyk253-sb-dot{background:#e11d48;}\n#smyk253StatusBar.kind-work .smyk253-sb-dot{width:11px;height:11px;background:transparent;border:2px solid #99f6e4;border-top-color:#0f766e;animation:smyk253Spin 0.65s linear infinite;}\n@keyframes smyk253Spin{to{transform:rotate(360deg)}}\n.smyk253-sb-txt{flex:1;min-width:0;max-width:540px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}\n@media (max-width:640px){.smyk253-sb-txt{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;}}\n.smyk253-sb-act{border:1px solid currentColor;background:#ffffff;color:inherit;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap;flex-shrink:0;}\n.smyk253-sb-act:hover{opacity:0.88;}\n.smyk253-sb-x{border:none;background:transparent;color:inherit;opacity:0.65;font-size:15px;font-weight:800;line-height:1;padding:0 3px;cursor:pointer;flex-shrink:0;}\n.smyk253-sb-x:hover{opacity:1;}\n\n/* Compact on-demand #smyk247ActionHelperCard docked cleanly near bottom-center when user clicks Steps */\n#smyk247ActionHelperCard{top:auto!important;bottom:52px!important;right:auto!important;left:50%!important;transform:translateX(-50%)!important;max-width:min(520px,calc(100vw - 24px))!important;max-height:58vh!important;box-shadow:0 20px 44px rgba(15,23,42,0.22)!important;}\n\n/* 3. Universal 3D Type-Few-Characters Dropdown Selector (#smyk253TypePop) */\n#smyk253TypePop{position:fixed;z-index:2147483647;display:none;flex-direction:column;background:#ffffff;border:1.5px solid #cbd5e1;border-bottom:3px solid #0f766e;border-radius:12px;box-shadow:0 18px 40px rgba(15,23,42,0.18),0 3px 10px rgba(15,23,42,0.06);overflow:hidden;font-family:Inter,system-ui,-apple-system,sans-serif;}\n.smyk253-tp-hdr{display:flex;align-items:center;gap:6px;padding:6px 9px;background:#f8fafc;border-bottom:1px solid #e2e8f0;}\n.smyk253-tp-inp{flex:1;min-width:0;border:1.5px solid #0f766e!important;border-radius:8px!important;padding:5px 9px!important;font-size:12.5px!important;font-weight:650!important;color:#0f172a!important;background:#ffffff!important;outline:none!important;height:30px!important;box-shadow:none!important;}\n.smyk253-tp-cnt{font-size:10.5px;font-weight:700;color:#64748b;white-space:nowrap;}\n.smyk253-tp-list{max-height:240px;overflow-y:auto;padding:4px;}\n.smyk253-tp-item{padding:7px 10px;border-radius:8px;font-size:12.5px;font-weight:600;color:#1e293b;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;line-height:1.3;}\n.smyk253-tp-item:hover,.smyk253-tp-item.is-active{background:#f0fdfa;color:#0f766e;font-weight:750;}\n.smyk253-tp-item mark{background:#fef3c7;color:#92400e;border-radius:3px;padding:0 2px;font-weight:800;}\n.smyk253-tp-grp{font-size:10px;font-weight:750;padding:1px 6px;border-radius:999px;background:#f1f5f9;color:#475569;white-space:nowrap;flex-shrink:0;}\n.smyk253-tp-grp.is-team{background:#eff6ff;color:#1d4ed8;}\n.smyk253-tp-empty{padding:10px 12px;font-size:12px;color:#64748b;text-align:center;}\n\n/* 4. New Admission Form Metro / Non-Metro 3D Switch */\n.smyk253-tier-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:5px;}\n.smyk253-tier-row > label{margin-bottom:0!important;}\n.smyk253-tier-sw{display:inline-flex;align-items:center;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:999px;padding:2px;gap:2px;box-shadow:inset 0 1px 2px rgba(15,23,42,0.06);}\n.smyk253-tier-btn{border:none;background:transparent;color:#475569;font-family:Inter,system-ui,sans-serif;font-size:11px;font-weight:800;padding:4px 10px;border-radius:999px;cursor:pointer;transition:all 0.14s ease;line-height:1.15;white-space:nowrap;}\n.smyk253-tier-btn.active.is-metro{background:#0f766e;color:#ffffff;box-shadow:0 2px 0 #115e59,0 3px 8px rgba(15,118,110,0.25);}\n.smyk253-tier-btn.active.is-nonmetro{background:#d97706;color:#ffffff;box-shadow:0 2px 0 #92400e,0 3px 8px rgba(217,119,6,0.25);}\ninput:-webkit-autofill,textarea:-webkit-autofill{transition:background-color 99999s ease-in-out 0s!important;-webkit-box-shadow:0 0 0 1000px #ffffff inset!important;-webkit-text-fill-color:#0f172a!important;}\n</style>\n<script id=\"smykSmartFormsAndStatusV253Js\">\n(function(){\n  if (window.__SMYK_SMART_UX_V253__) return;\n  window.__SMYK_SMART_UX_V253__ = true;\n\n  var METRO_BRANCHES_253 = [\"dl - delhi - badarpur\",\"dl - delhi - dashrathpuri\",\"dl - delhi - dwarka\",\"dl - delhi - gtb new\",\"dl - delhi - janakpuri\",\"dl - delhi - kalkaji\",\"dl - delhi - krishan vihar\",\"dl - delhi - nangal raya\",\"dl - delhi - rajouri garden\",\"dl - delhi - rohini sec 8\",\"dl - delhi - uttam nagar\",\"dl - new delhi - shakarpur\",\"hr - gurugram - badshahpur\",\"hr - gurugram - manesar\",\"hr - gurugram - new colony\",\"hr - gurugram - sector-14\",\"hr - gurugram - sector-56\",\"mh - mumbai - kandivali west\",\"mh - mumbai - mira road\",\"mh - mumbai - naigaon\",\"mh - mumbai - sion\",\"mh - mumbai - vasai road\",\"mh - pune - chinchwad station\",\"mh - pune - fc road\",\"mh - pune - lohegaon\",\"up - greater noida - west\"];\n  var DUAL_FEES_253 = {\"personality development (pd)\":[5500,6875],\"english speaking / spoken english\":[5500,8000],\"english speaking\":[5500,8000],\"spoken english\":[5500,8000],\"interview skills\":[5500,6875],\"ielts ( international english language testing system)\":[14750,18438],\"toefl\":[21000,26250],\"oet\":[21000,26250],\"pte\":[21000,26250],\"french language ( beginner level) a1\":[22500,28125],\"french language ( advance level) a2\":[25000,31250],\"german language ( beginner level ) a1\":[28000,35000],\"german language ( advance level ) a2\":[34000,42500],\"aptitude & reasoning crt(campus recruitment training) includes spoken english & interview skills\":[10030,12538],\"english typing\":[2800,3500],\"hindi typing\":[5900,7375],\"basic computers\":[3500,4375],\"rs-cit - a course by rajasthan govt & vmou a rs-cit book included\":[4200,5250],\"rs-cit re-exam\":[425,531],\"ms-cit - a course by maharashtra govt\":[6000,7500],\"basic excel\":[2800,3500],\"advanced excel\":[3000,3750],\"combo of basic + advanced excel\":[4700,5875],\"excel vba (macros) microsoft office certificate (microsoft office specialist, mos) included with extra fees 1500\":[8500,10625],\"microsoft certified ms office microsoft office certificate (microsoft office specialist, mos) included\":[7500,10000],\"efficiency test without typing fees 3500/\":[10000,12500],\"efficiency test without typing fees 3500\":[10000,12500],\"data/computer operator\":[15500,19375],\"data\":[15500,19375],\"computer operator\":[15500,19375],\"ms access\":[15500,19375],\"stock market ( trading advanced )\":[38500,48125],\"tally erp 9 complete course with gst (no excel, no certificate from tally)\":[5900,7375],\"from tally authorized center (bengluru) : tally + gst certification course (advanced tally prime6.0 version latest & erp 9 ) financial accounting / financial tally with gst tally portal login included having soft copy contents. tally solutions verifyable certificate (tally level 2 highest ) included placement opportunities from tally company included\":[8850,11063],\"rs-cfa ( a course by rajasthan govt & vmou accounting course )\":[6000,7500],\"cap ( certified accounts professional) job oriented tally+excel 1. computer fundamentals 2. word & ppt total 7 days 3. advanced tally (as above) 4. advanced excel spoken english ( complementory ) govt of india certificate ( nsdc ) tally solutions verifyable certificate (tally ace) included placement opportunities from tally company included\":[16500,22500],\"cia ( diploma in certified insdustrial accountant ) govt of india certificate ( nsdc ) tally solutions verifyable certificate (tally ace) included placement opportunities from tally company included\":[18500,23125],\"dfa ( diploma in financial accounting) / diploma in commercial accountant - tally certificate & nsdc\":[37500,46875],\"gst ( a certificate course varifyable from tally academy) practical course\":[5000,6250],\"busy ( accounting software )\":[12500,15625],\"quickbook\":[35000,43750],\"sap (systems applications and products in data processing) - fico (financial & controling) - sap authorized training centre - sap login, server access - 2 months\":[50000,55000],\"sap - mm - sap authorized training centre - sap login, server access - 2 months - certificate from sap\":[55000,60000],\"sap - sd ( sales & distribution )\":[60000,75000],\"sap - pp ( production planning )\":[60000,75000],\"sap - hcm\":[60000,75000],\"power bi microsoft office certificate (microsoft office specialist,) included\":[22000,27500],\"tableau data visualization course\":[22000,27500],\"diploma in banking & finance tally solutions verifyable certificate (tally ace) included microsoft office certificate (microsoft office specialist, mos) included\":[21000,26250],\"smart ai skills for beginners - new course for everyone\":[6000,7500],\"diploma in generative & digital ai career skills\":[75000,93750],\"diploma in mis and data analysis microsoft office certificate (microsoft office specialist, mos) included indian govt (skill development ministry) certificate -nsdc\":[20500,25625],\"diploma in data analytics or analysis( advanced ) microsoft office certificate (microsoft office specialist, mos) included indian govt (skill development ministry) certificate -nsdc\":[50000,62500],\"diploma in data analytics or analysis ( beginner) microsoft office certificate (microsoft office specialist, mos) included indian govt (skill development ministry) certificate -nsdc\":[37000,46250],\"business analyst (ba)\":[20500,25625],\"- sql\":[8500,10625],\"tally pro certification course from tally advanced level verifyable certification from tally\":[15930,19913],\"graphic designing diploma without ai adobe certificate for photoshop not included indian govt (skill development ministry) certificate -nsdc\":[20000,30000],\"dtp - desk top publishing ( for publishing & printing work) ( graphic design short address )\":[10000,12500],\"coreldraw advanced course\":[5000,6250],\"photoshop advanced course\":[5000,6250],\"canva ( designing tool )\":[3500,4375],\"figma advanced - online designing tool for ui-ux\":[12500,15625],\"adobe illustrator advanced course\":[10000,12500],\"adobe indesign advanced course\":[4500,5625],\"fashion designing\":[27500,34375],\"adobe flash\":[8500,10625],\"blender 3d animation\":[20500,25625],\"2d & 3d animation adobe certification included\":[26500,33125],\"maya for 3d anmitaion adobe certification included\":[29500,36875],\"zbrush 3d\":[29500,36875],\"diploma course in animation, multimedia & designig adobe certification included\":[65000,81250],\"adobe premier pro - video editing (adobe certificate only in combo of photoshop + premier pro)\":[25000,31250],\"filmora ( video editing )\":[10000,12500],\"adobe after effect - visual effects adobe certification included\":[25000,31250],\"doap - diploma in office automation & publishing ditom (diploma in it & office management) indian govt (skill development ministry) certificate -nsdc\":[22500,28125],\"diploma in computer application (dca) indian govt (skill development ministry) certificate -nsdc\":[20000,25000],\"computer anudeshak exam / vacancy full syllabus & practice\":[25000,31250],\"computer anudeshak exam\":[25000,31250],\"vacancy full syllabus & practice\":[25000,31250],\"computer teacher training diploma\":[33500,41875],\"rpsc computer teacher training vacancy 2021 14601 posts 80% syllabus will be covered gk & reasoning not to be covered (20%) to be covered : professional knowledge paper (70%) general english paper (10%)\":[17700,22125],\"rsmssb ia - informatics assistant - suchna sahayak ( computer paper -1 ) 2021 vacancy typing charges extra - for phase 2, if phase-1 is pass\":[11800,14750],\"computer proficiency test ( cpt ) microsoft office certificate (microsoft office specialist, mos) included\":[5900,7375],\"pgdca (distance mode is discountinued from govt, only regular is possible)\":[26000,32500],\"nielit (national institute of electronics & information technology) / doeacc o level (exams conduct in jan & july) without classes with practicals & lab (don't give this option in general to anyone) - fees rs 37,500/-\":[18000,22500],\"nielit (national institute of electronics & information technology) / doeacc a level (exams conduct in jan & july) a level with class 65000/\":[40000,100000],\"ccc ( course on computer concepts )by nielit\":[3800,4200],\"ccc plus ( course on computer concepts plus )by nielit\":[4000,5000],\"ecc ( expert computer course ) by nielit\":[4500,5625],\"acc ( awareness in computer concepts )by nielit with class fees 3750\":[2500,3125],\"mca from uot ( deepshikha group ) no classes / regular degree exams online / offline depending on university\":[180000,225000],\"bca from uot ( deepshikha group ) no classes / regular degree exams online / offline depending on university\":[90000,112500],\"mba from sgvu university no classes / exams online / offline depending on university note : 4th sem | 1 project and 3 papers | need to be submitted by student depends on university\":[59000,73750],\"mba with advanced specialization from sgvu university no classes / exams online / offline depending on university\":[80000,100000],\"bba from sgvu university no classes / exams online / offline depending on university\":[75000,93750],\"ba from no classes / exams online / offline depending on university\":[15000,18750],\"mcom from sgvu university no classes / exams online / offline depending on university\":[48000,60000],\"dpharma from uot university (jaipur) diploma in pharmecy no classes / exams online / offline depending on university\":[302250,377813],\"b.a. from jnu (history/pol science/sociology)\":[55047,68809],\"b.a. from jnu (history\":[55047,68809],\"pol science\":[55047,68809],\"sociology)\":[55047,68809],\"b.com from jnu\":[55047,68809],\"bsc in maths or bio from jnu\":[55047,68809],\"nios (10th or 12th) - open school only admissions, no classes studens should be able to read/write and need to have some subject knowledge\":[18000,23000],\"early childhood care and education ( ecce ) by nios\":[15000,18750],\"web designing course with project & logo design 10 days photoshop & coreldraw indian govt (skill development ministry) certificate -nsdc\":[10000,12500],\"ui-ux designing indian govt (skill development ministry) certificate -nsdc\":[25000,31250],\"java script\":[4800,6000],\"web designing diploma course advanced web designing, php/java/python (any one)development , c programming, interview skills & digital marketing diploma indian govt (skill development ministry) certificate -nsdc google certificate included\":[38500,48000],\"core php & mysql - web development indian govt (skill development ministry) certificate -nsdc\":[7900,9875],\"full stack ( php & web design ) indian govt (skill development ministry) certificate -nsdc\":[16500,25000],\"full stack ( python & web design ) indian govt (skill development ministry) certificate -nsdc\":[16500,25000],\"full stack ( web design & python with django framework ) indian govt (skill development ministry) certificate -nsdc\":[28500,35625],\"full stack ( web design & react js with mongo db ) indian govt (skill development ministry) certificate -nsdc\":[33500,45000],\"full stack ( .net ) indian govt (skill development ministry) certificate -nsdc\":[55000,68750],\"full stack ( java ) indian govt (skill development ministry) certificate -nsdc\":[16500,25000],\"blockchain certification course\":[20650,25813],\"cake php / advanced php\":[14750,18438],\"cake php\":[14750,18438],\"advanced php\":[14750,18438],\"google certified digital marketing (seo / smo) / internet marketing / online marketing with ai (artifical intelligence) indian govt (skill development ministry) certificate -nsdc google partner, offering google cetificate with nominal cost ! rcadm (rkcl) only for rajasthan certificate for rs 1000/- extra\":[17500,22500],\"google certified digital marketing (seo / smo) with wordpress / internet marketing / online marketing with ai (artifical intelligence) indian govt (skill development ministry) certificate -nsdc google partner, offering google cetificate with nominal cost ! rcadm (rkcl) only for rajasthan certificate for rs 1000/- extra\":[22500,30000],\"e-commerce / ecommerce e-commerce certification course google partner, offering google cetificate with nominal cost !\":[17500,22500],\"wordpress- cms framework\":[8500,10625],\"shopify e commerce platform ( web development )\":[12500,15625],\"affiliate marketing indian govt (skill development ministry) certificate -nsdc google partner, offering google cetificate in nominal cost !\":[17500,21875],\"magento framework for ecommerece\":[22500,28125],\"angular js\":[15000,18750],\"html5\":[5000,6250],\"css 5.01\":[5000,6250],\"11th / 12th cbse book it\":[22000,27500],\"11th\":[22000,27500],\"12th cbse book it\":[22000,27500],\"dreamweaver\":[5900,7375],\"node js\":[20500,25625],\"mongo db\":[20500,25625],\"mean/mern stack development\":[40000,50000],\"mean\":[40000,50000],\"mern stack development\":[40000,50000],\"laravel (php based mvc framework)\":[22000,27500],\"n+ - networking basics indian govt (skill development ministry) certificate -nsdc\":[5900,7375],\"a+ - hardware diploma indian govt (skill development ministry) certificate -nsdc\":[11500,14375],\"chip level hardware / laptop repairing indian govt (skill development ministry) certificate -nsdc\":[22500,28125],\"hardware & networking diploma chne ( certified hardware and networking engineer) indian govt (skill development ministry) certificate -nsdc ccc govt certificate included\":[55000,70000],\"mobile repairing course\":[35500,44375],\"ethical hacking ( cyber security) - ceh syllabus indian govt (skill development ministry) certificate -nsdc\":[14750,18438],\"ccna (global certification) (200-120) advanced (world class lab in house) cisco certified network administrator cisco routers 1841, 2811,2611xm) ios15 switches (2950) l3 switch 3550 indian govt (skill development ministry) certificate -nsdc\":[14500,18125],\"ccnp lab is ready and accessible to all locations / centers\":[38500,48125],\"ccnp lab is ready and accessible to all locations\":[38500,48125],\"centers\":[38500,48125],\"mcsa ( microsoft certified solutions associate ) - windows server - 2012\":[38500,48125],\"linux / rhce / red hat certification training\":[17700,22125],\"linux\":[17700,22125],\"rhce\":[17700,22125],\"red hat certification training\":[17700,22125],\"cloud computing\":[15500,19375],\"devops ( development operations )\":[27500,34375],\"devops with aws diploma ( development operations )\":[42000,55000],\"openstack / aws cloud / azure amazon web services cloud\":[21000,26250],\"openstack\":[21000,26250],\"aws cloud\":[21000,26250],\"azure amazon web services cloud\":[21000,26250],\"cloud admin - salesforce-admin\":[25000,31250],\"cloud development - salesforce - development\":[40000,50000],\"oracle dba -oca level\":[30000,37500],\"oracle dba - ocp level\":[55000,68750],\"- oracle admin i\":[35000,43750],\"- oracle admin ii\":[20000,25000],\"electrical cad ( autocad )\":[12500,15625],\"embedded systems\":[17700,22125],\"advanced robotics for seniors / engineers\":[17700,22125],\"advanced robotics for seniors\":[17700,22125],\"engineers\":[17700,22125],\"arduino (uno & mega)\":[17700,22125],\"rasberry pi with python basics\":[17700,22125],\"pcb designing\":[17700,22125],\"solar energy\":[17700,22125],\"solar + pvsyst + sketchup + autocad ( diploma course )\":[47200,59000],\"robotics & embedded systems\":[29500,36875],\"plc/scada beginner course- 30 days only simulation not machine or hardware\":[12500,15625],\"plc scada certificate course - 45 days only simulation not on machine or hardware\":[17500,21875],\"plc/scada ( job oriented) diploma course industrial automation engineer only simulation not on machine or hardware\":[55000,68750],\"vlsi vhdl\":[25000,31250],\"matlab simulink\":[22000,27500],\"ai - artificial intelligency\":[17700,22125],\"machine learning (ml)\":[17700,22125],\"machine learning diploma course ai (artificial intelligency) with machine learning & python basics (data science diploma) indian govt (skill development ministry) certificate -nsdc\":[32000,50000],\"iot - internet of things with python\":[17700,22125],\"python indian govt (skill development ministry) certificate -nsdc\":[7500,9500],\"advanced python - django framework\":[17500,21875],\"r programming language\":[23600,29500],\"bigdata & hadoop admin\":[20500,25625],\"big data & hadoop development\":[26500,33125],\"c programming\":[3500,4375],\"c++ programming\":[3000,3750],\"c/c++ combo (one time payment)\":[5700,7125],\"c++ combo (one time payment)\":[5700,7125],\"dsa using c (data structure & algorithm )\":[11500,14375],\"core java (j2se)\":[5900,7375],\"advanced java (j2ee)\":[10700,13375],\"comprehensive java (core + advanced java)\":[15000,18750],\"kotlin\":[9500,11875],\"complete android with kotlin combo\":[22500,28125],\"project oriented android course practical based, live project in the end\":[13500,16875],\"complete android with java combo\":[17700,22125],\"dart\":[12000,15000],\"flutter\":[18000,22500],\"apple certified iphone / ios / mobile with objective c or swift students must carry his own apple device for practicals etc. apple certification included\":[50000,62500],\"react native app develoment\":[17700,22125],\"ionic app develoment / hybrid app development\":[21000,26250],\"ionic app develoment\":[21000,26250],\"hybrid app development\":[21000,26250],\"c# programming (c sharp) .net\":[9000,11250],\"asp .net / vb .net advanced\":[10700,13375],\"asp .net\":[10700,13375],\"vb .net advanced\":[10700,13375],\".net mvc\":[17700,22125],\"sharepoint\":[25000,31250],\"ocjp (oracle certification) preparation java certification exam preparation\":[12000,15000],\"dcs diploma in computer science software development diploma course ( programming & s/w development )\":[33500,41875],\"unity - game development course --with c sharp 35000/ rs\":[33000,41250],\"unity - game development course --with c sharp 35000\":[33000,41250],\"job oriented istqb software testing certificate course istqb certificate cost 10000-15000 (extra amount)\":[40500,50625],\"manual(software ) testing course\":[15500,19375],\"selenium in depth - professional advanced course includes java\":[32500,40625],\"jmeter - performance testing\":[29500,36875],\"qtp in depth - professional advanced course\":[25000,31250],\"cad / cam (electrical/civil/mechanical/interior/architecture) advance autocad, includes 3d\":[8500,10625],\"hvac\":[29500,36875],\"mep ( mechanical electrical plumbing )\":[32500,40625],\"creo pro-e\":[17500,21875],\"catia automobile designing course\":[22000,27500],\"unigraphic nx\":[15500,19375],\"ansys\":[35000,43750],\"solidworks\":[21000,26250],\"fusion 360\":[22500,28125],\"cnc programming only simulation not on machine or hardware\":[25000,31250],\"primavera (project management tool)\":[20000,25000],\"3ds max for interior & architecture designing course (3d max)\":[13000,16250],\"v-ray (veeray)\":[9500,11875],\"3ds max with v-ray combo indian govt (skill development ministry) certificate -nsdc\":[20000,25000],\"diploma course in interior designing & architecture\":[23500,29375],\"diploma course in interior designing & architecture international autodesk certificate included\":[45500,56875],\"mx road\":[22500,28125],\"revit architecture\":[18500,23125],\"enscape course\":[17500,21875],\"d5 render course\":[35000,43750],\"etabs\":[25000,30000],\"corona course\":[22500,28125],\"lumion\":[15500,19375],\"staad pro v8i structural designing course\":[18500,23125],\"ms project\":[25000,31250],\"artcam\":[25000,31250],\"civil 3d\":[22000,27500],\"mxroad\":[25000,31250],\"google sketchup\":[12500,15625],\"google sketchup vray / veeray\":[20000,25000],\"google sketchup vray\":[20000,25000],\"veeray\":[20000,25000],\"rhino 3d / computerized jewellery designig course\":[38000,47500],\"rhino 3d\":[38000,47500],\"computerized jewellery designig course\":[38000,47500],\"computerized jewellery designing certificate course( 3d rhino 3d )\":[45000,56250],\"matrix 3d cad jewellery design\":[45000,56250],\"pre-dac / c-cat for c-dac admission only computer paper (section-b)\":[7500,9375],\"robotics for kids ( for age : 5 + years ) ** kits are available for practical, but will not be given for home* microsoft certificate (microsoft technology associate, mta (temporarily not available)) included\":[9000,11250],\"ntt ( nursery teacher training ) for nursery to prep class\":[29500,36875],\"nptt ( nursery & primary teacher training ) for nursery to v class\":[33040,41300],\"brain key (gmit, dmit, mi - multiple intelligence test) fingerprint never changes in life and this test need to be done only once in lifetime, age can be any !\":[5900,7375],\"c-cat (cdac entrance exam)\":[20650,25813],\"nimcet (mca entrance exam)\":[29500,36875],\"adca\":[120000,150000],\"advanced diploma in computer application\":[120000,150000],\"adca - advanced diploma in computer application\":[120000,150000],\"apds\":[120000,150000],\"advanced programme in data science\":[120000,150000],\"apds - advanced programme in data science\":[120000,150000],\"adda\":[120000,150000],\"advanced diploma in data ( business ) analytics course\":[120000,150000],\"adda - advanced diploma in data ( business ) analytics course\":[120000,150000],\"adchn\":[120000,150000],\"advanced diploma in computer hardware and networking\":[120000,150000],\"adchn - advanced diploma in computer hardware and networking\":[120000,150000],\"dam 3d\":[120000,150000],\"diploma in 3d animation and multimedia\":[120000,150000],\"dam 3d - diploma in 3d animation and multimedia\":[120000,150000],\"adwdd\":[100000,125000],\"advanced diploma in web development and design\":[100000,125000],\"adwdd - advanced diploma in web development and design\":[100000,125000],\"mpdm\":[120000,150000],\"master program in digital marketing\":[120000,150000],\"mpdm - master program in digital marketing\":[120000,150000],\"adeh\":[120000,150000],\"advanced diploma in ethical hacking\":[120000,150000],\"adeh - advanced diploma in ethical hacking\":[120000,150000],\"adjd\":[120000,150000],\"advanced diploma in jewellery design\":[120000,150000],\"adjd - advanced diploma in jewellery design\":[120000,150000],\"dafa\":[100000,125000],\"diploma in advanced finance accounting with sap-fico\":[100000,125000],\"dafa - diploma in advanced finance accounting with sap-fico\":[100000,125000],\"adid\":[120000,150000],\"advanced diploma in interior design\":[120000,150000],\"adid - advanced diploma in interior design\":[120000,150000],\"adma\":[110000,137500],\"advanced diploma in mobile app\":[110000,137500],\"adma - advanced diploma in mobile app\":[110000,137500],\"adgd\":[120000,150000],\"advanced diploma in game development\":[120000,150000],\"adgd - advanced diploma in game development\":[120000,150000],\"adsm\":[100000,125000],\"advanced diploma in stock marketing\":[100000,125000],\"adsm - advanced diploma in stock marketing\":[100000,125000],\"adftd\":[120000,150000],\"advanced diploma in fashion & textile design\":[120000,150000],\"adftd - advanced diploma in fashion & textile design\":[120000,150000],\"adce\":[120000,150000],\"advanced diploma in civil engineering\":[120000,150000],\"adce - advanced diploma in civil engineering\":[120000,150000],\"adhrm\":[100000,125000],\"advanced diploma in human resource management\":[100000,125000],\"adhrm - advanced diploma in human resource management\":[100000,125000],\"adsms\":[100000,125000],\"advanced diploma in sales & marketing skills\":[100000,125000],\"adsms - advanced diploma in sales & marketing skills\":[100000,125000],\"microsoft office specialist\":[9000,9000],\"mos\":[9000,9000],\"microsoft office specialist (mos)\":[9000,9000],\"rkcl certificate in basic digital marketing\":[9000,9000],\"rcdm\":[9000,9000],\"rkcl certificate in basic digital marketing (rcdm)\":[9000,9000],\"rkcl certificate in advanced digital marketing\":[14000,14000],\"rcadm\":[14000,14000],\"rkcl certificate in advanced digital marketing (rcadm)\":[14000,14000],\"rkcl certificate in dtp (desktop publishing)\":[4000,4000],\"rcdtp\":[4000,4000],\"rkcl certificate in dtp (desktop publishing) (rcdtp)\":[4000,4000],\"rkcl certificate in basic graphic designing\":[7000,7000],\"rcgd\":[7000,7000],\"rkcl certificate in basic graphic designing (rcgd)\":[7000,7000],\"rkcl certificate in advanced graphic designing\":[10000,10000],\"rcagd\":[10000,10000],\"rkcl certificate in advanced graphic designing (rcagd)\":[10000,10000],\"rkcl certificate in web development using php\":[7000,7000],\"rcwdphp\":[7000,7000],\"rkcl certificate in web development using php (rcwdphp)\":[7000,7000],\"rkcl certificate in web designing using react\":[7000,7000],\"rcwds\":[7000,7000],\"rkcl certificate in web designing using react (rcwds)\":[7000,7000],\"rkcl certificate in basic python programming\":[3000,3000],\"rcbpp\":[3000,3000],\"rkcl certificate in basic python programming (rcbpp)\":[3000,3000],\"rkcl certificate in advanced python programming\":[6000,6000],\"rcapp\":[6000,6000],\"rkcl certificate in advanced python programming (rcapp)\":[6000,6000],\"rajasthan state certificate in spoken english & personality development - basic level\":[6000,6000],\"rs-csep basic level\":[6000,6000],\"rajasthan state certificate in spoken english & personality development - basic level (rs-csep basic level)\":[6000,6000],\"rajasthan state certificate in spoken english - faculty mode\":[6000,6000],\"rs-csep faculty mode\":[6000,6000],\"rajasthan state certificate in spoken english - faculty mode (rs-csep faculty mode)\":[6000,6000],\"rajasthan state certificate in spoken english & personality development - advanced level\":[10000,10000],\"rs-csep advanced level\":[10000,10000],\"rajasthan state certificate in spoken english & personality development - advanced level (rs-csep advanced level)\":[10000,10000],\"course_name\":[1,1],\"course_id\":[1,1],\"dassault catia v5 automotive & aerospace 3d surface cad\":[35500,44375],\"maxon zbrush digital 3d sculpting & character design\":[47500,59375],\"react native cross-platform mobile app development\":[28500,35625],\"full-stack microsoft .net core & c# enterprise development\":[88000,110000],\"salesforce certified administrator & crm cloud setup\":[40000,50000],\"tableau visual analytics & executive bi storytelling\":[36500,45625],\"adobe indesign editorial, magazine & book layout design\":[14500,18125],\"blender 3d modeling, rigging & character animation\":[33000,41250],\"autodesk civil 3d land survey, grading & highway bim\":[35500,44375],\"autodesk maya 3d character animation & vfx\":[47500,59375],\"figma ui/ux prototyping, wireframing & design systems\":[21000,26250],\"manual software qa testing, jira & live test cases\":[25000,31250],\"angular & typescript single-page web application development\":[25000,31250],\"node.js & express.js scalable rest api development\":[34000,42500],\"intuit quickbooks global bookkeeping & us/uk accounting\":[56000,70000],\"devops foundations (git, linux, jenkins ci/cd & docker)\":[44000,55000],\"complete android mobile app development with java combo\":[29500,36875],\"busy accounting, inventory & gst billing software\":[22500,28125],\"sap pp (production planning & manufacturing erp)\":[96000,120000],\"sap sd (sales, billing & distribution erp)\":[96000,120000],\"microsoft project (ms project) planning, gantt & resource tracking\":[40000,50000],\"siemens nx (unigraphics) cad/cam/cae mold & product design\":[25000,31250],\"it business analyst (brd, frd, srs & agile scrum)\":[33000,41250],\"ms excel vba macros & workflow automation\":[14500,18125],\"r programming for statistical computing & data science\":[39000,48750],\"nielit 'a' level \\u2014 1.5-year govt. of india advanced it diploma\":[88000,110000],\"nielit 'a' level\":[88000,110000],\"red hat enterprise linux (rhel / rhcsa & rhce) system admin\":[28500,35625],\"c# (c-sharp) & .net object-oriented programming\":[15000,18750],\"job-oriented full-stack qa & istqb software testing\":[65000,81250],\"oet (occupational english test) for healthcare professionals\":[34000,42500],\"spoken & written french language \\u2014 delf a1 beginner\":[36000,45000],\"spoken & written french language\":[39000,48750],\"laravel php modern full-stack mvc web development\":[36500,45625],\"sap hcm (human capital & hr payroll erp)\":[93000,116250],\"ansys finite element analysis (fea) & cfd simulation\":[54500,68125],\"autodesk fusion 360 cloud 3d cad, cam & 3d printing\":[35000,43750],\"csi etabs high-rise building structural analysis & design\":[39000,48750],\"d5 render ai-assisted real-time architectural visualization\":[54500,68125],\"enscape real-time 3d architectural walkthrough & vr\":[27500,34375],\"lumion 3d landscape & architectural animation walkthrough\":[24500,30625],\"shopify d2c store creation & dropshipping e-commerce\":[19500,24375],\"cisco ccnp enterprise core & advanced networking\":[60000,75000],\"microsoft windows server & active directory administration (mcsa)\":[60000,75000],\"salesforce apex & lightning web components (lwc) development\":[62000,77500],\"selenium webdriver automation testing with java/python\":[50500,63125],\"pte academic computer-based test prep\":[33000,41250],\"spoken & written french language \\u2014 delf a2 elementary\":[39000,48750],\"spoken & written german language \\u2014 goethe a2 elementary\":[53000,66250],\"spoken & written german language\":[53000,66250],\"toefl ibt study-abroad english test preparation\":[33000,41250],\"48\":[42667,53333],\"total / average\":[42667,53333],\"rs-cit (rajasthan govt. & rkcl computer course)\":[4200,5250],\"rs-cit - a course by rajasthan govt & vmou\":[4200,5250],\"rs-cit\":[4200,5250],\"spoken english & public speaking\":[5500,8000],\"tallyprime with gst\":[8850,11063],\"tally prime + gst (tally authorized bengaluru cert)\":[8850,11063],\"digital marketing, seo & meta/google ads\":[17500,22500],\"google certified digital marketing (3.5 to 4 months)\":[17500,22500],\"basic computer & ms office\":[3500,4375],\"ms office 365 (word, excel & powerpoint)\":[7500,10000],\"microsoft certified ms office\":[7500,10000],\"ms office 365\":[7500,10000],\"cap\":[16500,22500],\"cap \\u2014 certified accounts professional (tally, gst & tax)\":[16500,22500],\"cap ( certified accounts professional)\":[16500,22500],\"advanced ms excel & mis formulas\":[3000,3750],\"basic & advanced ms excel combo\":[4700,5875],\"python programming\":[7500,9500],\"python\":[7500,9500],\"graphic design diploma (photoshop, illustrator, coreldraw & indesign)\":[20000,30000],\"graphic designing diploma without ai\":[20000,30000],\"graphic design diploma\":[20000,30000],\"diploma in data analytics (excel, sql & bi)\":[37000,46250],\"diploma in data analytics or analysis ( beginner)\":[37000,46250],\"autocad (2d & 3d)\":[8500,10625],\"cad / cam\":[8500,10625],\"autocad\":[8500,10625],\"nielit ccc (govt. exam computer course)\":[3800,4200],\"ccc ( course on computer concepts ) by nielit\":[3800,4200],\"nielit ccc\":[3800,4200],\"c & c++ programming combo\":[5700,7125],\"english touch typing (govt & court exams)\":[2800,3500],\"english touch typing\":[2800,3500],\"data science & machine learning with python\":[17700,22125],\"website design (html, css, js & live portfolio)\":[10000,12500],\"web designing course with project & logo design\":[10000,12500],\"website design\":[10000,12500],\"adobe premiere pro video editing\":[25000,31250],\"adobe premier pro - video editing\":[25000,31250],\"rs-cfa\":[6000,7500],\"rs-cfa \\u2014 rajasthan govt. financial accounting certificate\":[6000,7500],\"rs-cfa (rajasthan govt & vmou accounting course)\":[6000,7500],\"adca \\u2014 advanced diploma in computer applications\":[120000,150000],\"adca \\u2014 advanced diploma in computer application\":[120000,150000],\"dca\":[20000,25000],\"dca \\u2014 diploma in computer applications (6 months)\":[20000,25000],\"diploma in computer application (dca)\":[20000,25000],\"adeh \\u2014 advanced diploma in cyber security & ethical hacking\":[120000,150000],\"adeh \\u2014 advanced diploma in ethical hacking\":[120000,150000],\"nielit 'o' level (1-year govt. it diploma)\":[40500,50625],\"nielit / doeacc o level (1 year)\":[40500,50625],\"full-stack python web development\":[16500,25000],\"full stack ( python & web design )\":[16500,25000],\"pgdca\":[26000,32500],\"pgdca \\u2014 post graduate diploma in computer applications\":[26000,32500],\"pgdca (1 year university post graduate diploma)\":[26000,32500],\"sap fico (finance & controlling erp)\":[50000,55000],\"sap (systems applications and products in data processing) - fico (financial & controlling)\":[50000,55000],\"sap fico\":[50000,55000],\"ethical hacking & cyber security (ceh)\":[14750,18438],\"ethical hacking ( cyber security) - ceh syllabus\":[14750,18438],\"adda \\u2014 advanced diploma in data & business analytics\":[120000,150000],\"adda \\u2014 advanced diploma in data ( business ) analytics course\":[120000,150000],\"diploma in banking & finance (bfsi)\":[21000,26250],\"diploma in banking & finance\":[21000,26250],\"e-commerce management (amazon, flipkart & d2c)\":[17500,22500],\"e-commerce / ecommerce\":[17500,22500],\"e-commerce management\":[17500,22500],\"mpdm \\u2014 master program in ai digital marketing\":[120000,150000],\"mpdm \\u2014 master program in digital marketing\":[120000,150000],\"hindi typing \\u2014 krutidev & mangal (govt exams)\":[5900,7375],\"core java programming\":[5900,7375],\"basic ms excel\":[2800,3500],\"cia\":[18500,23125],\"cia \\u2014 certified industrial accountant (tally, gst, tds & audit)\":[18500,23125],\"cia ( diploma in certified industrial accountant )\":[18500,23125],\"adobe photoshop\":[5000,6250],\"full-stack java web development\":[16500,25000],\"full stack ( java )\":[16500,25000],\"nielit ccc plus\":[4000,5000],\"ccc plus by nielit\":[4000,5000],\"ielts academic & general preparation\":[14750,18438],\"apds \\u2014 advanced programme in data science & ai\":[120000,150000],\"apds \\u2014 advanced programme in data science\":[120000,150000],\"dam 3d \\u2014 diploma in 3d animation, vfx & multimedia\":[120000,150000],\"dam 3d \\u2014 diploma in 3d animation and multimedia\":[120000,150000],\"artificial intelligence (ai) foundations\":[17700,22125],\"ai - artificial intelligence\":[17700,22125],\"nios 10th / 12th open schooling\":[21000,26250],\"nios (10th or 12th) open school\":[21000,26250],\"dafa \\u2014 diploma in corporate finance, tallyprime & sap fico\":[100000,125000],\"dafa \\u2014 diploma in advanced finance accounting with sap-fico\":[100000,125000],\"desktop publishing (dtp \\u2014 coreldraw, photoshop & indesign)\":[10000,12500],\"desktop publishing (dtp\":[10000,12500],\"dtp - desk top publishing ( for publishing & printing work)\":[10000,12500],\"desktop publishing\":[10000,12500],\"generative ai, chatgpt & office productivity\":[6000,7500],\"smart ai skills for beginners\":[6000,7500],\"coreldraw graphic & print design\":[5000,6250],\"high court & ldc computer efficiency test\":[10000,12500],\"efficiency test\":[10000,12500],\"autodesk 3ds max (3d interior & architecture)\":[13000,16250],\"3ds max for interior & architecture designing\":[13000,16250],\"autodesk 3ds max\":[13000,16250],\"diploma in mis reporting, excel & sql\":[20500,25625],\"diploma in mis and data analysis\":[20500,25625],\"diploma in frontend web design & ui\":[38500,48000],\"web designing diploma course\":[38500,48000],\"data structures & algorithms (dsa in c/c++)\":[11500,14375],\"diploma in interior design & 3d architecture (6 months)\":[45500,56875],\"diploma course in interior designing & architecture (6 months)\":[45500,56875],\"nielit acc\":[2500,3125],\"nielit acc \\u2014 awareness in computer concepts\":[2500,3125],\"acc (awareness in computer concepts) by nielit\":[2500,3125],\"stock market, technical analysis & price action\":[38500,48125],\"stock market (trading advanced)\":[38500,48125],\"c++ object-oriented programming\":[3000,3750],\"3d jewellery cad design (rhino 3d & matrix)\":[38000,47500],\"rhino 3d / computerized jewellery designing course\":[38000,47500],\"ui/ux design with figma\":[25000,31250],\"ui-ux designing\":[25000,31250],\"doap \\u2014 diploma in office automation, tally & publishing\":[22500,28125],\"doap\":[22500,28125],\"doap - diploma in office automation & publishing\":[22500,28125],\"adid \\u2014 advanced diploma in interior design & 3d visualization\":[120000,150000],\"adid \\u2014 advanced diploma in interior design\":[120000,150000],\"sql database & data querying\":[8500,10625],\"sql\":[8500,10625],\"microsoft power bi & interactive dashboards\":[22000,27500],\"power bi\":[22000,27500],\"cisco ccna (routing & switching)\":[14500,18125],\"ccna (global certification) (200-120) advanced\":[14500,18125],\"cisco ccna\":[14500,18125],\"personality development & public confidence\":[5500,6875],\"autodesk artcam (2d/3d cnc router & wood design)\":[25000,31250],\"autodesk artcam\":[25000,31250],\"complete java developer diploma (core + advanced java)\":[15000,18750],\"adwdd \\u2014 advanced diploma in web design & full-stack development\":[100000,125000],\"adwdd \\u2014 advanced diploma in web development and design\":[100000,125000],\"mern full-stack web development\":[40000,50000],\"cnc & vmc programming (g-code & m-code)\":[25000,31250],\"cnc programming\":[25000,31250],\"cnc & vmc programming\":[25000,31250],\"german language (goethe a1 beginner)\":[28000,35000],\"german language (beginner level) a1\":[28000,35000],\"german language\":[28000,35000],\"html5 web foundations\":[5000,6250],\"mba\":[61000,76250],\"mba \\u2014 master of business administration (2 years, ugc)\":[61000,76250],\"uni-v05\":[61000,76250],\"mba distance / online (ugc entitled)\":[61000,76250],\"php & mysql web development\":[7900,9875],\"core php & mysql - web development\":[7900,9875],\"comptia a+ pc hardware & troubleshooting\":[11500,14375],\"a+ - hardware diploma\":[11500,14375],\"sap mm (materials management erp)\":[55000,60000],\"sap - mm\":[55000,60000],\"sap mm\":[55000,60000],\"gst return filing, e-invoicing & e-way bill\":[5000,6250],\"gst ( a certificate course verifiable from tally academy)\":[5000,6250],\"javascript (es6+)\":[4800,6000],\"javascript\":[4800,6000],\"solidworks 3d mechanical cad\":[21000,26250],\"aws, azure & devops cloud computing\":[21000,26250],\"openstack / aws cloud / azure\":[21000,26250],\"diploma in data science, machine learning & ai\":[32000,50000],\"machine learning diploma course\":[32000,50000],\"wordpress website design\":[8500,10625],\"tallyprime, gst & advanced excel mis combo (plus)\":[11000,13750],\"tallyprime + gst + advanced excel plus\":[11000,13750],\"bca\":[64000,64000],\"bca \\u2014 bachelor of computer applications (3 years, ugc)\":[64000,64000],\"uni-v03\":[64000,64000],\"vgu distance bca (3 years)\":[64000,64000],\"spoken english, personality dev & interview combo (plus)\":[11500,15500],\"spoken english + personality dev + interview plus\":[11500,15500],\"advanced diploma in data analytics, power bi & python\":[50000,62500],\"diploma in data analytics or analysis( advanced )\":[50000,62500],\"advanced excel, power bi & ai mis automation (plus)\":[14500,18125],\"advanced excel + vba macros plus\":[14500,18125],\"complete ms excel & ai copilot combo (plus)\":[6000,7500],\"combo of basic + advanced excel with ai plus\":[6000,7500],\"graphic design, ai creative tools & adobe cert diploma (plus)\":[25500,35500],\"graphic designing diploma with ai & adobe plus\":[25500,35500],\"advanced performance marketing, ga4 & ai automation\":[22500,30000],\"google certified digital marketing (4-5 months)\":[22500,30000],\"autocad 2d/3d + revit architecture bim combo (plus)\":[24500,30625],\"autocad + revit architecture bim plus\":[24500,30625],\"sketchup 3d interior & space modeling\":[12500,15625],\"diploma in data analytics & ai tools (plus)\":[39000,48750],\"diploma in data analytics beginner with ai plus\":[39000,48750],\"advanced python & django framework\":[17500,21875],\"full-stack python, django, react & genai diploma (plus)\":[22500,28125],\"full stack (python) + smart ai plus\":[22500,28125],\"comptia network+ (n+) networking\":[5900,7375],\"n+ - networking basics\":[5900,7375],\"comptia network+\":[5900,7375],\"oracle primavera p6 project planning\":[20000,25000],\"adchn \\u2014 advanced diploma in hardware, ccna & cloud networking\":[120000,150000],\"adchn \\u2014 advanced diploma in computer hardware and networking\":[120000,150000],\"react.js & mongodb frontend stack\":[33500,45000],\"full stack ( web design & react js with mongo db )\":[33500,45000],\"certificate diploma in interior design & autocad (4 months)\":[23500,29375],\"diploma course in interior designing & architecture (3-4 months)\":[23500,29375],\"autocad + 3ds max + v-ray interior design combo (plus)\":[25500,31875],\"autocad + 3ds max + v-ray interior plus\":[25500,31875],\"premiere pro video editing + photoshop combo (plus)\":[29500,36875],\"premiere pro + photoshop + adobe cert plus\":[29500,36875],\"adobe illustrator\":[10000,12500],\"ms-cit (maharashtra govt. & mkcl computer course)\":[6000,7500],\"ms-cit\":[6000,7500],\"interior design, 3ds max & v-ray studio diploma (plus)\":[54500,68125],\"6m interior design diploma + enscape vr plus\":[54500,68125],\"wondershare filmora video editing\":[10000,12500],\"filmora (video editing)\":[10000,12500],\"dfa \\u2014 1-year diploma in financial accounting & taxation\":[37500,46875],\"dfa\":[37500,46875],\"dfa ( diploma in financial accounting)\":[37500,46875],\"autodesk revit architecture (3d bim)\":[18500,23125],\"mdgai \\u2014 master diploma in generative ai & digital skills\":[150000,187500],\"mdgai\":[150000,187500],\"mdgai \\u2014 master diploma in generative ai and digital career skills\":[150000,187500],\"advanced data analytics, power bi, python & genai (plus)\":[52500,65625],\"diploma in data analytics advanced with ai plus\":[52500,65625],\"corporate interview, gd & resume preparation\":[5500,6875],\"mca\":[61000,76250],\"mca \\u2014 master of computer applications (2 years, ugc)\":[61000,76250],\"uni-v06\":[61000,76250],\"mca distance / online (ugc entitled)\":[61000,76250],\"diploma in mis, excel, sql & ai analytics (plus)\":[23000,28750],\"diploma in mis and data analysis with ai plus\":[23000,28750],\"adda plus \\u2014 data & business analytics + genai diploma (13 months)\":[126000,157500],\"adda plus\":[126000,157500],\"adda-plus\":[126000,157500],\"adda + generative ai bootcamp plus\":[126000,157500],\"adobe after effects (motion graphics & vfx)\":[25000,31250],\"adobe after effect - visual effects\":[25000,31250],\"adobe after effects\":[25000,31250],\"premiere pro video editing + after effects vfx studio (plus)\":[44000,55000],\"premiere pro + after effects motion vfx plus\":[44000,55000],\"canva pro & social media design\":[3500,4375],\"flutter mobile app development (android & ios)\":[18000,22500],\"wordpress, e-commerce & on-page seo combo (plus)\":[13500,16875],\"wordpress + e-commerce & seo plus\":[13500,16875],\"adjd \\u2014 advanced diploma in 3d cad jewellery design\":[120000,150000],\"adjd \\u2014 advanced diploma in jewellery design\":[120000,150000],\"diploma in it hardware, networking & cloud (chne)\":[55000,68750],\"hardware & networking diploma chne\":[55000,68750],\"chaos v-ray photorealistic rendering\":[9500,11875],\"bba\":[64000,80000],\"bba \\u2014 bachelor of business administration (3 years, ugc)\":[64000,80000],\"uni-v02\":[64000,80000],\"bba distance / online (ugc entitled)\":[64000,80000],\"advanced java (j2ee, jsp & servlets)\":[10700,13375],\"advanced java\":[10700,13375],\"staad.pro structural analysis & design\":[18500,23125],\"staad pro v8i structural designing\":[18500,23125],\"adce \\u2014 advanced diploma in civil cad, revit bim & structural design\":[120000,150000],\"adce \\u2014 advanced diploma in civil engineering\":[120000,150000],\"b.com \\u2014 bachelor of commerce (3 years, ugc)\":[46000,57500],\"b.com\":[46000,57500],\"uni-v04\":[46000,57500],\"b.com distance / online (ugc entitled)\":[46000,57500],\"129 active core courses (113 base + 16 plus)\":[30731,38457],\"total catalog\":[30731,38457],\"295 legacy aliases preserved\":[30731,38457],\"rscit\":[4200,5250],\"computer basics\":[4500,5625],\"basic computer\":[4500,5625],\"ms office\":[5500,6875],\"basic & adv excel\":[6500,8125],\"tally + gst\":[8850,11063],\"tallyprime + gst\":[8850,11063]};\n  var METRO_SET_253 = {};\n  for (var mb = 0; mb < METRO_BRANCHES_253.length; mb++) METRO_SET_253[METRO_BRANCHES_253[mb]] = 1;\n\n  var lastUserActionTs253 = Date.now();\n  var sessionSalt253 = Math.random().toString(36).slice(2, 7);\n  var activeInflightRpcs253 = 0;\n\n  function esc253_(s) {\n    return String(s == null ? \"\" : s)\n      .replace(/&/g, \"&amp;\").replace(/</g, \"&lt;\")\n      .replace(/>/g, \"&gt;\").replace(/\"/g, \"&quot;\").replace(/'/g, \"&#39;\");\n  }\n  function norm253_(s) {\n    return String(s == null ? \"\" : s).replace(/\\s+/g, \" \").trim().toLowerCase();\n  }\n\n  /* ==========================================================================\n   * PART A: SINGLE CRISP NON-BLOCKING BOTTOM STATUS STRIP (#smyk253StatusBar)\n   * ========================================================================== */\n  var sbTimer253 = null;\n  var sbLastRawErr253 = \"\";\n  var sbCurrentKind253 = \"\";\n\n  function ensureStatusBar253_() {\n    if (!document || !document.body) return null;\n    var bar = document.getElementById(\"smyk253StatusBar\");\n    if (!bar) {\n      bar = document.createElement(\"div\");\n      bar.id = \"smyk253StatusBar\";\n      bar.setAttribute(\"role\", \"status\");\n      bar.setAttribute(\"aria-live\", \"polite\");\n      document.body.appendChild(bar);\n    }\n    return bar;\n  }\n\n  function clearBottomStatus253_(alsoCloseHelper) {\n    if (sbTimer253) { clearTimeout(sbTimer253); sbTimer253 = null; }\n    var bar = document.getElementById(\"smyk253StatusBar\");\n    if (bar) { bar.classList.remove(\"is-open\"); bar.style.display = \"none\"; }\n    sbCurrentKind253 = \"\";\n    if (alsoCloseHelper) {\n      var hc = document.getElementById(\"smyk247ActionHelperCard\");\n      if (hc) hc.style.display = \"none\";\n    }\n  }\n  window.smykClearBottomStatusV253 = clearBottomStatus253_;\n\n  function classifyToastKind253_(msg, type) {\n    var t = String(type || \"\").toLowerCase().trim();\n    var m = String(msg || \"\").trim();\n    if (t === \"error\" || t === \"err\" || t === \"danger\") return \"err\";\n    if (t === \"warn\" || t === \"warning\") return \"warn\";\n    if (/^(saving|loading|fetching|syncing|uploading|checking|preparing|generating|cleaning|opening|processing|please wait)/i.test(m)) return \"work\";\n    if (t === \"success\" || t === \"ok\") return \"ok\";\n    if (/\\b(error|failed|failure|invalid|missing|blocked|denied|cannot|can't|could not|must |required|mismatch|duplicate|expired|not found|unauthorized|restricted|already used|exceed|timed out|offline)\\b/i.test(m)) {\n      return \"err\";\n    }\n    if (/\\b(warn|caution|hold|pending|wait|slow|busy)\\b/i.test(m)) return \"warn\";\n    return t === \"info\" ? \"work\" : \"ok\";\n  }\n\n  function cleanShortStatusText253_(msg) {\n    var s = String(msg == null ? \"\" : msg).replace(/^(Exception|Error|ScriptError|TypeError)\\s*:\\s*/i, \"\").replace(/\\s+/g, \" \").trim();\n    if (typeof window.smykFriendlyErrorV240 === \"function\") {\n      try { s = window.smykFriendlyErrorV240(s); } catch (_eF) {}\n    }\n    return s;\n  }\n\n  window.smykOpenLastIssueDetailsV253 = function() {\n    if (!sbLastRawErr253) return;\n    if (typeof window.smykShowSmartActionHelperV247 === \"function\") {\n      window.__SMYK253_ALLOW_HELPER_ONCE__ = true;\n      try {\n        window.smykShowSmartActionHelperV247(sbLastRawErr253, { force: true });\n      } finally {\n        window.__SMYK253_ALLOW_HELPER_ONCE__ = false;\n      }\n    }\n  };\n\n  function showCrispBottomStatus253_(rawMsg, rawType, optAction) {\n    var txt = cleanShortStatusText253_(rawMsg);\n    if (!txt) return;\n    var bar = ensureStatusBar253_();\n    if (!bar) return;\n    var kind = classifyToastKind253_(txt, rawType);\n    sbCurrentKind253 = kind;\n    if (sbTimer253) { clearTimeout(sbTimer253); sbTimer253 = null; }\n\n    if (kind === \"ok\") {\n      var hc = document.getElementById(\"smyk247ActionHelperCard\");\n      if (hc) hc.style.display = \"none\";\n      var inls = document.querySelectorAll(\".smyk247-inline-err, [id^='sda239NearBtnErr_']\");\n      for (var ii = 0; ii < inls.length; ii++) inls[ii].style.display = \"none\";\n    }\n\n    var actHtml = \"\";\n    if (optAction && optAction.label && typeof optAction.fn === \"function\") {\n      window.__smyk253CustomActFn = optAction.fn;\n      actHtml = '<button type=\"button\" class=\"smyk253-sb-act\" onclick=\"if(window.__smyk253CustomActFn)window.__smyk253CustomActFn();window.smykClearBottomStatusV253(true);\">' + esc253_(optAction.label) + '</button>';\n    } else if ((kind === \"err\" || kind === \"warn\") && typeof window.diagnosePortalActionIssueV247 === \"function\") {\n      sbLastRawErr253 = txt;\n      var diag = null;\n      try { diag = window.diagnosePortalActionIssueV247(txt, \"\"); } catch (_eDg) {}\n      if (diag && diag.btns && diag.btns.length && diag.btns[0].cmd && diag.btns[0].cmd !== \"OPEN_CORRECTIONS\" && diag.btns[0].cmd !== \"OPEN_SUPPORT\") {\n        actHtml = '<button type=\"button\" class=\"smyk253-sb-act\" onclick=\"window.runSmartFixAction247(\\'' + esc253_(diag.btns[0].cmd) + '\\');window.smykClearBottomStatusV253(true);\">' + esc253_(diag.btns[0].label) + '</button>';\n      }\n      actHtml += '<button type=\"button\" class=\"smyk253-sb-act\" onclick=\"window.smykOpenLastIssueDetailsV253()\">Steps</button>';\n    }\n\n    bar.className = \"is-open kind-\" + kind;\n    bar.style.display = \"inline-flex\";\n    bar.innerHTML =\n      '<span class=\"smyk253-sb-dot\"></span>' +\n      '<span class=\"smyk253-sb-txt\" title=\"' + esc253_(txt) + '\">' + esc253_(txt) + '</span>' +\n      actHtml +\n      '<button type=\"button\" class=\"smyk253-sb-x\" title=\"Dismiss\" onclick=\"window.smykClearBottomStatusV253(true)\">&times;</button>';\n\n    var ttl = kind === \"work\" ? 2200 : (kind === \"ok\" ? 2300 : (kind === \"warn\" ? 4200 : 6500));\n    sbTimer253 = setTimeout(function() { clearBottomStatus253_(false); }, ttl);\n  }\n  window.showSmartNotice2390 = function(msg, type) { showCrispBottomStatus253_(msg, type); };\n\n  function installCleanNotificationOverrides253_() {\n    if (!window.showToast || !window.showToast.__smyk253Unified) {\n      var unifiedToast253 = function(msg, kind) {\n        showCrispBottomStatus253_(msg, kind);\n      };\n      unifiedToast253._v2390Patched = true;\n      unifiedToast253._v240Wrapped = true;\n      unifiedToast253.__v247 = true;\n      unifiedToast253.__smyk253Unified = true;\n      window.showToast = unifiedToast253;\n      try { showToast = unifiedToast253; } catch (_eSt) {}\n    }\n    if (!window.toast7 || !window.toast7.__smyk253Unified) {\n      var unifiedToast7_253 = function(msg, kind) { showCrispBottomStatus253_(msg, kind); };\n      unifiedToast7_253.__smyk253Unified = true;\n      window.toast7 = unifiedToast7_253;\n    }\n\n    if (typeof window.smykShowSmartActionHelperV247 === \"function\" && !window.smykShowSmartActionHelperV247.__smyk253Tamed) {\n      var origHelper247 = window.smykShowSmartActionHelperV247;\n      window.smykShowSmartActionHelperV247 = function(rawMsg, optOpts) {\n        if (!window.__SMYK253_ALLOW_HELPER_ONCE__) {\n          showCrispBottomStatus253_(rawMsg && rawMsg.message ? rawMsg.message : rawMsg, (optOpts && optOpts.sev) || \"error\");\n          return null;\n        }\n        var out = origHelper247.apply(this, arguments);\n        var hc = document.getElementById(\"smyk247ActionHelperCard\");\n        if (hc && !hc.__smyk253LeaveBound) {\n          hc.__smyk253LeaveBound = true;\n          hc.addEventListener(\"mouseleave\", function() {\n            setTimeout(function() { if (hc && hc.style.display !== \"none\") hc.style.display = \"none\"; }, 4500);\n          });\n        }\n        return out;\n      };\n      window.smykShowSmartActionHelperV247.__smyk253Tamed = true;\n    }\n\n    if (typeof window.alert === \"function\" && !window.alert.__smyk253Alert) {\n      window.alert = function(msg) {\n        showCrispBottomStatus253_(msg, \"warn\");\n      };\n      window.alert.__smyk253Alert = true;\n    }\n\n    [\"switchWorkspace\", \"switchSubTab\", \"selectFormTab\"].forEach(function(fnNm) {\n      if (typeof window[fnNm] === \"function\" && !window[fnNm].__smyk253ClearHook) {\n        var origNav = window[fnNm];\n        var wrappedNav = function() {\n          clearBottomStatus253_(true);\n          closeTypePop253_(false);\n          var r = origNav.apply(this, arguments);\n          if (fnNm === \"selectFormTab\" || fnNm === \"switchSubTab\") {\n            setTimeout(function() { scrubFreshFormAndSyncMetro253_(true); }, 30);\n          }\n          return r;\n        };\n        wrappedNav.__smyk253ClearHook = true;\n        wrappedNav._v2390Patched = origNav._v2390Patched;\n        wrappedNav.__smyk248Clarity = origNav.__smyk248Clarity;\n        window[fnNm] = wrappedNav;\n      }\n    });\n  }\n\n  /* ==========================================================================\n   * PART B: UNIVERSAL TYPE-FEW-CHARACTERS DROPDOWN SELECTOR (<select> & <input list>)\n   * ========================================================================== */\n  var tpState253 = { target: null, isSelect: false, items: [], filtered: [], activeIdx: 0 };\n\n  function ensureTypePop253_() {\n    if (!document || !document.body) return null;\n    var pop = document.getElementById(\"smyk253TypePop\");\n    if (!pop) {\n      pop = document.createElement(\"div\");\n      pop.id = \"smyk253TypePop\";\n      pop.innerHTML =\n        '<div class=\"smyk253-tp-hdr\" id=\"smyk253TpHdr\">' +\n          '<input type=\"text\" id=\"smyk253TpSearch\" class=\"smyk253-tp-inp\" autocomplete=\"new-password\" name=\"smyk253_tp_q\" spellcheck=\"false\" placeholder=\"Type few letters to filter options...\">' +\n          '<span class=\"smyk253-tp-cnt\" id=\"smyk253TpCnt\"></span>' +\n        '</div>' +\n        '<div class=\"smyk253-tp-list\" id=\"smyk253TpList\"></div>';\n      document.body.appendChild(pop);\n\n      var sInp = document.getElementById(\"smyk253TpSearch\");\n      if (sInp) {\n        sInp.addEventListener(\"input\", function() { filterAndRenderTypePop253_(sInp.value); });\n        sInp.addEventListener(\"keydown\", function(ev) { handleTypePopKeydown253_(ev, true); });\n      }\n    }\n    return pop;\n  }\n\n  function restoreDetachedDatalist253_(el) {\n    if (el && el.__smyk253OrigList) {\n      el.setAttribute(\"list\", el.__smyk253OrigList);\n      el.__smyk253OrigList = \"\";\n    }\n  }\n\n  function closeTypePop253_(restoreFocusToTarget) {\n    var pop = document.getElementById(\"smyk253TypePop\");\n    if (pop) pop.style.display = \"none\";\n    if (tpState253.target) {\n      restoreDetachedDatalist253_(tpState253.target);\n      if (restoreFocusToTarget && tpState253.target.focus) {\n        try { tpState253.target.focus(); } catch (_eFc) {}\n      }\n    }\n    tpState253.target = null;\n    tpState253.filtered = [];\n  }\n\n  function collectItemsForTarget253_(el) {\n    var out = [];\n    var seen = {};\n    if (!el) return out;\n    if (el.tagName === \"SELECT\") {\n      var opts = el.options || [];\n      for (var i = 0; i < opts.length; i++) {\n        var o = opts[i];\n        if (o.disabled) continue;\n        var val = String(o.value == null ? \"\" : o.value);\n        var lbl = String(o.text || o.textContent || val).trim();\n        if (val === \"__KEEP_INVALID__\") continue;\n        var key = val + \"||\" + lbl;\n        if (seen[key]) continue;\n        seen[key] = 1;\n        var grpLbl = (o.parentNode && o.parentNode.tagName === \"OPTGROUP\") ? String(o.parentNode.label || \"\").trim() : \"\";\n        out.push({ value: val, label: lbl, group: grpLbl, search: norm253_(lbl + \" \" + val + \" \" + grpLbl) });\n      }\n    } else if (el.tagName === \"INPUT\") {\n      var listId = el.getAttribute(\"list\") || el.__smyk253OrigList || el.getAttribute(\"data-smyk253-list\") || \"\";\n      var dl = listId ? document.getElementById(listId) : null;\n      if (dl && dl.options) {\n        for (var j = 0; j < dl.options.length; j++) {\n          var dv = String(dl.options[j].value || dl.options[j].textContent || \"\").trim();\n          if (!dv || dv === \"__KEEP_INVALID__\" || seen[dv]) continue;\n          seen[dv] = 1;\n          var dlbl = String(dl.options[j].label || dv).trim();\n          out.push({ value: dv, label: dlbl && dlbl !== dv ? (dv + \" (\" + dlbl + \")\") : dv, search: norm253_(dv + \" \" + dlbl) });\n        }\n      }\n    }\n    return out;\n  }\n\n  function highlightMatchHtml253_(label, query) {\n    var q = String(query || \"\").trim();\n    if (!q) return esc253_(label);\n    var tok = q.split(/\\s+/)[0];\n    if (!tok) return esc253_(label);\n    var lowL = label.toLowerCase(), lowT = tok.toLowerCase();\n    var idx = lowL.indexOf(lowT);\n    if (idx === -1) return esc253_(label);\n    return esc253_(label.slice(0, idx)) + \"<mark>\" + esc253_(label.slice(idx, idx + tok.length)) + \"</mark>\" + esc253_(label.slice(idx + tok.length));\n  }\n\n  function positionTypePop253_(anchorEl) {\n    var pop = document.getElementById(\"smyk253TypePop\");\n    if (!pop || !anchorEl || typeof anchorEl.getBoundingClientRect !== \"function\") return;\n    var rect = anchorEl.getBoundingClientRect();\n    var vw = window.innerWidth || 1024;\n    var vh = window.innerHeight || 768;\n    var w = Math.max(rect.width || 240, 260);\n    if (w > vw - 16) w = vw - 16;\n    var left = Math.max(8, Math.min(rect.left, vw - w - 8));\n    pop.style.width = w + \"px\";\n    pop.style.left = left + \"px\";\n    var spaceBelow = vh - rect.bottom - 12;\n    if (spaceBelow < 180 && rect.top > 210) {\n      pop.style.top = \"auto\";\n      pop.style.bottom = (vh - rect.top + 4) + \"px\";\n    } else {\n      pop.style.bottom = \"auto\";\n      pop.style.top = (rect.bottom + 4) + \"px\";\n    }\n  }\n\n  function commitTypePopChoice253_(idx, focusNext) {\n    var target = tpState253.target;\n    var choice = tpState253.filtered[idx];\n    if (!target || !choice) { closeTypePop253_(true); return; }\n    window.__SMYK253_PROG_SET__ = true;\n    try {\n      target.value = choice.value;\n      target.setAttribute(\"data-smyk253-user-dirty\", \"1\");\n      restoreDetachedDatalist253_(target);\n      tpState253.target = null;\n      var pop = document.getElementById(\"smyk253TypePop\");\n      if (pop) pop.style.display = \"none\";\n      target.dispatchEvent(new Event(\"input\", { bubbles: true }));\n      target.dispatchEvent(new Event(\"change\", { bubbles: true }));\n      if (target.id === \"adCourse\" && typeof window.onAdmCourseMetroSyncV12 === \"function\") {\n        window.onAdmCourseMetroSyncV12();\n      }\n      if (target.id === \"adBranch\") {\n        syncAdmBranchMetroDefault253_(false);\n      }\n    } finally {\n      window.__SMYK253_PROG_SET__ = false;\n    }\n    if (!focusNext && target && target.focus) {\n      try { target.focus(); } catch (_eF1) {}\n    }\n  }\n\n  function filterAndRenderTypePop253_(rawQuery) {\n    var pop = document.getElementById(\"smyk253TypePop\");\n    var listEl = document.getElementById(\"smyk253TpList\");\n    var cntEl = document.getElementById(\"smyk253TpCnt\");\n    if (!pop || !listEl || !tpState253.target) return;\n    var q = norm253_(rawQuery);\n    var words = q ? q.split(\" \").filter(Boolean) : [];\n    var prefixHits = [], subHits = [];\n    for (var i = 0; i < tpState253.items.length; i++) {\n      var it = tpState253.items[i];\n      if (!words.length) { prefixHits.push(it); continue; }\n      var okAll = true;\n      for (var w = 0; w < words.length; w++) {\n        if (it.search.indexOf(words[w]) === -1) { okAll = false; break; }\n      }\n      if (!okAll) continue;\n      if (it.search.indexOf(words[0]) === 0 || it.search.indexOf(\" \" + words[0]) !== -1 || it.search.indexOf(\"-\" + words[0]) !== -1) {\n        prefixHits.push(it);\n      } else {\n        subHits.push(it);\n      }\n    }\n    tpState253.filtered = prefixHits.concat(subHits).slice(0, 120);\n    tpState253.activeIdx = 0;\n    if (!q && tpState253.target) {\n      var curV = String(tpState253.target.value || \"\");\n      for (var ci = 0; ci < tpState253.filtered.length; ci++) {\n        if (tpState253.filtered[ci].value === curV) { tpState253.activeIdx = ci; break; }\n      }\n    }\n    if (cntEl) cntEl.textContent = tpState253.filtered.length + \" option\" + (tpState253.filtered.length === 1 ? \"\" : \"s\");\n    if (!tpState253.filtered.length) {\n      listEl.innerHTML = '<div class=\"smyk253-tp-empty\">No matching option' + (tpState253.isSelect ? \"\" : \" (keep typing for custom value)\") + \"</div>\";\n      return;\n    }\n    var html = \"\";\n    for (var k = 0; k < tpState253.filtered.length; k++) {\n      var row = tpState253.filtered[k];\n      var grpHtml = \"\";\n      if (row.group) {\n        var isTeamGrp = /added by team/i.test(row.group);\n        var shortGrp = isTeamGrp ? \"Added By Team\" : row.group.replace(/^Branch Team\\s*[\\u2014\\-]\\s*/i, \"Branch: \");\n        grpHtml = '<span class=\"smyk253-tp-grp' + (isTeamGrp ? \" is-team\" : \"\") + '\">' + esc253_(shortGrp) + \"</span>\";\n      }\n      html += '<div class=\"smyk253-tp-item' + (k === tpState253.activeIdx ? \" is-active\" : \"\") + '\" data-idx=\"' + k + '\"><span>' + highlightMatchHtml253_(row.label, rawQuery) + \"</span>\" + grpHtml + \"</div>\";\n    }\n    listEl.innerHTML = html;\n    var nodes = listEl.querySelectorAll(\".smyk253-tp-item\");\n    for (var n = 0; n < nodes.length; n++) {\n      nodes[n].addEventListener(\"mousedown\", function(ev) {\n        ev.preventDefault();\n        var ix = parseInt(this.getAttribute(\"data-idx\") || \"0\", 10) || 0;\n        commitTypePopChoice253_(ix, false);\n      });\n    }\n  }\n\n  function setActiveTypePopRow253_(nextIdx) {\n    var len = tpState253.filtered.length;\n    if (!len) return;\n    tpState253.activeIdx = ((nextIdx % len) + len) % len;\n    var listEl = document.getElementById(\"smyk253TpList\");\n    if (!listEl) return;\n    var rows = listEl.querySelectorAll(\".smyk253-tp-item\");\n    for (var i = 0; i < rows.length; i++) {\n      rows[i].classList.toggle(\"is-active\", i === tpState253.activeIdx);\n      if (i === tpState253.activeIdx && rows[i].scrollIntoView) {\n        try { rows[i].scrollIntoView({ block: \"nearest\" }); } catch (_eSv) {}\n      }\n    }\n  }\n\n  function handleTypePopKeydown253_(ev, fromSelectOverlay) {\n    var pop = document.getElementById(\"smyk253TypePop\");\n    if (!pop || pop.style.display === \"none\" || !tpState253.target) return false;\n    var k = ev.key;\n    if (k === \"ArrowDown\") {\n      ev.preventDefault();\n      setActiveTypePopRow253_(tpState253.activeIdx + 1);\n      return true;\n    }\n    if (k === \"ArrowUp\") {\n      ev.preventDefault();\n      setActiveTypePopRow253_(tpState253.activeIdx - 1);\n      return true;\n    }\n    if (k === \"Enter\") {\n      if (tpState253.filtered.length > 0) {\n        ev.preventDefault();\n        ev.stopPropagation();\n        commitTypePopChoice253_(tpState253.activeIdx, false);\n        return true;\n      }\n    }\n    if (k === \"Tab\") {\n      if (tpState253.filtered.length > 0 && (fromSelectOverlay || String(tpState253.target.value || \"\").trim().length > 0)) {\n        commitTypePopChoice253_(tpState253.activeIdx, true);\n      } else {\n        closeTypePop253_(false);\n      }\n      return true;\n    }\n    if (k === \"Escape\") {\n      ev.preventDefault();\n      closeTypePop253_(true);\n      return true;\n    }\n    return false;\n  }\n\n  function openTypePopForSelect253_(selEl, initialChars) {\n    var items = collectItemsForTarget253_(selEl);\n    if (items.length < 2) return;\n    var pop = ensureTypePop253_();\n    if (!pop) return;\n    if (tpState253.target && tpState253.target !== selEl) restoreDetachedDatalist253_(tpState253.target);\n    tpState253.target = selEl;\n    tpState253.isSelect = true;\n    tpState253.items = items;\n    var hdr = document.getElementById(\"smyk253TpHdr\");\n    var sInp = document.getElementById(\"smyk253TpSearch\");\n    if (hdr) hdr.style.display = \"flex\";\n    pop.style.display = \"flex\";\n    positionTypePop253_(selEl);\n    if (sInp) {\n      sInp.value = initialChars || \"\";\n      filterAndRenderTypePop253_(sInp.value);\n      setTimeout(function() {\n        try { sInp.focus(); sInp.setSelectionRange(sInp.value.length, sInp.value.length); } catch (_eSel) {}\n      }, 0);\n    }\n  }\n\n  function openTypePopForDatalistInput253_(inpEl) {\n    if (!inpEl || inpEl.readOnly || inpEl.disabled) return;\n    var listId = inpEl.getAttribute(\"list\") || inpEl.__smyk253OrigList || inpEl.getAttribute(\"data-smyk253-list\") || \"\";\n    if (!listId) return;\n    inpEl.setAttribute(\"data-smyk253-list\", listId);\n    var items = collectItemsForTarget253_(inpEl);\n    if (!items.length) return;\n    if (inpEl.getAttribute(\"list\")) {\n      inpEl.__smyk253OrigList = listId;\n      inpEl.removeAttribute(\"list\");\n    }\n    var pop = ensureTypePop253_();\n    if (!pop) return;\n    tpState253.target = inpEl;\n    tpState253.isSelect = false;\n    tpState253.items = items;\n    var hdr = document.getElementById(\"smyk253TpHdr\");\n    if (hdr) hdr.style.display = \"none\";\n    pop.style.display = \"flex\";\n    positionTypePop253_(inpEl);\n    filterAndRenderTypePop253_(inpEl.value || \"\");\n  }\n  window.smykOpenDropdownTypeaheadV253 = function(el, initChars) {\n    if (!el) return;\n    if (el.tagName === \"SELECT\") openTypePopForSelect253_(el, initChars || \"\");\n    else openTypePopForDatalistInput253_(el);\n  };\n\n  /* ==========================================================================\n   * PART C: 100% ZERO BROWSER / WEB / GOOGLE HISTORY PREFILL SHIELD\n   * ========================================================================== */\n  var FRESH_CLEAR_TEXT_IDS_253 = [\n    \"adMob\",\"adAltMob\",\"adName\",\"adFather\",\"adEmail\",\"adAddr\",\"adQual\",\"adDob\",\n    \"adCourse\",\"adFac1\",\"adFac2\",\"adRcpt\",\"adUtr\",\"adComments\",\"adHelpC\",\n    \"dfQuery\",\"dfMob\",\"dfName\",\"dfEid\",\"dfCourse\",\"dfAmt\",\"dfRcpt\",\"dfUtr\",\"dfRemarks\",\n    \"exPaidTo\",\"exDesc\",\"exAmt\",\"exUtr\",\"exRemarks\"\n  ];\n\n  function hardenFormInputAgainstHistory253_(el) {\n    if (!el || el.__smyk253NoHistory) return;\n    var tag = el.tagName;\n    if (tag === \"FORM\") {\n      el.setAttribute(\"autocomplete\", \"off\");\n      el.__smyk253NoHistory = true;\n      return;\n    }\n    if (tag !== \"INPUT\" && tag !== \"TEXTAREA\") return;\n    var tp = String(el.type || \"text\").toLowerCase();\n    if (tp === \"hidden\" || tp === \"file\" || tp === \"checkbox\" || tp === \"radio\" || tp === \"button\" || tp === \"submit\" || tp === \"date\" || tp === \"datetime-local\" || tp === \"month\") return;\n    var eid = String(el.id || \"\");\n    if (eid === \"loginEmail\" || eid === \"otpCodeInput\" || eid === \"smyk253TpSearch\") return;\n\n    el.__smyk253NoHistory = true;\n    var acMode = (tp === \"number\" || tp === \"tel\" || /mob|phone|amt|fee|utr|rcpt|pin/i.test(eid)) ? \"one-time-code\" : \"new-password\";\n    el.setAttribute(\"autocomplete\", acMode);\n    el.setAttribute(\"autocorrect\", \"off\");\n    el.setAttribute(\"autocapitalize\", \"off\");\n    el.setAttribute(\"spellcheck\", \"false\");\n    el.setAttribute(\"data-lpignore\", \"true\");\n    el.setAttribute(\"data-1p-ignore\", \"true\");\n    el.setAttribute(\"data-bwignore\", \"true\");\n    el.setAttribute(\"data-form-type\", \"other\");\n    if (!el.getAttribute(\"name\") || !/^smyk253_nf_/.test(el.getAttribute(\"name\"))) {\n      el.setAttribute(\"name\", \"smyk253_nf_\" + (eid || \"f\") + \"_\" + sessionSalt253);\n    }\n    if (el.form) el.form.setAttribute(\"autocomplete\", \"off\");\n  }\n\n  function scanAndHardenAllInputs253_(root) {\n    var scope = root && root.querySelectorAll ? root : document;\n    if (!scope || !scope.querySelectorAll) return;\n    var forms = scope.querySelectorAll(\"form\");\n    for (var f = 0; f < forms.length; f++) hardenFormInputAgainstHistory253_(forms[f]);\n    var fields = scope.querySelectorAll(\"input, textarea\");\n    for (var i = 0; i < fields.length; i++) hardenFormInputAgainstHistory253_(fields[i]);\n  }\n\n  /* ==========================================================================\n   * PART D: NEW ADMISSION METRO / NON-METRO 3D SWITCH + CITY AUTO-DEFAULT\n   * ========================================================================== */\n  var admTierState253 = { tier: \"NON_METRO\", manualForBranch: \"\" };\n\n  function detectMetroTierForBranch253_(branchRaw) {\n    var b = norm253_(branchRaw);\n    if (!b) return \"NON_METRO\";\n    if (METRO_SET_253[b]) return \"METRO\";\n    if (/\\b(faridabad|ahmedabad|ahemdabad|gandhinagar|jaipur|kota|jodhpur|ajmer|udaipur|alwar|sikar|beawar|chomu|dausa|bhilwara|baran|hanumangarh|churu|kuchaman|lucknow|kanpur|agra|aligarh|azamgarh|dehradun|bhopal|indore|jabalpur|ujjain|surat|vadodara|rajkot|patna|munger|raipur|guwahati|coimbatore|nashik|kolhapur|satara|srinagar)\\b/i.test(b)) {\n      return \"NON_METRO\";\n    }\n    if (/^(dl\\s*-)|\\b(delhi|new delhi|gurugram|gurgaon|mumbai|navi mumbai|thane|mira road|vasai|naigaon|nerul|ghatkopar|kandivali|sion|pune|lohegaon|chinchwad|kondhwa|fc road|greater noida|noida|bengaluru|bangalore|hyderabad|chennai|kolkata)\\b/i.test(b)) {\n      return \"METRO\";\n    }\n    return \"NON_METRO\";\n  }\n  window.smykDetectBranchFeeTierV253 = detectMetroTierForBranch253_;\n\n  function extractBranchCityName253_(branchRaw) {\n    var s = String(branchRaw || \"\").trim();\n    if (!s) return \"Selected Branch\";\n    var parts = s.split(/\\s*-\\s*/);\n    if (parts.length >= 2 && parts[0].length <= 3) return parts[1].trim();\n    return parts[0].trim();\n  }\n\n  function lookupDualCourseFees253_(courseRaw) {\n    var k = norm253_(courseRaw);\n    if (!k) return { nm: 0, mt: 0 };\n    if (window.scsState184 && window.scsState184.data && Array.isArray(window.scsState184.data.courses)) {\n      var cs = window.scsState184.data.courses;\n      for (var i = 0; i < cs.length; i++) {\n        var c = cs[i];\n        if (norm253_(c.name) === k || norm253_(c.rawName) === k || norm253_(c.legacyName) === k || norm253_(c.code) === k) {\n          var cm = Math.round(Number(c.metro) || 0);\n          var cnm = Math.round(Number(c.nonMetro) || 0);\n          if (cnm > 0 || cm > 0) return { nm: cnm || Math.round(cm * 0.8), mt: cm || Math.round(cnm * 1.25) };\n        }\n      }\n    }\n    var st = (typeof state !== \"undefined\" && state && state.admSchema) ? state.admSchema : null;\n    if (st) {\n      var mMap = st.courseMetroFees || {};\n      var nmMap = st.courseNonMetroFees || {};\n      var mv = mMap[k], nmv = nmMap[k];\n      if (mv && typeof mv === \"object\") { nmv = mv.nonMetro; mv = mv.metro; }\n      var mNum = Math.round(Number(mv) || 0);\n      var nmNum = Math.round(Number(nmv) || 0);\n      if (nmNum > 0 && mNum > 0) return { nm: nmNum, mt: mNum };\n      if (mNum > 0 && DUAL_FEES_253[k]) return { nm: DUAL_FEES_253[k][0] || Math.round(mNum * 0.8), mt: mNum };\n    }\n    if (DUAL_FEES_253[k]) return { nm: DUAL_FEES_253[k][0], mt: DUAL_FEES_253[k][1] };\n    var base = norm253_(k.split(\"\\u2014\")[0].split(\" - \")[0]);\n    if (base && DUAL_FEES_253[base]) return { nm: DUAL_FEES_253[base][0], mt: DUAL_FEES_253[base][1] };\n    var noPar = norm253_(k.replace(/\\([^)]*\\)/g, \"\"));\n    if (noPar && DUAL_FEES_253[noPar]) return { nm: DUAL_FEES_253[noPar][0], mt: DUAL_FEES_253[noPar][1] };\n    var dKeys = Object.keys(DUAL_FEES_253);\n    for (var di = 0; di < dKeys.length; di++) {\n      var dk = dKeys[di];\n      if (dk.length >= 5 && (dk.indexOf(k) === 0 || k.indexOf(dk) === 0)) {\n        return { nm: DUAL_FEES_253[dk][0], mt: DUAL_FEES_253[dk][1] };\n      }\n    }\n    if (st && st.courseMetroFees && Number(st.courseMetroFees[k]) > 0) {\n      var mf = Math.round(Number(st.courseMetroFees[k]));\n      return { nm: Math.round(mf * 0.8), mt: mf };\n    }\n    return { nm: 0, mt: 0 };\n  }\n  window.smykLookupDualCourseFeesV253 = lookupDualCourseFees253_;\n\n  function applyAdmTierUiAndRecalc253_(recalcFeeFromCatalog) {\n    var baseEl = document.getElementById(\"adMetroBaseFee\");\n    if (!baseEl) return;\n    var isMetro = (admTierState253.tier === \"METRO\");\n    var tierWord = isMetro ? \"Metro\" : \"Non-Metro\";\n\n    var wrap = baseEl.parentElement;\n    if (wrap && !document.getElementById(\"smyk253AdmTierSwitch\")) {\n      var origLbl = wrap.querySelector(\"label\");\n      var row = document.createElement(\"div\");\n      row.className = \"smyk253-tier-row\";\n      var newLbl = origLbl || document.createElement(\"label\");\n      newLbl.id = \"smyk253StdFeeLbl\";\n      var sw = document.createElement(\"div\");\n      sw.id = \"smyk253AdmTierSwitch\";\n      sw.className = \"smyk253-tier-sw\";\n      sw.innerHTML =\n        '<button type=\"button\" id=\"smyk253BtnMetro\" class=\"smyk253-tier-btn is-metro\" onclick=\"window.smykSetAdmFeeTierV253(\\'METRO\\',true)\">Metro</button>' +\n        '<button type=\"button\" id=\"smyk253BtnNonMetro\" class=\"smyk253-tier-btn is-nonmetro\" onclick=\"window.smykSetAdmFeeTierV253(\\'NON_METRO\\',true)\">Non-Metro</button>';\n      if (origLbl && origLbl.parentNode === wrap) {\n        wrap.insertBefore(row, origLbl);\n        row.appendChild(origLbl);\n      } else {\n        wrap.insertBefore(row, baseEl);\n        row.appendChild(newLbl);\n      }\n      row.appendChild(sw);\n    }\n\n    var lblEl = document.getElementById(\"smyk253StdFeeLbl\") || (wrap ? wrap.querySelector(\"label\") : null);\n    if (lblEl) lblEl.textContent = \"Standard \" + tierWord + \" Course Fee (Rs.) *\";\n    baseEl.placeholder = \"Auto-filled \" + tierWord + \" Fee\";\n\n    var bMet = document.getElementById(\"smyk253BtnMetro\");\n    var bNon = document.getElementById(\"smyk253BtnNonMetro\");\n    if (bMet) bMet.classList.toggle(\"active\", isMetro);\n    if (bNon) bNon.classList.toggle(\"active\", !isMetro);\n\n    var discMode = document.getElementById(\"adDiscModeV12\");\n    if (discMode && discMode.options && discMode.options.length > 0 && discMode.options[0].value === \"NONE\") {\n      discMode.options[0].text = \"Full \" + tierWord + \" Fee (No Discount)\";\n    }\n\n    var brVal = String((document.getElementById(\"adBranch\") || {}).value || \"\");\n    var cityDisp = extractBranchCityName253_(brVal);\n    var crsVal = String((document.getElementById(\"adCourse\") || {}).value || \"\").trim();\n    var hintEl = document.getElementById(\"adMetroFeeHintV12\");\n\n    if (recalcFeeFromCatalog && crsVal) {\n      var pair = lookupDualCourseFees253_(crsVal);\n      var pickedFee = isMetro ? pair.mt : pair.nm;\n      if (pickedFee > 0) {\n        window.__SMYK253_PROG_SET__ = true;\n        baseEl.value = String(pickedFee);\n        window.__SMYK253_PROG_SET__ = false;\n        if (hintEl) {\n          hintEl.style.color = isMetro ? \"#0f766e\" : \"#b45309\";\n          hintEl.textContent = tierWord + \" fee applied (\" + cityDisp + \"): Rs. \" + pickedFee.toLocaleString(\"en-IN\") +\n            (pair.mt && pair.nm && pair.mt !== pair.nm ? (\"  [Metro Rs. \" + pair.mt.toLocaleString(\"en-IN\") + \" | Non-Metro Rs. \" + pair.nm.toLocaleString(\"en-IN\") + \"]\") : \"\");\n        }\n        if (typeof window.recalcAdmMetroDiscountV12 === \"function\") {\n          window.recalcAdmMetroDiscountV12();\n        }\n      } else if (hintEl) {\n        hintEl.style.color = \"#475569\";\n        hintEl.textContent = tierWord + \" tier active (\" + cityDisp + \") \u2014 enter course fee\";\n      }\n    } else if (hintEl && !crsVal) {\n      hintEl.style.color = isMetro ? \"#0f766e\" : \"#b45309\";\n      hintEl.textContent = tierWord + \" fee tier set automatically for \" + cityDisp;\n    }\n  }\n\n  window.smykSetAdmFeeTierV253 = function(nextTier, isManualClick) {\n    var normT = (String(nextTier || \"\").toUpperCase() === \"METRO\") ? \"METRO\" : \"NON_METRO\";\n    admTierState253.tier = normT;\n    var brVal = String((document.getElementById(\"adBranch\") || {}).value || \"\");\n    if (isManualClick) admTierState253.manualForBranch = brVal;\n    applyAdmTierUiAndRecalc253_(true);\n  };\n\n  function syncAdmBranchMetroDefault253_(forceResetManual) {\n    var brEl = document.getElementById(\"adBranch\");\n    if (!brEl) return;\n    var brVal = String(brEl.value || \"\");\n    if (forceResetManual || admTierState253.manualForBranch !== brVal) {\n      admTierState253.manualForBranch = \"\";\n      admTierState253.tier = detectMetroTierForBranch253_(brVal);\n    }\n    applyAdmTierUiAndRecalc253_(true);\n  }\n\n  function installAdmissionMetroHooks253_() {\n    window.lookupMetroCourseFeeClientV12_ = function(courseVal) {\n      var pair = lookupDualCourseFees253_(courseVal);\n      return (admTierState253.tier === \"METRO\") ? pair.mt : pair.nm;\n    };\n    try { lookupMetroCourseFeeClientV12_ = window.lookupMetroCourseFeeClientV12_; } catch (_eLk) {}\n\n    window.onAdmCourseMetroSyncV12 = function() {\n      applyAdmTierUiAndRecalc253_(true);\n    };\n    try { onAdmCourseMetroSyncV12 = window.onAdmCourseMetroSyncV12; } catch (_eSy) {}\n\n    if (typeof window.onAdmBranchChangeScopedFacV134 === \"function\" && !window.onAdmBranchChangeScopedFacV134.__smyk253Hooked) {\n      var origBrChg = window.onAdmBranchChangeScopedFacV134;\n      var wrappedBrChg = function() {\n        var r = origBrChg.apply(this, arguments);\n        syncAdmBranchMetroDefault253_(true);\n        return r;\n      };\n      wrappedBrChg.__smyk253Hooked = true;\n      window.onAdmBranchChangeScopedFacV134 = wrappedBrChg;\n      try { onAdmBranchChangeScopedFacV134 = wrappedBrChg; } catch (_eBc) {}\n    }\n\n    if (typeof window.syncMultiCourseField238 === \"function\" && !window.syncMultiCourseField238.__smyk253Mc) {\n      var origMcSync = window.syncMultiCourseField238;\n      window.syncMultiCourseField238 = function(idx, field, val) {\n        var r = origMcSync.apply(this, arguments);\n        if (field === \"course\" && val) {\n          var pair = lookupDualCourseFees253_(val);\n          var fee = (admTierState253.tier === \"METRO\") ? pair.mt : pair.nm;\n          if (fee > 0) {\n            try { origMcSync.call(this, idx, \"totalFees\", String(fee)); } catch (_eMc) {}\n          }\n        }\n        return r;\n      };\n      window.syncMultiCourseField238.__smyk253Mc = true;\n    }\n  }\n\n  function scrubFreshFormAndSyncMetro253_(isFreshFormMount) {\n    scanAndHardenAllInputs253_(document);\n    if (isFreshFormMount && !window.__SMYK253_PROG_SET__) {\n      for (var i = 0; i < FRESH_CLEAR_TEXT_IDS_253.length; i++) {\n        var el = document.getElementById(FRESH_CLEAR_TEXT_IDS_253[i]);\n        if (!el || el.getAttribute(\"data-smyk253-user-dirty\") === \"1\") continue;\n        try {\n          if (el.matches && el.matches(\":-webkit-autofill\")) el.value = \"\";\n        } catch (_eAf) {}\n      }\n    }\n    if (document.getElementById(\"adMetroBaseFee\")) {\n      syncAdmBranchMetroDefault253_(false);\n    }\n  }\n\n  function checkDummyReceiptOrUtrClient253_(rcptRaw, utrRaw, payModeRaw) {\n    var rc = String(rcptRaw == null ? \"\" : rcptRaw).trim();\n    if (rc) {\n      var rcClean = rc.replace(/[^A-Za-z0-9]/g, \"\").toLowerCase();\n      if (!rcClean || /^(0+|9{4,}|123|1234|12345|123456|1234567|12345678|123456789|1234567890|0123|01234|4321|9876|98765|test|dummy|sample|na|nil|none|temp)$/.test(rcClean)) {\n        return \"Please enter the actual printed Receipt Number from the receipt book (placeholder numbers like \\\"\" + rc + \"\\\" are not allowed).\";\n      }\n    }\n    var pm = String(payModeRaw == null ? \"\" : payModeRaw).trim().toLowerCase();\n    var ut = String(utrRaw == null ? \"\" : utrRaw).trim();\n    if (ut && pm !== \"cash\") {\n      var utClean = ut.replace(/[^A-Za-z0-9]/g, \"\").toLowerCase();\n      if (utClean && /^(0{4,}|1{5,}|2{5,}|3{5,}|4{5,}|5{5,}|6{5,}|7{5,}|8{5,}|9{4,}|1234|12345|123456|1234567|12345678|123456789|1234567890|123456789012|0123456789\\d*|0987654321|9876543210\\d*|test|dummy|sample|na|nil|none|temp)$/.test(utClean)) {\n        return \"Please enter the genuine bank or UPI Transaction Reference Number from the payment screen (placeholder numbers like \\\"\" + ut + \"\\\" are not allowed).\";\n      }\n    }\n    return \"\";\n  }\n  window.smykCheckDummyReceiptOrUtrV256 = checkDummyReceiptOrUtrClient253_;\n\n  /* ==========================================================================\n   * PART E: RPC LIFECYCLE HOOK + ROLE-GATED PRE-WARMER\n   * ========================================================================== */\n  function installRpcLifecycleAndPrewarmHooks253_() {\n    if (typeof window.invokeCookielessPostRpcV205_ === \"function\" && !window.invokeCookielessPostRpcV205_.__smyk253Wrapped) {\n      var origPostRpc = window.invokeCookielessPostRpcV205_;\n      var wrappedPostRpc = function(fnName, argsArr, onOk, onFail, timeoutMs) {\n        try {\n          if (fnName === \"getCertHubDataV129\" || fnName === \"fetchCashInHandPassbookV8\") {\n            var u = (typeof state !== \"undefined\" && state && state.user) ? state.user : null;\n            var sub = (typeof state !== \"undefined\" && state && state.subTab) ? String(state.subTab).toUpperCase() : \"\";\n            var ws = (typeof state !== \"undefined\" && state && state.workspace) ? String(state.workspace).toLowerCase() : \"\";\n            var viewing = /CERT|HISAB|CASH|ACCOUNTS/.test(sub) || ws === \"accounts\" || ws === \"certs\";\n            if (u && !viewing) {\n              var rBag = String((u.role || \"\") + \" \" + (u.roleDisplay || \"\")).toLowerCase();\n              if (!/\\b(super[\\s_-]*admin|sub[\\s_-]*admin|admin|cmd|director|founder|accounts?|accountant|finance|audit|auditor)\\b/.test(rBag)) {\n                if (typeof onOk === \"function\") setTimeout(function() { try { onOk({ ok: true, skippedPrewarm253: true, items: [], rows: [] }); } catch (_e0) {} }, 0);\n                return;\n              }\n            }\n          }\n          if (fnName === \"submitSmartAdmissionEntry\" && Array.isArray(argsArr) && argsArr[1] && typeof argsArr[1] === \"object\") {\n            argsArr[1].feeCityTier = admTierState253.tier;\n          }\n          if ((fnName === \"submitSmartAdmissionEntry\" || fnName === \"submitUnrestrictedDueFeeEntry\" || fnName === \"submitSmartExpenseEntryV8\") && Array.isArray(argsArr) && argsArr[1] && typeof argsArr[1] === \"object\") {\n            var pChk = argsArr[1];\n            var dErr = checkDummyReceiptOrUtrClient253_(pChk.receiptNo || pChk.rcptNo || pChk.receiptNumber || \"\", pChk.utr || pChk.utrNo || pChk.txnRef || pChk.transactionId || \"\", pChk.paymentMode || pChk.mode || \"\");\n            if (dErr) {\n              showCrispBottomStatus253_(dErr, \"err\");\n              if (typeof onFail === \"function\") setTimeout(function() { try { onFail(new Error(dErr)); } catch (_eDf) {} }, 0);\n              return;\n            }\n          }\n        } catch (_ePre) {}\n\n        activeInflightRpcs253++;\n        var doneOk = function(res) {\n          activeInflightRpcs253 = Math.max(0, activeInflightRpcs253 - 1);\n          if (sbCurrentKind253 === \"work\" && activeInflightRpcs253 === 0) clearBottomStatus253_(false);\n          if (/^(submit|save|approve|process|update|apply|verify)/i.test(String(fnName || \"\")) && res && res.ok !== false) {\n            var hc = document.getElementById(\"smyk247ActionHelperCard\");\n            if (hc) hc.style.display = \"none\";\n          }\n          if (typeof onOk === \"function\") return onOk(res);\n        };\n        var doneFail = function(err) {\n          activeInflightRpcs253 = Math.max(0, activeInflightRpcs253 - 1);\n          if (sbCurrentKind253 === \"work\" && activeInflightRpcs253 === 0) clearBottomStatus253_(false);\n          if (typeof onFail === \"function\") return onFail(err);\n        };\n        return origPostRpc.call(this, fnName, argsArr, doneOk, doneFail, timeoutMs);\n      };\n      wrappedPostRpc.__smyk253Wrapped = true;\n      window.invokeCookielessPostRpcV205_ = wrappedPostRpc;\n    }\n  }\n\n  /* ==========================================================================\n   * GLOBAL CAPTURE EVENT DELEGATION\n   * ========================================================================== */\n  if (typeof document !== \"undefined\" && typeof document.addEventListener === \"function\") {\n    document.addEventListener(\"mousedown\", function(ev) {\n      lastUserActionTs253 = Date.now();\n      if (ev.button && ev.button !== 0) return;\n      var t = ev.target;\n      var pop = document.getElementById(\"smyk253TypePop\");\n      var sel = (t && t.tagName === \"SELECT\") ? t : (t && t.closest ? t.closest(\"select\") : null);\n      if (sel && !sel.disabled && !sel.multiple && (Number(sel.size) || 0) <= 1) {\n        var optsCnt = (sel.options && sel.options.length) || 0;\n        if (optsCnt >= 2) {\n          ev.preventDefault();\n          if (pop && pop.style.display !== \"none\" && tpState253.target === sel) {\n            closeTypePop253_(true);\n          } else {\n            openTypePopForSelect253_(sel, \"\");\n          }\n          return;\n        }\n      }\n      if (pop && pop.style.display !== \"none\") {\n        if (!pop.contains(t) && t !== tpState253.target) closeTypePop253_(false);\n      }\n    }, true);\n\n    document.addEventListener(\"focusin\", function(ev) {\n      var el = ev.target;\n      if (!el || !el.tagName) return;\n      hardenFormInputAgainstHistory253_(el);\n      if (el.tagName === \"INPUT\" && (el.getAttribute(\"list\") || el.__smyk253OrigList || el.getAttribute(\"data-smyk253-list\"))) {\n        openTypePopForDatalistInput253_(el);\n      }\n    }, true);\n\n    document.addEventListener(\"input\", function(ev) {\n      var el = ev.target;\n      if (!el || el.id === \"smyk253TpSearch\") return;\n      var recentHuman = (Date.now() - lastUserActionTs253) < 2500;\n      if (!recentHuman && !window.__SMYK253_PROG_SET__ && el.tagName === \"INPUT\" && FRESH_CLEAR_TEXT_IDS_253.indexOf(el.id) !== -1 && el.getAttribute(\"data-smyk253-user-dirty\") !== \"1\") {\n        try {\n          if (el.matches && el.matches(\":-webkit-autofill\")) { el.value = \"\"; return; }\n        } catch (_eM) {}\n      }\n      if (recentHuman) {\n        el.setAttribute(\"data-smyk253-user-dirty\", \"1\");\n        if (sbCurrentKind253 === \"err\" || sbCurrentKind253 === \"warn\") clearBottomStatus253_(true);\n      }\n      if (el.tagName === \"INPUT\" && (el.__smyk253OrigList || el.getAttribute(\"data-smyk253-list\") || el.getAttribute(\"list\"))) {\n        if (tpState253.target !== el) openTypePopForDatalistInput253_(el);\n        else filterAndRenderTypePop253_(el.value || \"\");\n      }\n      if (el.id === \"adCourse\") applyAdmTierUiAndRecalc253_(true);\n    }, true);\n\n    document.addEventListener(\"change\", function(ev) {\n      var el = ev.target;\n      if (!el) return;\n      if ((Date.now() - lastUserActionTs253) < 2500 && (sbCurrentKind253 === \"err\" || sbCurrentKind253 === \"warn\")) {\n        clearBottomStatus253_(true);\n      }\n      if (el.id === \"adBranch\") syncAdmBranchMetroDefault253_(true);\n      if (el.id === \"adCourse\") applyAdmTierUiAndRecalc253_(true);\n    }, true);\n\n    document.addEventListener(\"keydown\", function(ev) {\n      lastUserActionTs253 = Date.now();\n      var el = ev.target;\n      if (ev.key === \"Escape\") {\n        closeTypePop253_(false);\n        clearBottomStatus253_(true);\n        return;\n      }\n      if (el && el !== document.getElementById(\"smyk253TpSearch\") && tpState253.target === el && !tpState253.isSelect) {\n        if (handleTypePopKeydown253_(ev, false)) return;\n      }\n      if (el && el.tagName === \"SELECT\" && !el.disabled && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {\n        if (ev.key && ev.key.length === 1 && /[A-Za-z0-9+\\-./]/.test(ev.key)) {\n          ev.preventDefault();\n          openTypePopForSelect253_(el, ev.key);\n        } else if (ev.key === \"Backspace\" || ev.key === \"/\" || ev.key === \" \" || ev.key === \"Enter\" || ev.key === \"ArrowDown\") {\n          ev.preventDefault();\n          openTypePopForSelect253_(el, \"\");\n        }\n      }\n    }, true);\n\n    window.addEventListener(\"scroll\", function(ev) {\n      var pop = document.getElementById(\"smyk253TypePop\");\n      if (pop && pop.style.display !== \"none\" && tpState253.target) {\n        if (ev.target && pop.contains && pop.contains(ev.target)) return;\n        positionTypePop253_(tpState253.target);\n      }\n    }, true);\n  }\n\n  function bootSmartUx253_() {\n    installCleanNotificationOverrides253_();\n    installAdmissionMetroHooks253_();\n    installRpcLifecycleAndPrewarmHooks253_();\n    scrubFreshFormAndSyncMetro253_(false);\n\n    if (typeof MutationObserver === \"function\" && document.body && !window.__smyk253Mo) {\n      var moScheduled = false;\n      window.__smyk253Mo = new MutationObserver(function(muts) {\n        var sawFormOrFee = false;\n        for (var i = 0; i < muts.length; i++) {\n          var added = muts[i].addedNodes;\n          if (added && added.length) { sawFormOrFee = true; break; }\n        }\n        if (!sawFormOrFee || moScheduled) return;\n        moScheduled = true;\n        setTimeout(function() {\n          moScheduled = false;\n          installCleanNotificationOverrides253_();\n          installAdmissionMetroHooks253_();\n          installRpcLifecycleAndPrewarmHooks253_();\n          scrubFreshFormAndSyncMetro253_(false);\n        }, 40);\n      });\n      window.__smyk253Mo.observe(document.body, { childList: true, subtree: true });\n    }\n  }\n\n  if (document.readyState === \"loading\") {\n    document.addEventListener(\"DOMContentLoaded\", bootSmartUx253_);\n  } else {\n    bootSmartUx253_();\n  }\n  setTimeout(bootSmartUx253_, 250);\n  setTimeout(bootSmartUx253_, 1200);\n})();\n</script>\n";
}

/* --------------------------------------------------------------------------
 * 4. SAFE NATIVE <4.7 MiB HTML COMPACTOR & SHELL ENGINE (ZERO document.write!)
 *    - Exposes smyk251_tuneFullHtmlBeforeCompress_ so #36 ZZZ1 hooks cleanly!
 *    - Works seamlessly BOTH standalone AND beneath #37 ZZZZ_!
 * -------------------------------------------------------------------------- */
function smyk253_escAttr_(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function smyk253_isLegacyIntermediateShellKey_(keyRaw) {
  var k = String(keyRaw || '');
  if (!k || k.indexOf(SMYK_V253_CFG.NATIVE_SHELL_KEY) === 0) return false;
  return (
    k.indexOf('SMYK_SHELL_CANON_') === 0 ||
    k.indexOf('SMYK_OUTER_SHELL_GZ_') === 0 ||
    k.indexOf('SMYK_OUTER248_') === 0 ||
    k.indexOf('SMYK_OUTER249_') === 0 ||
    k.indexOf('SMYK_OUTER250_') === 0 ||
    k.indexOf('SMYK_HYPER253_RAW_SH_') === 0 ||
    k.indexOf('SMYK_HYPER251_RAW_SH_') === 0
  );
}

function smyk253_clearAllShellCaches_() {
  if (__SMYK_V253_CLEARING__) return;
  __SMYK_V253_CLEARING__ = true;
  try {
    var g = (typeof globalThis !== 'undefined') ? globalThis : this;
    __SMYK_V253_NATIVE_RAM__ = { tpl: '', exp: 0 };
    if (g.__SMYK_V256_SHELL_RAM__) g.__SMYK_V256_SHELL_RAM__ = { tpl: '', exp: 0 };
    if (g.__SMYK_V240_ISOLATE_RAM_CACHE__ && typeof g.__SMYK_V240_ISOLATE_RAM_CACHE__ === 'object') {
      delete g.__SMYK_V240_ISOLATE_RAM_CACHE__[SMYK_V253_CFG.NATIVE_SHELL_KEY];
      delete g.__SMYK_V240_ISOLATE_RAM_CACHE__['SMYK_SHELL_CANON_V234_2'];
      delete g.__SMYK_V240_ISOLATE_RAM_CACHE__['SMYK_OUTER_SHELL_GZ_V255'];
    }
    if (g.__SMYK_V256_SHELL_RAM__) g.__SMYK_V256_SHELL_RAM__ = { tpl: '', exp: 0 };
    if (g.__SMYK_V255_OUTER_SHELL_RAM__) g.__SMYK_V255_OUTER_SHELL_RAM__ = { html: '', execUrl: '', exp: 0 };
    if (g.__SMYK_V250_OUTER_SHELL_RAM__) g.__SMYK_V250_OUTER_SHELL_RAM__.exp = 0;
    if (g.__SMYK_V249_OUTER_SHELL_RAM__) g.__SMYK_V249_OUTER_SHELL_RAM__.exp = 0;
    if (g.__SMYK_V248_OUTER_SHELL_RAM__) g.__SMYK_V248_OUTER_SHELL_RAM__.exp = 0;
    if (g.__SMYK_V247_OUTER_SHELL_RAM__) g.__SMYK_V247_OUTER_SHELL_RAM__.exp = 0;
    if (g.__SMYK_V245_SHELL_RAM__) g.__SMYK_V245_SHELL_RAM__.exp = 0;

    try {
      if (typeof g.smyk252_flushAllPortalHtmlShellCaches_ === 'function') {
        g.smyk252_flushAllPortalHtmlShellCaches_();
      }
    } catch (_e252) {}
    try {
      if (typeof g.smyk256_purgeLegacyBrokenAndStaleShellCaches_ === 'function') {
        g.smyk256_purgeLegacyBrokenAndStaleShellCaches_();
      }
    } catch (_e256) {}

    try {
      var sc = CacheService.getScriptCache();
      var rm = [
        SMYK_V253_CFG.NATIVE_SHELL_KEY,
        SMYK_V253_CFG.NATIVE_SHELL_KEY + '_META',
        'SMYK_HYPER253_RAW_SH_V1_META',
        'SMYK_HYPER253_RAW_SH_V2_META',
        'SMYK_OUTER_SHELL_GZ_V255',
        'SMYK_OUTER_SHELL_GZ_V255_META'
      ];
      for (var i = 0; i < 26; i++) {
        rm.push('SMYK_HYPER253_RAW_SH_V1_C' + i);
        rm.push('SMYK_HYPER253_RAW_SH_V2_C' + i);
        rm.push('SMYK_OUTER_SHELL_GZ_V255_C' + i);
        rm.push(SMYK_V253_CFG.NATIVE_SHELL_KEY + '_C' + i);
      }
      sc.removeAll(rm);
    } catch (_eClr) {}
  } finally {
    __SMYK_V253_CLEARING__ = false;
  }
}

function smyk253_injectAndTuneHtml_(rawHtml) {
  var h = String(rawHtml || '');
  if (!h) return h;

  h = h.replace(
    'var governedGap = Math.max(ms, 9500);',
    'var governedGap = Math.max(ms, 12000);'
  );
  h = h.replace(
    'if (ms <= 1050 && /secs|updateClock|qrTimer|otp|stopwatch|countdown/i.test(src)) {\n      return origSetInterval.apply(window, arguments);\n    }',
    'if (ms <= 1050 && /secs|updateClock|qrTimer|otp|stopwatch|countdown/i.test(src)) {\n      var clkGap = /updateClock/i.test(src) ? Math.max(ms, 1000) : ms;\n      return origSetInterval.call(window, function(){ if (!document.hidden) { try { fn.call(window); } catch(_ec){} } }, clkGap);\n    }'
  );

  try {
    var sProps = PropertiesService.getScriptProperties();
    var cdnMode = sProps.getProperty('SMYK_STAGE1_CDN_MODE') || 'INLINE_SAFE';
    if (cdnMode === 'MUMBAI_CDN_ACCEL') {
      var cdnBase = String(sProps.getProperty('SMYK_MUMBAI_CDN_BASE_V256') || SMYK_V253_CFG.CDN_DEFAULT_BASE || '');
      var mOrig = cdnBase.match(/^https:\/\/[^\/]+/i);
      var cdnOrigin = mOrig ? mOrig[0] : 'https://samyak-one-portal-o2sib3unyq-el.a.run.app';
      var preHint = '<link rel="preconnect" href="' + cdnOrigin + '" crossorigin>';
      var hIdx = h.indexOf('<head>');
      if (hIdx !== -1 && h.indexOf('rel="preconnect" href="' + cdnOrigin) === -1) {
        h = h.slice(0, hIdx + 6) + preHint + h.slice(hIdx + 6);
      }
    }
  } catch (_eCdn) {}

  if (h.indexOf('smykSmartFormsAndStatusV253Js') === -1) {
    var bundle = smyk253_buildClientBundleHtml_();
    var idxB = h.lastIndexOf('</body>');
    h = idxB !== -1 ? (h.slice(0, idxB) + '\n' + bundle + '\n' + h.slice(idxB)) : (h + '\n' + bundle);
  }
  return h;
}

// Bridge hook automatically wrapped by #36 ZZZ1_SamyakAddedByTeamAndAlignV255!
function smyk251_tuneFullHtmlBeforeCompress_(rawHtml) {
  return smyk253_injectAndTuneHtml_(rawHtml);
}

function smyk253_compactNativeHtmlSafely_(rawHtml) {
  var h = String(rawHtml || '');
  if (!h || h.indexOf('SMYK256_COMPACT_SAFE') !== -1) return h;

  var hLow = h.toLowerCase();
  var out = [];
  var pos = 0;
  var len = h.length;
  var openRe = /<(script|style|textarea|pre)\b[^>]*>/gi;
  var m;

  while ((m = openRe.exec(h)) !== null) {
    var tagStart = m.index;
    if (tagStart < pos) continue;

    if (tagStart > pos) {
      out.push(
        h.slice(pos, tagStart)
          .replace(/<!--(?!SMYK_SAFEHTML)[\s\S]*?-->/g, '')
          .replace(/^[ \t]+/gm, '')
          .replace(/\n{2,}/g, '\n')
      );
    }

    var openTag = m[0];
    var tagName = m[1].toLowerCase();
    var bodyStart = tagStart + openTag.length;
    var closeNeedle = '</' + tagName + '>';
    var closeIdx = hLow.indexOf(closeNeedle, bodyStart);

    if (closeIdx === -1) {
      out.push(h.slice(tagStart));
      pos = len;
      break;
    }

    var innerBody = h.slice(bodyStart, closeIdx);
    var closeTag = h.slice(closeIdx, closeIdx + closeNeedle.length);

    if (tagName === 'style') {
      innerBody = innerBody
        .replace(/\/[*][\s\S]*?[*]\//g, '')
        .replace(/^[ \t]+/gm, '')
        .replace(/\n{2,}/g, '\n');
      out.push(openTag + innerBody + closeTag);
    } else if (tagName === 'script') {
      if (/type\s*=\s*["'](text\/plain|application\/json)["']/i.test(openTag)) {
        out.push(openTag + innerBody + closeTag);
      } else {
        innerBody = innerBody
          .replace(/^[ \t]*\/\/[^\n]*$/gm, '')
          .replace(/^[ \t]+/gm, '')
          .replace(/\n[ \t]*\n+/g, '\n')
          .replace(/<\/body>/gi, '\\x3c/body>')
          .replace(/<\/html>/gi, '\\x3c/html>')
          .replace(/<\/head>/gi, '\\x3c/head>');
        out.push(openTag + innerBody + closeTag);
      }
    } else {
      out.push(openTag + innerBody + closeTag);
    }

    pos = closeIdx + closeNeedle.length;
    openRe.lastIndex = pos;
  }

  if (pos < len) {
    out.push(
      h.slice(pos)
        .replace(/<!--(?!SMYK_SAFEHTML)[\s\S]*?-->/g, '')
        .replace(/^[ \t]+/gm, '')
        .replace(/\n{2,}/g, '\n')
    );
  }

  var joined = out.join('');
  var stripped = joined.replace(/<\/body>\s*<\/html>/gi, '').replace(/<\/body>/gi, '').replace(/<\/html>/gi, '');
  return stripped + '\n<!--SMYK256_COMPACT_SAFE-->\n<script>/* \\x3c/body> */<\/script>\n</body>\n</html>';
}

function smyk253_buildFreshRequestTokens_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var now = Date.now();
  var execUrl = (typeof g.resolveExecUrl_ === 'function') ? String(g.resolveExecUrl_() || '') : '';

  if (__SMYK_V253_OAUTH_PROPS_RAM__.exp <= now) {
    try {
      var props = PropertiesService.getScriptProperties();
      __SMYK_V253_OAUTH_PROPS_RAM__ = {
        cid: String(props.getProperty('GOOGLE_CLIENT_ID') || '').trim().replace(/^'+/, ''),
        csec: String(props.getProperty('GOOGLE_CLIENT_SECRET') || '').trim().replace(/^'+/, ''),
        exp: now + 600000
      };
    } catch (_ePr) {
      __SMYK_V253_OAUTH_PROPS_RAM__ = { cid: '', csec: '', exp: now + 60000 };
    }
  }

  var ssoAuthUrl = '';
  try {
    var cid = __SMYK_V253_OAUTH_PROPS_RAM__.cid;
    var csec = __SMYK_V253_OAUTH_PROPS_RAM__.csec;
    if (cid && execUrl && typeof g.createOAuthState_ === 'function') {
      var st = g.createOAuthState_();
      if (csec) {
        ssoAuthUrl = 'https://accounts.google.com/o/oauth2/v2/auth?client_id=' + encodeURIComponent(cid) +
          '&redirect_uri=' + encodeURIComponent(execUrl) +
          '&response_type=code&scope=' + encodeURIComponent('openid email profile') +
          '&prompt=select_account&state=' + encodeURIComponent(st);
      } else {
        var nonce = Utilities.getUuid().replace(/-/g, '').slice(0, 18);
        ssoAuthUrl = 'https://accounts.google.com/o/oauth2/v2/auth?client_id=' + encodeURIComponent(cid) +
          '&redirect_uri=' + encodeURIComponent(execUrl) +
          '&response_type=id_token&response_mode=fragment' +
          '&scope=' + encodeURIComponent('openid email profile') +
          '&nonce=' + encodeURIComponent(nonce) +
          '&prompt=select_account&state=' + encodeURIComponent(st);
      }
    }
  } catch (_eSso) {}

  var otpGate = '';
  try {
    if (typeof g.createOtpHumanGateTokenV216_ === 'function') {
      otpGate = String(g.createOtpHumanGateTokenV216_() || '');
    }
  } catch (_eOtp) {}

  return { execUrl: execUrl, ssoAuthUrl: ssoAuthUrl, otpGate: otpGate };
}

function smyk253_tokenizeNativeShell_(compactedHtml, currentExecUrl) {
  var s = String(compactedHtml || '');
  s = s.replace(
    /(<div\s+id="bootData"[\s\S]*?data-sso-auth-url=")([^"]*)(")/i,
    '$1' + SMYK_V253_CFG.TOK_SSO_URL + '$3'
  );
  s = s.replace(
    /(<div\s+id="bootData"[\s\S]*?data-otp-gate=")([^"]*)(")/i,
    '$1' + SMYK_V253_CFG.TOK_OTP_GATE + '$3'
  );
  if (currentExecUrl) {
    s = s.split(smyk253_escAttr_(currentExecUrl)).join(SMYK_V253_CFG.TOK_EXEC);
    s = s.split(currentExecUrl).join(SMYK_V253_CFG.TOK_EXEC);
  }
  s = s.split('__SMYK_EXEC_URL_V245__').join(SMYK_V253_CFG.TOK_EXEC);
  s = s.split('__SMYK_EXEC_URL_V253__').join(SMYK_V253_CFG.TOK_EXEC);
  return s;
}

function smyk253_hydrateNativeShell_(tplStr) {
  var toks = smyk253_buildFreshRequestTokens_();
  var out = String(tplStr || '');
  out = out.replace(SMYK_V253_CFG.TOK_SSO_URL, smyk253_escAttr_(toks.ssoAuthUrl));
  out = out.replace(SMYK_V253_CFG.TOK_OTP_GATE, smyk253_escAttr_(toks.otpGate));
  return out.split(SMYK_V253_CFG.TOK_EXEC).join(toks.execUrl || '');
}

function smyk253_wrapNativeHtmlOut_(finalHtml) {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var htmlOut = HtmlService.createHtmlOutput(finalHtml)
    .setTitle('Samyak One Portal — Live Operations & Mobile Workspace')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  try {
    if (typeof g.ensureMobileWebAppMetaV143_ === 'function') {
      g.ensureMobileWebAppMetaV143_(htmlOut);
    } else {
      htmlOut.addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
    }
  } catch (_eMv) {}
  return htmlOut;
}

(function installSmartFormsSafeNativeDoGetV253_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;

  if (typeof g.doGet === 'function' && !g.doGet.__smyk253Outer) {
    var prevDoGetAll = g.doGet;
    var outerDoGet253 = function(e) {
      var params = (e && e.parameter) ? e.parameter : {};
      var isPlain = Boolean(params.plain);
      var isSpecial = Boolean(
        params.form || params.mode || params.action || params.view ||
        params.webhook || params.worker || params['hub.mode'] || params.verify ||
        params.certId || params.cert_dl || params.receipt || params.pulse ||
        params.join || params.parent || params.pwa_manifest || params.unsubscribe ||
        params.classroom || params.lms || params.student || params.alumni ||
        params.intent || params.note_dl || params.ai_chat || params.sso_bridge_tok ||
        params.code || params.state || params.token || params.ssoSessionToken ||
        params.error
      );

      if (isSpecial) {
        return prevDoGetAll.apply(this, arguments);
      }

      var tuneFn = (typeof g.smyk251_tuneFullHtmlBeforeCompress_ === 'function')
        ? g.smyk251_tuneFullHtmlBeforeCompress_
        : smyk253_injectAndTuneHtml_;

      // Fast path when #37 ZZZZ_ calls down with ?plain=1 (or explicit ?plain=1 debug)
      if (isPlain) {
        var origGetPlain = g.smyk240GetMaxGzipCache_;
        var origPutPlain = g.smyk240PutMaxGzipCache_;
        if (typeof origGetPlain === 'function') {
          g.smyk240GetMaxGzipCache_ = function(k) {
            if (smyk253_isLegacyIntermediateShellKey_(k)) return '';
            return origGetPlain.apply(this, arguments);
          };
        }
        if (typeof origPutPlain === 'function') {
          g.smyk240PutMaxGzipCache_ = function(k) {
            if (smyk253_isLegacyIntermediateShellKey_(k)) return true;
            return origPutPlain.apply(this, arguments);
          };
        }
        var plainOut;
        try {
          plainOut = prevDoGetAll.apply(this, arguments);
        } finally {
          if (origGetPlain) g.smyk240GetMaxGzipCache_ = origGetPlain;
          if (origPutPlain) g.smyk240PutMaxGzipCache_ = origPutPlain;
        }
        if (plainOut && typeof plainOut.getContent === 'function' && typeof plainOut.setContent === 'function') {
          var pc = plainOut.getContent();
          if (pc && pc.length > 200000) {
            plainOut.setContent(smyk253_compactNativeHtmlSafely_(tuneFn(pc)));
          }
        }
        return plainOut;
      }

      var now = Date.now();

      // Tier 1: <1ms Isolate RAM Hit
      if (__SMYK_V253_NATIVE_RAM__.tpl && __SMYK_V253_NATIVE_RAM__.exp > now) {
        return smyk253_wrapNativeHtmlOut_(smyk253_hydrateNativeShell_(__SMYK_V253_NATIVE_RAM__.tpl));
      }

      // Tier 2: Single-RPC Gzip CacheService Hit
      if (typeof g.smyk240GetMaxGzipCache_ === 'function') {
        var cachedTpl = g.smyk240GetMaxGzipCache_(SMYK_V253_CFG.NATIVE_SHELL_KEY);
        if (
          cachedTpl &&
          cachedTpl.indexOf('smykHyperGzPayload253') === -1 &&
          cachedTpl.indexOf('smykSmartFormsAndStatusV253Js') !== -1 &&
          (!tuneFn.__v255Wrapped || cachedTpl.indexOf('smykAddedByAndAlignV255Js') !== -1)
        ) {
          __SMYK_V253_NATIVE_RAM__ = { tpl: cachedTpl, exp: now + 600000 };
          return smyk253_wrapNativeHtmlOut_(smyk253_hydrateNativeShell_(cachedTpl));
        }
      }

      // Tier 3: Cold Native Build (skip all 6 intermediate 5MB SMYK_SHELL_CANON_* caches)
      var origGetGz = g.smyk240GetMaxGzipCache_;
      var origPutGz = g.smyk240PutMaxGzipCache_;
      if (typeof origGetGz === 'function') {
        g.smyk240GetMaxGzipCache_ = function(k) {
          if (smyk253_isLegacyIntermediateShellKey_(k)) return '';
          return origGetGz.apply(this, arguments);
        };
      }
      if (typeof origPutGz === 'function') {
        g.smyk240PutMaxGzipCache_ = function(k) {
          if (smyk253_isLegacyIntermediateShellKey_(k)) return true;
          return origPutGz.apply(this, arguments);
        };
      }

      var baseOut;
      try {
        baseOut = prevDoGetAll.apply(this, arguments);
      } finally {
        if (origGetGz) g.smyk240GetMaxGzipCache_ = origGetGz;
        if (origPutGz) g.smyk240PutMaxGzipCache_ = origPutGz;
      }

      if (baseOut && typeof baseOut.getContent === 'function') {
        var rawHtml = baseOut.getContent();
        if (rawHtml && rawHtml.length > 200000 && /<!DOCTYPE html/i.test(rawHtml)) {
          var tuned = tuneFn(rawHtml);
          var compacted = smyk253_compactNativeHtmlSafely_(tuned);
          var execUrlNow = (typeof g.resolveExecUrl_ === 'function') ? String(g.resolveExecUrl_() || '') : '';
          var tpl = smyk253_tokenizeNativeShell_(compacted, execUrlNow);
          __SMYK_V253_NATIVE_RAM__ = { tpl: tpl, exp: Date.now() + 600000 };
          if (typeof g.smyk240PutMaxGzipCache_ === 'function') {
            try {
              g.smyk240PutMaxGzipCache_(SMYK_V253_CFG.NATIVE_SHELL_KEY, tpl, SMYK_V253_CFG.TTL_SEC);
            } catch (_ePutN) {}
          }
          return smyk253_wrapNativeHtmlOut_(smyk253_hydrateNativeShell_(tpl));
        }
      }
      return baseOut;
    };
    outerDoGet253.__smyk253Outer = true;
    g.doGet = outerDoGet253;
  }

  [
    'smyk245_clearFinalShellCache_',
    'smyk249_purgeShellAndCertCaches_',
    'smyk250_purgeOuterShellCaches_',
    'smyk252_flushAllPortalHtmlShellCaches_'
  ].forEach(function(fnNm) {
    if (typeof g[fnNm] === 'function' && !g[fnNm].__smyk253Hooked) {
      var origClr = g[fnNm];
      g[fnNm] = function(certOnly) {
        if (!certOnly) smyk253_clearAllShellCaches_();
        return origClr.apply(this, arguments);
      };
      g[fnNm].__smyk253Hooked = true;
    }
  });
})();

/* --------------------------------------------------------------------------
 * 5. ONE-TIME CLUBBED HYGIENE CLEANUP + NATIVE SHELL ACTIVATION RUNNER
 * -------------------------------------------------------------------------- */
function smyk253_runOneTimeHubHygieneCleanup_() {
  var stats = {
    cloudSyncEchoPurged: 0,
    duplicateReceiptsPurged: 0,
    receiptsKept: 0,
    foulPlaySpamMerged: 0,
    foulPlayOpenKept: 0,
    deferredQueueDrained: 0
  };
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;

  try {
    var hubSs = SpreadsheetApp.openById(SMYK_V253_CFG.HUB_SHEET_ID);

    // 1. Purge 356 CLOUD_SYNC echo rows + exact double-click duplicate rows in _Official_Receipts_Ledger
    var rcptSh = hubSs.getSheetByName('_Official_Receipts_Ledger');
    if (rcptSh && rcptSh.getLastRow() >= 2) {
      var rLr = rcptSh.getLastRow();
      var rLc = Math.max(24, rcptSh.getLastColumn());
      var allVals = rcptSh.getRange(1, 1, rLr, rLc).getValues();
      var hdr = allVals[0];
      var keptRows = [];
      var seenUid = {};
      var seenBiz = {};

      for (var i = 1; i < allVals.length; i++) {
        var row = allVals[i];
        var uid = String(row[0] || '').trim().toUpperCase();
        var eidChk = String(row[3] || '').trim();
        if (!uid && !eidChk) continue;
        var chSent = String(row[22] || '').trim().toUpperCase();
        if (chSent === 'CLOUD_SYNC') {
          stats.cloudSyncEchoPurged++;
          continue;
        }
        var bKey = smyk253_makeReceiptIdempKey_(row);
        if ((uid && seenUid[uid]) || (bKey && seenBiz[bKey])) {
          stats.duplicateReceiptsPurged++;
          continue;
        }
        if (uid) seenUid[uid] = 1;
        if (bKey) seenBiz[bKey] = 1;
        keptRows.push(row);
      }

      stats.receiptsKept = keptRows.length;
      if (stats.cloudSyncEchoPurged > 0 || stats.duplicateReceiptsPurged > 0) {
        var newMatrix = [hdr].concat(keptRows);
        rcptSh.getRange(1, 1, rLr, rLc).clearContent();
        rcptSh.getRange(1, 1, newMatrix.length, rLc).setValues(newMatrix);
        try { CacheService.getScriptCache().remove('SMYK_V175_HUB_FAST'); } catch (_eR1) {}
      }
    }

    // 2. Consolidate repeat <4h HIGH/MEDIUM Foul-Play spam rows in _FoulPlay_Security_Alerts_V250
    var fpSh = hubSs.getSheetByName('_FoulPlay_Security_Alerts_V250');
    if (fpSh && fpSh.getLastRow() >= 2) {
      var fpLr = fpSh.getLastRow();
      var fpVals = fpSh.getRange(2, 1, fpLr - 1, 17).getValues();
      var lastSeenByStaffSig = {};
      var dirtyFp = false;
      var openFeed = [];

      for (var f = 0; f < fpVals.length; f++) {
        var fr = fpVals[f];
        var sev = String(fr[2] || 'HIGH').trim().toUpperCase();
        var sig = String(fr[4] || '').trim().toUpperCase();
        var em = String(fr[6] || '').trim().toLowerCase();
        var st = String(fr[15] || 'OPEN').trim().toUpperCase();
        var isCrit = (sev === 'CRITICAL' || sig === 'DUAL_LIVE_SESSION' || sig === 'IMPOSSIBLE_TRAVEL' || sig === 'BULK_COPY_PRINT_SCRAPE' || sig === 'BULK_COPY_PRINT' || sig === 'PHONE_HARVESTING_SPIKE');

        var tsMs = 0;
        if (fr[1] && typeof fr[1].getTime === 'function') {
          tsMs = fr[1].getTime();
        } else if (fr[1]) {
          var parsedD = new Date(String(fr[1]).replace(' IST', ''));
          if (!isNaN(parsedD.getTime())) tsMs = parsedD.getTime();
        }

        if (st === 'OPEN' && em && sig && !isCrit) {
          var gk = em + '|' + sig;
          var prevMs = lastSeenByStaffSig[gk] || 0;
          if (prevMs > 0 && (!tsMs || Math.abs(tsMs - prevMs) <= 14400000)) {
            fpVals[f][15] = 'AUTO_MERGED_4H_COOLDOWN';
            fpVals[f][16] = 'Auto-consolidated repeat 20-min alert under 4-hour cooldown';
            stats.foulPlaySpamMerged++;
            dirtyFp = true;
            continue;
          }
          lastSeenByStaffSig[gk] = tsMs || Date.now();
        }

        if (String(fpVals[f][15] || 'OPEN').trim().toUpperCase() === 'OPEN') {
          stats.foulPlayOpenKept++;
          openFeed.unshift({
            alertId: String(fr[0] || ''),
            ts: String(fr[1] || ''),
            severity: sev,
            score: Number(fr[3] || 80),
            signalCode: sig,
            signalTitle: String(fr[5] || ''),
            email: em,
            staffName: String(fr[7] || em),
            role: String(fr[8] || ''),
            branch: String(fr[9] || ''),
            ip: String(fr[10] || ''),
            geoIsp: String(fr[11] || ''),
            deviceSummary: String(fr[12] || ''),
            summary: String(fr[13] || ''),
            evidence: String(fr[14] || ''),
            status: 'OPEN'
          });
        }
      }

      if (dirtyFp) {
        fpSh.getRange(2, 1, fpVals.length, 17).setValues(fpVals);
      }
      try {
        CacheService.getScriptCache().put('SMYK_FP250_OPEN_FEED', JSON.stringify(openFeed.slice(0, 30)), 21600);
      } catch (_eOf) {}
    }
  } catch (eHub) {
    stats.hubCleanupNote = String(eHub && eHub.message || eHub);
  }

  // 3. Drain _Peak_Deferred_Queue_V240 overflow sheet + ScriptProperties slots
  try {
    if (typeof g.drainPeakDeferredQueueV240_ === 'function') {
      var dr = g.drainPeakDeferredQueueV240_({ forceNow: true, maxJobs: 100, maxRunMs: 45000 });
      stats.deferredQueueDrained = Number(dr && dr.processed) || 0;
    }
  } catch (eDr) {
    stats.drainNote = String(eDr && eDr.message || eDr);
  }

  return stats;
}

function RUN_ONCE_ACTIVATE_SMART_FORMS_AND_CLEAN_UI_V253() {
  var t0 = Date.now();
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  if (typeof globalThis !== 'undefined' && typeof globalThis.smyk253_clearAllShellCaches_ === 'function') { globalThis.smyk253_clearAllShellCaches_(); } else { smyk253_clearAllShellCaches_(); }

  var hygiene = smyk253_runOneTimeHubHygieneCleanup_();

  var coldStart = Date.now();
  var coldOut = g.doGet({ parameter: {} });
  var coldHtml = (coldOut && typeof coldOut.getContent === 'function') ? coldOut.getContent() : '';
  var coldMs = Date.now() - coldStart;

  var warmStart = Date.now();
  var warmOut = g.doGet({ parameter: {} });
  var warmHtml = (warmOut && typeof warmOut.getContent === 'function') ? warmOut.getContent() : '';
  var warmMs = Date.now() - warmStart;

  try {
    if (typeof g.smyk245_ensureSingleKeepWarmTrigger_ === 'function') {
      g.smyk245_ensureSingleKeepWarmTrigger_();
    }
  } catch (_eTrig) {}

  var utf8Bytes = Utilities.newBlob(warmHtml, 'text/html', 'portal.html').getBytes().length;
  var rep = {
    ok: Boolean(
      warmHtml.indexOf('<!DOCTYPE html') === 0 &&
      warmHtml.indexOf('smykHyperGzPayload253') === -1 &&
      warmHtml.indexOf('smykSmartFormsAndStatusV253Js') !== -1 &&
      utf8Bytes < 5050000
    ),
    version: SMYK_V253_CFG.VERSION,
    nativeHtmlBytes: utf8Bytes,
    nativeHtmlMiB: Math.round((utf8Bytes / (1024 * 1024)) * 1000) / 1000,
    brokenDocumentWriteRemoved: warmHtml.indexOf('smykHyperGzPayload253') === -1,
    hasZZ9SmartForms: warmHtml.indexOf('smykSmartFormsAndStatusV253Js') !== -1,
    hasZZZ1AddedByTeam: warmHtml.indexOf('smykAddedByAndAlignV255Js') !== -1,
    dualCourseFeeEntries: Object.keys(SMYK_V253_DUAL_COURSE_FEES_).length,
    metroBranchCount: SMYK_V253_METRO_BRANCHES_.length,
    hygieneCleanup: hygiene,
    coldBuildMs: coldMs,
    warmRamHitMs: warmMs,
    totalElapsedMs: Date.now() - t0
  };
  Logger.log('=== SAMYAK v25.6.2 CLUBBED SMART FORMS + SAFE NATIVE SPEED + HYGIENE READY ===\n' + JSON.stringify(rep, null, 2));
  return rep;
}

function ENABLE_MUMBAI_CDN_FAST_SHELL_1SEC(optCustomCdnBaseUrl) {
  var props = PropertiesService.getScriptProperties();
  if (optCustomCdnBaseUrl && String(optCustomCdnBaseUrl).indexOf('https://') === 0) {
    props.setProperty('SMYK_MUMBAI_CDN_BASE_V256', String(optCustomCdnBaseUrl).replace(/\/+$/, ''));
  }
  props.setProperty('SMYK_STAGE1_CDN_MODE', 'MUMBAI_CDN_ACCEL');
  if (typeof globalThis !== 'undefined' && typeof globalThis.smyk253_clearAllShellCaches_ === 'function') { globalThis.smyk253_clearAllShellCaches_(); } else { smyk253_clearAllShellCaches_(); }
  try {
    var g = (typeof globalThis !== 'undefined') ? globalThis : this;
    if (typeof g.smyk245_clearFinalShellCache_ === 'function') g.smyk245_clearFinalShellCache_();
    if (typeof g.smyk255_purgeAllRelevantCaches_ === 'function') g.smyk255_purgeAllRelevantCaches_();
  } catch (_eP) {}
  return { ok: true, mode: 'MUMBAI_CDN_ACCEL', cdnBase: props.getProperty('SMYK_MUMBAI_CDN_BASE_V256') || SMYK_V253_CFG.CDN_DEFAULT_BASE };
}

function REVERT_TO_CLASSIC_INLINE_1SEC() {
  var props = PropertiesService.getScriptProperties();
  props.setProperty('SMYK_STAGE1_CDN_MODE', 'INLINE_SAFE');
  if (typeof globalThis !== 'undefined' && typeof globalThis.smyk253_clearAllShellCaches_ === 'function') { globalThis.smyk253_clearAllShellCaches_(); } else { smyk253_clearAllShellCaches_(); }
  try {
    var g = (typeof globalThis !== 'undefined') ? globalThis : this;
    if (typeof g.smyk245_clearFinalShellCache_ === 'function') g.smyk245_clearFinalShellCache_();
    if (typeof g.smyk255_purgeAllRelevantCaches_ === 'function') g.smyk255_purgeAllRelevantCaches_();
  } catch (_eP) {}
  return { ok: true, mode: 'INLINE_SAFE' };
}

function RUN_ONCE_MAKE_TOMORROW_FANTASTIC_V256() {
  return RUN_ONCE_ACTIVATE_SMART_FORMS_AND_CLEAN_UI_V253();
}

function RUN_ONCE_APPLY_DAY1_HYGIENE_V252() {
  return RUN_ONCE_ACTIVATE_SMART_FORMS_AND_CLEAN_UI_V253();
}