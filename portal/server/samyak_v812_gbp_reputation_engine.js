'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v8.1.2 — GBP REPUTATION, 57 REAL REVIEWS, 1-5★ FILTER,
 * AI REPLY STUDIO, 28D CALL CLICKS, 54 KEYWORDS, LEADERBOARD & 166 GMB AUDIT
 * 100% Additive Atop Unified Master v8.1.1 | Strict Role & Branch Isolation
 * ============================================================================
 */
const express = require('express');

const GBP_PROFILES_V812 = [
      {
        key: "RSCIT_VN",
        title: "RS-CIT Center",
        mappedBranch: "RJ - Jaipur - Vaishali Nagar",
        address: "Opp. Vaibhav Inox, Gautam Marg, Amrapali Circle, Vaishali Nagar, Jaipur 302021",
        primaryPhone: "097722 71081",
        additionalPhone: "",
        has777Primary: false,
        websiteUri: "https://www.samyakinfotech.com/training/job-oriented/rkcl-rscit-rs-cit/",
        websiteState: "HTTPS_COURSE_PAGE",
        rating: 4.4,
        reviewCount: 7,
        starsMix: {5: 6, 4: 0, 3: 0, 2: 0, 1: 1},
        callClicks: 2,
        directions: 41,
        mobileSearch: 1166,
        desktopSearch: 138,
        mobileMaps: 143,
        desktopMaps: 28,
        websiteClicks: 0,
        keywordsCount: 36,
        keywordImpressions: 410,
        mapsUri: "https://maps.google.com/maps?cid=17613774352440998961",
        writeReviewUri: "https://search.google.com/local/writereview?placeid=ChIJi3PvCGKzbTkRMbwhp3OycPQ",
        perfUri: "https://business.google.com/locations",
        duplicateAlert: "1 of 4 micro-listings at Opp. Vaibhav Inox, Vaishali Nagar"
      },
      {
        key: "HACKING_VN",
        title: "Ethical Hacking, CCNA Training in Jaipur",
        mappedBranch: "RJ - Jaipur - Vaishali Nagar",
        address: "SAMYAK, Opp. Saurav Towers, Gautam Marg, Opp. Vaibhav Inox, Vaishali Nagar, Jaipur 302021",
        primaryPhone: "097722 71081",
        additionalPhone: "",
        has777Primary: false,
        websiteUri: "http://www.samyakinfotech.com/",
        websiteState: "LEGACY_HTTP_ROOT",
        rating: 4.3,
        reviewCount: 8,
        starsMix: {5: 5, 4: 2, 3: 0, 2: 0, 1: 1},
        callClicks: 7,
        directions: 51,
        mobileSearch: 217,
        desktopSearch: 50,
        mobileMaps: 52,
        desktopMaps: 19,
        websiteClicks: 0,
        keywordsCount: 12,
        keywordImpressions: 0,
        mapsUri: "https://maps.google.com/maps?cid=960373920868773403",
        writeReviewUri: "https://search.google.com/local/writereview?placeid=ChIJyeQnCWKzbTkRG67uJP7uUw0",
        perfUri: "https://business.google.com/locations",
        duplicateAlert: "1 of 4 micro-listings at Opp. Vaibhav Inox; 1★ bakery floor confusion"
      },
      {
        key: "INTERN_VN",
        title: "Summer Internship Training Jaipur",
        mappedBranch: "RJ - Jaipur - Vaishali Nagar",
        address: "5A-5B, 2nd Floor, Gautam Marg, Opp. Vaibhav Inox, Vaishali Nagar, Jaipur 302021",
        primaryPhone: "097722 71081",
        additionalPhone: "",
        has777Primary: false,
        websiteUri: "https://www.samyakinfotech.com/",
        websiteState: "HTTPS_ROOT",
        rating: 4.8,
        reviewCount: 6,
        starsMix: {5: 5, 4: 1, 3: 0, 2: 0, 1: 0},
        callClicks: 0,
        directions: 19,
        mobileSearch: 117,
        desktopSearch: 45,
        mobileMaps: 65,
        desktopMaps: 16,
        websiteClicks: 0,
        keywordsCount: 4,
        keywordImpressions: 0,
        mapsUri: "https://maps.google.com/maps?cid=18404359269042273757",
        writeReviewUri: "https://search.google.com/local/writereview?placeid=ChIJrwwH7p20bTkR3b3upT5raf8",
        perfUri: "https://business.google.com/locations",
        duplicateAlert: "Strongest 4.8★ profile at Vaishali Nagar (0 negative reviews)"
      },
      {
        key: "SPOKEN_GP",
        title: "Learn Spoken English",
        mappedBranch: "RJ - Jaipur - Gopalpura",
        address: "30, 1st Floor, Gopalpura Mode, Tonk Road, Near Cake World, Jaipur 302018",
        primaryPhone: "097722 71081",
        additionalPhone: "074138 51777",
        has777Primary: false,
        websiteUri: "http://www.samyakinfotech.com/",
        websiteState: "LEGACY_HTTP_ROOT",
        rating: 4.1,
        reviewCount: 7,
        starsMix: {5: 5, 4: 0, 3: 1, 2: 0, 1: 1},
        callClicks: 6,
        directions: 23,
        mobileSearch: 66,
        desktopSearch: 25,
        mobileMaps: 63,
        desktopMaps: 20,
        websiteClicks: 0,
        keywordsCount: 1,
        keywordImpressions: 0,
        mapsUri: "https://maps.google.com/maps?cid=2439991482089613516",
        writeReviewUri: "https://search.google.com/local/writereview?placeid=ChIJSblmEI7JbTkRzCjuSFOX3CE",
        perfUri: "https://business.google.com/locations",
        duplicateAlert: "2 wrong positive replies pasted on 1★ & 3★ reviews!"
      },
      {
        key: "NIOS_HQ",
        title: "Samyak - NIOS 10th & 12th Open School Jaipur",
        mappedBranch: "RJ - Jaipur - Corporate Office (Sodala)",
        address: "C-23, 24, 1st Floor, Sundaram Mansion, Swej Farm / Vivek Vihar, Jaipur 302019",
        primaryPhone: "097722 71081",
        additionalPhone: "",
        has777Primary: false,
        websiteUri: "",
        websiteState: "MISSING_URL",
        rating: 5.0,
        reviewCount: 3,
        starsMix: {5: 3, 4: 0, 3: 0, 2: 0, 1: 0},
        callClicks: 0,
        directions: 26,
        mobileSearch: 8,
        desktopSearch: 12,
        mobileMaps: 13,
        desktopMaps: 11,
        websiteClicks: 0,
        keywordsCount: 0,
        keywordImpressions: 0,
        mapsUri: "https://maps.google.com/maps?cid=14974908853377358849",
        writeReviewUri: "https://search.google.com/local/writereview?placeid=ChIJ3zM1aAS1bTkRAdxo_UKQ0c8",
        perfUri: "https://business.google.com/locations",
        duplicateAlert: "5.0★ rating but Website URL is completely blank!"
      },
      {
        key: "DIGI_HQ",
        title: "Digital Samyak",
        mappedBranch: "RJ - Jaipur - Corporate Office (Sodala)",
        address: "C-23 & 24, 1st Floor, Sundaram Mansion, Vivek Vihar, Jaipur 302019",
        primaryPhone: "074138 38777",
        additionalPhone: "097722 71081",
        has777Primary: true,
        websiteUri: "http://www.samyakinfotech.com/",
        websiteState: "LEGACY_HTTP_ROOT",
        rating: 4.2,
        reviewCount: 18,
        starsMix: {5: 13, 4: 2, 3: 0, 2: 0, 1: 3},
        callClicks: 0,
        directions: 14,
        mobileSearch: 15,
        desktopSearch: 18,
        mobileMaps: 11,
        desktopMaps: 8,
        websiteClicks: 0,
        keywordsCount: 0,
        keywordImpressions: 0,
        mapsUri: "https://maps.google.com/maps?cid=16041646652560709732",
        writeReviewUri: "https://search.google.com/local/writereview?placeid=ChIJnem8C_61bTkRZBg3YqNgn94",
        perfUri: "https://business.google.com/locations",
        duplicateAlert: "3 coordinated Oct 2021 1★ B2B/HR attacks with student boilerplate reply"
      },
      {
        key: "DM_PN",
        title: "Digital Marketing Training in Pratap Nagar",
        mappedBranch: "RJ - Jaipur - Pratap Nagar",
        address: "Kumbha Marg Sector 8, Main Road, Sanganer, Pratap Nagar, Jaipur 302029",
        primaryPhone: "097722 71081",
        additionalPhone: "074138 51777",
        has777Primary: false,
        websiteUri: "https://samyakinfotech.com/",
        websiteState: "HTTPS_ROOT",
        rating: 4.2,
        reviewCount: 5,
        starsMix: {5: 3, 4: 0, 3: 2, 2: 0, 1: 0},
        callClicks: 0,
        directions: 21,
        mobileSearch: 5,
        desktopSearch: 14,
        mobileMaps: 7,
        desktopMaps: 11,
        websiteClicks: 0,
        keywordsCount: 1,
        keywordImpressions: 0,
        mapsUri: "https://maps.google.com/maps?cid=16009674505740901356",
        writeReviewUri: "https://search.google.com/local/writereview?placeid=ChIJSblmEI7JbTkR7FtQ3CPKLd4",
        perfUri: "https://business.google.com/locations",
        duplicateAlert: "2 wrong positive thank-you replies pasted on 3★ reviews!"
      },
      {
        key: "STAAD_VN",
        title: "Staad Pro Training",
        mappedBranch: "RJ - Jaipur - Vaishali Nagar",
        address: "5A-5B, 2nd Floor, Opp. Vaibhav Inox, Saurav Towers, Vaishali Nagar, Jaipur 302021",
        primaryPhone: "097722 71081",
        additionalPhone: "",
        has777Primary: false,
        websiteUri: "https://www.samyakinfotech.com/",
        websiteState: "HTTPS_ROOT",
        rating: 1.3,
        reviewCount: 3,
        starsMix: {5: 0, 4: 0, 3: 0, 2: 1, 1: 2},
        callClicks: 0,
        directions: 20,
        mobileSearch: 9,
        desktopSearch: 16,
        mobileMaps: 14,
        desktopMaps: 5,
        websiteClicks: 0,
        keywordsCount: 0,
        keywordImpressions: 0,
        mapsUri: "https://maps.google.com/maps?cid=2335290612001959183",
        writeReviewUri: "https://search.google.com/local/writereview?placeid=ChIJU3NTarq0bTkRD22uT3CeaCA",
        perfUri: "https://business.google.com/locations",
        duplicateAlert: "CRITICAL 1.3★ duplicate micro-listing at Vaishali Nagar — retire/merge!"
      }
    ];
const INITIAL_REVIEWS_V812 = [
      // --- P0 MIS-REPLIED (<4★ with "positive experience" thank-you pasted!) ---
      {id:"R01",pKey:"SPOKEN_GP",reviewer:"Mohit Yadav Rap Sahab",stars:1,date:"2017-06-01",comment:"",currentReply:"thank you for choosing Samyak Computer Classes and for sharing your positive experience with others. It means the world to us!",status:"MISREPLIED_FIX_NOW",replyUrl:"https://business.google.com/n/15732900907264575185/reviews/ChdDSUhNMG9nS0VJQ0FnSURBNUxmSHR3RRAB",aiDraft:"Hello Mohit, we noticed your 1-star rating on our Gopalpura Spoken English center and take every student's experience seriously. Because there wasn't a note attached, we would appreciate the chance to understand what fell short and resolve it right away. Please connect with our Academic Support Desk at 9.105.106.105 or contact@samyakinfotech.com with your batch details."},
      {id:"R02",pKey:"SPOKEN_GP",reviewer:"Puneet Kashyap",stars:3,date:"2016-12-15",comment:"",currentReply:"thank you for choosing Samyak Computer Classes and for sharing your positive experience with others. It means the world to us!",status:"MISREPLIED_FIX_NOW",replyUrl:"https://business.google.com/n/15732900907264575185/reviews/ChdDSUhNMG9nS0VJQ0FnSURBM3VlSjVRRRAB",aiDraft:"Hello Puneet, thank you for rating our Gopalpura Spoken English center. We strive for a 5-star learning experience in every speaking & GD session, so we would love to know how we could have served you even better. Feel free to reach our Academic Desk anytime at 9.105.106.105 or contact@samyakinfotech.com."},
      {id:"R03",pKey:"DM_PN",reviewer:"Manish Mishra",stars:3,date:"2020-09-28",comment:"Nearest and prime location. Snacks , parking availability . Good for basic computer training many courses available and Veriety of training skills regarding computer and software . Before admission u should research more and get satisfied than took admission.",currentReply:"thank you for choosing Samyak Computer Classes and for sharing your positive experience with others. It means the world to us!",status:"MISREPLIED_FIX_NOW",replyUrl:"https://business.google.com/n/7126657666658482015/reviews/ChdDSUhNMG9nS0VJQ0FnSURDbnBtWWt3RRAB",aiDraft:"Hello Manish, thank you for highlighting our Pratap Nagar Sector-8 prime location, parking convenience, and wide range of software courses. We completely agree with your advice—every learner should sit for a 1-on-1 Expert Career Counselling & Technical Team Consultation to review the exact 4-page syllabus and career track before enrolling. Reach us anytime at 9.105.106.105 if we can assist your next skill upgrade!"},
      {id:"R04",pKey:"DM_PN",reviewer:"Ayush Jain",stars:3,date:"2019-10-17",comment:"",currentReply:"thank you for choosing Samyak Computer Classes and for sharing your positive experience with others. It means the world to us!",status:"MISREPLIED_FIX_NOW",replyUrl:"https://business.google.com/n/7126657666658482015/reviews/ChZDSUhNMG9nS0VJQ0FnSUMwXzVPb1NREAE",aiDraft:"Hello Ayush, thank you for your feedback on our Pratap Nagar center. Our goal is always a 5-star practical lab experience—if there is any module, timing, or mentor support we can improve for you, please reach our Student Support Desk at 9.105.106.105 or contact@samyakinfotech.com."},

      // --- 7 GENERIC BOILERPLATE 1★/2★ REVIEWS NEEDING SPECIFIC CONTEXTUAL REPLIES ---
      {id:"R05",pKey:"HACKING_VN",reviewer:"sawai singh",stars:1,date:"2020-12-26",comment:"It's bakery not hacking Institution",currentReply:"Dear Student, Your concerns are important to us, and we’re here to assist you. For any complaints, queries, or support, please reach out to us at: 📞 74138 73777 📧 contact@samyakinfotech.com",status:"GENERIC_NEEDS_UPGRADE",replyUrl:"https://business.google.com/n/4985165890661080704/reviews/ChZDSUhNMG9nS0VJQ0FnSURTenEtZkhREAE",aiDraft:"Hello Sawai, thank you for pointing out the ground-floor landmark! Our Samyak Cyber Security & CCNA Training Campus is located on the 2nd Floor (5A-5B, Saurav Towers, directly opposite Vaibhav Inox on Gautam Marg, Vaishali Nagar) right above the ground-floor retail shops. Please call 9.105.106.105 when you arrive and our front-desk team will guide you upstairs immediately."},
      {id:"R06",pKey:"STAAD_VN",reviewer:"Kailash Chand",stars:1,date:"2019-03-31",comment:"Very bad don't chose it",currentReply:"Dear Student, Your concerns are important to us, and we’re here to assist you. For any complaints, queries, or support, please reach out to us at: 📞 74138 73777 📧 contact@samyakinfotech.com",status:"GENERIC_NEEDS_UPGRADE",replyUrl:"https://business.google.com/n/2961349739573897470/reviews/ChZDSUhNMG9nS0VJQ0FnSUNZeUpLRkVBEAE",aiDraft:"Hello Kailash, we are sorry to see you had a disappointing experience. We could not locate an enrolment record matching your profile name for our Civil CAD / STAAD.Pro batches, and we take training quality very seriously. Please share your Enrolment ID or registered mobile number at contact@samyakinfotech.com or 9.105.106.105 so our Academic Head can investigate and resolve your concern."},
      {id:"R07",pKey:"STAAD_VN",reviewer:"Namdev Patil",stars:1,date:"2022-07-25",comment:"",currentReply:"Dear Student, Your concerns are important to us, and we’re here to assist you. For any complaints, queries, or support, please reach out to us at: 📞 74138 73777 📧 contact@samyakinfotech.com",status:"GENERIC_NEEDS_UPGRADE",replyUrl:"https://business.google.com/n/2961349739573897470/reviews/ChdDSUhNMG9nS0VJQ0FnSUN1eXNEZHV3RRAB",aiDraft:"Hello Namdev, we noticed your 1-star rating without a written comment. Every Civil CAD & STAAD.Pro learner at Samyak receives structured practical lab mentoring, so if you faced any scheduling or batch issue, please contact our Academic Quality Desk at 9.105.106.105 or contact@samyakinfotech.com for priority assistance."},
      {id:"R08",pKey:"STAAD_VN",reviewer:"Mehul sharma",stars:2,date:"2020-09-10",comment:"",currentReply:"Dear Student, Your concerns are important to us, and we’re here to assist you. For any complaints, queries, or support, please reach out to us at: 📞 74138 73777 📧 contact@samyakinfotech.com",status:"GENERIC_NEEDS_UPGRADE",replyUrl:"https://business.google.com/n/2961349739573897470/reviews/ChZDSUhNMG9nS0VJQ0FnSURDd0tyb05BEAE",aiDraft:"Hello Mehul, thank you for your rating. We aim for complete clarity and hands-on mastery in every engineering design batch—please let our Vaishali Nagar Academic Desk know at 9.105.106.105 or contact@samyakinfotech.com what fell short so we can make it right."},
      {id:"R09",pKey:"DIGI_HQ",reviewer:"Raghav Verma",stars:1,date:"2021-10-27",comment:"They don't know how to run a company. Digital marketing ka D bhi nhi aata hai in logo ko. Barbaad kr denge tumhare business ko or pese Or le lenge.",currentReply:"Dear Student, Your concerns are important to us, and we’re here to assist you. For any complaints, queries, or support, please reach out to us at: 📞 74138 73777 📧 contact@samyakinfotech.com",status:"GENERIC_NEEDS_UPGRADE",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChdDSUhNMG9nS0VJQ0FnSUNHcHFDRi13RRAB",aiDraft:"Hello Raghav, Digital Samyak is our B2B digital agency division (not a student batch listing), and after checking our client invoicing records from October 2021 we found no active or past campaign registered under your name. If you ever engaged with our agency under a different business entity, please email your invoice/project reference to contact@samyakinfotech.com so Management can review it transparently."},
      {id:"R10",pKey:"DIGI_HQ",reviewer:"Jhanvi Kapoor",stars:1,date:"2021-10-27",comment:"This company is so fraud. Very unprofessional and cheap. They work beyond ethics. They exploit their employees and lie to their clients about projects. I highly suggest you don't go with this company whether as a employees or client.",currentReply:"Dear Student, Your concerns are important to us, and we’re here to assist you. For any complaints, queries, or support, please reach out to us at: 📞 74138 73777 📧 contact@samyakinfotech.com",status:"GENERIC_NEEDS_UPGRADE",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChZDSUhNMG9nS0VJQ0FnSUNHeHRfTlhREAE",aiDraft:"Hello Jhanvi, this listing represents our B2B Digital Agency desk (note: our earlier automated student-support reply was posted in error). We checked both our HR roster and client ledger from October 2021 and found no employee or client record under your name. We uphold strict written milestones and HR policies—if you have a genuine verifiable reference, please write directly to contact@samyakinfotech.com."},
      {id:"R11",pKey:"DIGI_HQ",reviewer:"Jayesh Kumawat",stars:1,date:"2021-09-27",comment:"Vey bad company. Behaviour of the seniors is not proper. They mentally harass their employees. If I had the option to give -5 stars I would have given very proudly. They do not have knowledge in digital marketing but they lie about it to their customers.",currentReply:"Dear Student, Your concerns are important to us, and we’re here to assist you. For any complaints, queries, or support, please reach out to us at: 📞 74138 73777 📧 contact@samyakinfotech.com",status:"GENERIC_NEEDS_UPGRADE",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChZDSUhNMG9nS0VJQ0FnSUQ2dXNUY09nEAE",aiDraft:"Hello Jayesh, we take workplace professionalism and client transparency very seriously at Digital Samyak. Our earlier student-helpline reply was auto-posted in error on this B2B agency profile, and we do not have an HR or client engagement record matching your name. If you have specific details from 2021 to share with Management, please email contact@samyakinfotech.com for a formal review."},
      {id:"R12",pKey:"RSCIT_VN",reviewer:"Priyanka Tanwar",stars:1,date:"2018-10-10",comment:"",currentReply:"Dear Student, Your concerns are important to us, and we’re here to assist you. For any complaints, queries, or support, please reach out to us at: 📞 74138 73777 📧 contact@samyakinfotech.com",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/13511275259237703491/reviews/ChZDSUhNMG9nS0VJQ0FnSUR3OU5qc0NREAE",aiDraft:"Hello Priyanka, we noticed your 1-star rating on our Vaishali Nagar RS-CIT center. If you ever needed assistance with your VMOU-RKCL exam slot, iLearn assessments, or certificate collection, our Academic Desk at 9.105.106.105 and contact@samyakinfotech.com is always ready to help."},

      // --- 45 POSITIVE 4★ & 5★ REAL REVIEWS ---
      {id:"R13",pKey:"INTERN_VN",reviewer:"Rizwan Khan",stars:5,date:"2025-07-04",comment:"Learning cyber security under Darshan Sir has been one of the best decisions of my career. His teaching method is crystal clear, practical, and deeply rooted in real-world applications. From Linux to tools, from OSINT to bug bounty — he explains everything in a step-by-step manner.",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/17824626672593131774/reviews/Ci9DQUlRQUNvZENodHljRjlvT2xCbk5VdDBSWFJPUldGZlRtWTRNVWROVmtwQ1RrRRAB",aiDraft:"Thank you, Rizwan! We have shared your wonderful appreciation with Darshan Sir and our Vaishali Nagar Cyber Security lab team. Mastering Linux, OSINT, and practical bug-bounty workflows hands-on builds a rock-solid foundation—wishing you tremendous success in your infosec career!"},
      {id:"R14",pKey:"DM_PN",reviewer:"Vikas Choudhary",stars:5,date:"2026-06-21",comment:"",currentReply:"We are so happy to receive your feedback! 🎈 Knowing that our students are satisfied is the best reward. We look forward to seeing you achieve great milestones in your career. Best of luck! 🏆",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/7126657666658482015/reviews/Ci9DQUlRQUNvZENodHljRjlvT2pkdVdFZ3hTMHd5UzI5T1NIZHFUblUwYkhkTE9FRRAB",aiDraft:"Thank you, Vikas, for the 5-star rating at our Pratap Nagar Digital Marketing & IT campus! Wishing you continued growth and career success ahead."},
      {id:"R15",pKey:"HACKING_VN",reviewer:"Payal Gehlot",stars:5,date:"2024-04-02",comment:"",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/4985165890661080704/reviews/ChdDSUhNMG9nS0VJQ0FnSUNELTdiRHJ3RRAB",aiDraft:"Thank you, Payal, for your 5-star support for our Vaishali Nagar Cyber Security & Networking center! Wishing you great career milestones ahead."},
      {id:"R16",pKey:"INTERN_VN",reviewer:"Ishan Vashisth",stars:5,date:"2022-08-20",comment:"Faculty is good and friendly",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/17824626672593131774/reviews/ChZDSUhNMG9nS0VJQ0FnSUR1bHJ2Q1RBEAE",aiDraft:"Thank you, Ishan! Our Vaishali Nagar mentors love keeping practical lab sessions approachable and career-focused. Wishing you great success ahead!"},
      {id:"R17",pKey:"DIGI_HQ",reviewer:"Deepika Choudhary",stars:5,date:"2022-08-19",comment:"Best coaching",currentReply:"Thank you so much for taking the time to leave an excellent rating. We really appreciate it. Please let us know what we can do for you in the future",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChdDSUhNMG9nS0VJQ0FnSUR1aG8tMHZ3RRAB",aiDraft:"Thank you, Deepika, for your 5-star review! We are delighted you had an excellent learning experience with the Samyak team."},
      {id:"R18",pKey:"SPOKEN_GP",reviewer:"Vishnu Hansawat",stars:5,date:"2022-07-12",comment:"",currentReply:"thank you for choosing Samyak Computer Classes and for sharing your positive experience with others. It means the world to us!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/15732900907264575185/reviews/ChZDSUhNMG9nS0VJQ0FnSURPM2FhY1R3EAE",aiDraft:"Thank you, Vishnu, for your 5-star rating at our Gopalpura Spoken English campus! Wishing you confident communication and career growth."},
      {id:"R19",pKey:"RSCIT_VN",reviewer:"Adarsh Singh",stars:5,date:"2022-06-10",comment:"",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/13511275259237703491/reviews/ChZDSUhNMG9nS0VJQ0FnSUNPanJQU0JREAE",aiDraft:"Thank you, Adarsh, for your 5-star rating at our Vaishali Nagar RS-CIT & IT Training campus!"},
      {id:"R20",pKey:"NIOS_HQ",reviewer:"Ramesh Bhadhka",stars:5,date:"2022-06-06",comment:"",currentReply:"thank you for choosing Samyak Computer Classes and for sharing your positive experience with others. It means the world to us!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/5523060035781133704/reviews/ChdDSUhNMG9nS0VJQ0FnSUNPOG9mbHlRRRAB",aiDraft:"Thank you, Ramesh, for your 5-star rating for Samyak's NIOS & Open School guidance desk!"},
      {id:"R21",pKey:"RSCIT_VN",reviewer:"manoj kumar",stars:5,date:"2022-05-09",comment:"",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/13511275259237703491/reviews/ChZDSUhNMG9nS0VJQ0FnSUQyM09TYllREAE",aiDraft:"Thank you, Manoj, for rating our Vaishali Nagar RS-CIT center 5 stars!"},
      {id:"R22",pKey:"DIGI_HQ",reviewer:"Kailash Yadav",stars:5,date:"2021-11-25",comment:"",currentReply:"We are so grateful for your review. Thanks for sharing your valuable feedback with the community, We hope to serve you with our services again in future.",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChZDSUhNMG9nS0VJQ0FnSURHMnEyNkZREAE",aiDraft:"Thank you, Kailash, for your 5-star rating for Digital Samyak!"},
      {id:"R23",pKey:"DIGI_HQ",reviewer:"Asha Saini",stars:5,date:"2021-10-07",comment:"Thank you samyak team for take my local business on national level",currentReply:"Thank you for choosing Samyak Computer Classes and sharing your positive experience with others! 🌟 It means the world to us! 🌎 We would love to have you again. 💻",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChZDSUhNMG9nS0VJQ0FnSUQ2clpDa1B3EAE",aiDraft:"Thank you, Asha! Helping Jaipur businesses scale nationwide through targeted SEO and performance marketing is what Digital Samyak is built for."},
      {id:"R24",pKey:"DIGI_HQ",reviewer:"Sanjay Saini",stars:5,date:"2021-09-28",comment:"If you want to enhance your business or make it more visible go and contact to samyak digital as they are providing the best services I'm very satisfied with their services",currentReply:"Thanks for your valuable input",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChZDSUhNMG9nS0VJQ0FnSUQ2eHZIM1h3EAE",aiDraft:"Thank you, Sanjay, for recommending Digital Samyak! We're thrilled our search visibility campaigns delivered strong results for your business."},
      {id:"R25",pKey:"DIGI_HQ",reviewer:"Sachin Saini",stars:5,date:"2021-09-28",comment:"Thank you for providing the best seo services",currentReply:"thank you for choosing Samyak Computer Classes and for sharing your positive experience with others. It means the world to us!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChdDSUhNMG9nS0VJQ0FnSUQ2eG9xVF93RRAB",aiDraft:"Thank you, Sachin! Glad our Digital Samyak SEO specialists helped grow your organic rankings."},
      {id:"R26",pKey:"DIGI_HQ",reviewer:"Deepali Jain",stars:5,date:"2021-09-27",comment:"Very good services Provided by samyak it solution. Their services really helped my artificial jewelry business to grow",currentReply:"Thanks Ms Deepali Jain",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChdDSUhNMG9nS0VJQ0FnSUQ2aHJhVjh3RRAB",aiDraft:"Thank you, Deepali! Seeing your artificial jewellery brand grow online is the best validation for our digital marketing team."},
      {id:"R27",pKey:"DIGI_HQ",reviewer:"Chhavi Wadhawa",stars:5,date:"2021-09-27",comment:"Excellent service on reasonable prices.",currentReply:"thank you for choosing Samyak Computer Classes and for sharing your positive experience with others. It means the world to us!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChdDSUhNMG9nS0VJQ0FnSUQ2dXBTYmlBRRAB",aiDraft:"Thank you, Chhavi! Delivering high-ROI digital growth at transparent pricing is always our priority."},
      {id:"R28",pKey:"DIGI_HQ",reviewer:"bharti sharma",stars:4,date:"2021-09-27",comment:"Very good service",currentReply:"We are so grateful for your review. Thanks for sharing your valuable feedback with the community, We hope to serve you with our services again in future.",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChdDSUhNMG9nS0VJQ0FnSUQ2MnZuM3ZnRRAB",aiDraft:"Thank you, Bharti, for appreciating our digital services! Let us know how we can make your next campaign a full 5-star experience."},
      {id:"R29",pKey:"DIGI_HQ",reviewer:"Amit Sharma",stars:5,date:"2021-09-27",comment:"I have my clothing store. And after getting services from Samyak, I found a good growth in my business.",currentReply:"Thank you for choosing Samyak Computer Classes and sharing your positive experience with others! 🌟 It means the world to us! 🌎 We would love to have you again. 💻",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChdDSUhNMG9nS0VJQ0FnSUQ2MnRHMGtBRRAB",aiDraft:"Thank you, Amit! We are delighted our retail & e-commerce campaigns drove measurable growth for your clothing store."},
      {id:"R30",pKey:"DIGI_HQ",reviewer:"Aadil Khan",stars:4,date:"2021-09-24",comment:"I have my bakery in jaipur and previously i was promotion it on social media but i wasn't getting enough orders so i wasn't satisfied , one of my friends suggested me that about digital samayk is best digital marketing agency in jaipur you should try their survice , now I'm getting good orders from all plateforms like Google, YouTube, social media, etc thnx digital samayk for increasing my business 10% to 60%",currentReply:"We are so grateful for your review. Thanks for sharing your valuable feedback with the community, We hope to serve you with our services again in future.",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChdDSUhNMG9nS0VJQ0FnSUQ2NHZxOW9nRRAB",aiDraft:"Thank you, Aadil! Watching your Jaipur bakery scale orders from 10% to 60% across Google, YouTube, and social media makes our entire Digital Samyak team proud."},
      {id:"R31",pKey:"DIGI_HQ",reviewer:"Rinku Kumari",stars:5,date:"2021-09-24",comment:"Digital samyak is award-winning best SEO company in india, providing high-level digital marketing and search engine optimization services for my online clothes business.",currentReply:"We are so grateful for your review. Thanks for sharing your rating with us and the community.",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChZDSUhNMG9nS0VJQ0FnSUQ2b3VUc1FREAE",aiDraft:"Thank you, Rinku, for trusting Digital Samyak with SEO and digital growth for your online apparel store!"},
      {id:"R32",pKey:"DIGI_HQ",reviewer:"deepak saini",stars:5,date:"2021-09-23",comment:"Their customer service was very good, specially in social media marketing",currentReply:"Thank you for choosing Samyak Computer Classes and sharing your positive experience with others! 🌟 It means the world to us! 🌎 We would love to have you again. 💻",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChdDSUhNMG9nS0VJQ0FnSUQ2X09DYXZnRRAB",aiDraft:"Thank you, Deepak! Our social media marketing account managers always prioritize responsive support and measurable reach."},
      {id:"R33",pKey:"DIGI_HQ",reviewer:"Krishan Saini",stars:5,date:"2021-09-23",comment:"The team is very experienced and they do their work professionally.",currentReply:"Thank you for choosing Samyak Computer Classes and sharing your positive experience with others! 🌟 It means the world to us! 🌎 We would love to have you again. 💻",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChdDSUhNMG9nS0VJQ0FnSUQ2bk56OXZRRRAB",aiDraft:"Thank you, Krishan, for recognizing the professionalism and experience of the Digital Samyak team!"},
      {id:"R34",pKey:"RSCIT_VN",reviewer:"Advithiy Handa",stars:5,date:"2021-01-30",comment:"",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/13511275259237703491/reviews/ChZDSUhNMG9nS0VJQ0FnSUN5enZuZ0pnEAE",aiDraft:"Thank you, Advithiy, for your 5-star review of our Vaishali Nagar RS-CIT center!"},
      {id:"R35",pKey:"INTERN_VN",reviewer:"Yash Kumawat",stars:5,date:"2021-01-19",comment:"",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/17824626672593131774/reviews/ChZDSUhNMG9nS0VJQ0FnSUN5dU5QQVNREAE",aiDraft:"Thank you, Yash, for your 5-star rating on our Summer Internship & Software Training campus!"},
      {id:"R36",pKey:"HACKING_VN",reviewer:"Sohail Khan",stars:4,date:"2020-11-29",comment:"",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/4985165890661080704/reviews/ChdDSUhNMG9nS0VJQ0FnSURpZ3NyNG9RRRAB",aiDraft:"Thank you, Sohail, for your 4-star rating at our Vaishali Nagar Ethical Hacking & CCNA lab!"},
      {id:"R37",pKey:"NIOS_HQ",reviewer:"Deepshikha Saini",stars:5,date:"2020-11-11",comment:"",currentReply:"We are so grateful for your review. Thanks for sharing your valuable feedback with the community, We hope to serve you with our services again in future.",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/5523060035781133704/reviews/ChZDSUhNMG9nS0VJQ0FnSUNpemM3eEZBEAE",aiDraft:"Thank you, Deepshikha, for your 5-star support for Samyak's Open Schooling desk!"},
      {id:"R38",pKey:"NIOS_HQ",reviewer:"Sourabh Mathur",stars:5,date:"2020-11-10",comment:"This is the right place for those candidates who want to pass 10th or 12th class by an open school.",currentReply:"We are so grateful for your review. Thanks for sharing your rating with us and the community.",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/5523060035781133704/reviews/ChZDSUhNMG9nS0VJQ0FnSUNpMWJXNmFREAE",aiDraft:"Thank you, Sourabh! Guiding 10th & 12th Open School learners cleanly through admissions, study plans, and exams is always our focus."},
      {id:"R39",pKey:"RSCIT_VN",reviewer:"Neeraj Pareek",stars:5,date:"2020-02-01",comment:"",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/13511275259237703491/reviews/ChZDSUhNMG9nS0VJQ0FnSUNzdHZ5RWV3EAE",aiDraft:"Thank you, Neeraj, for rating our Vaishali Nagar RS-CIT center 5 stars!"},
      {id:"R40",pKey:"INTERN_VN",reviewer:"sunil kumar",stars:5,date:"2019-11-09",comment:"my name is sunil verma i am doing here tally and spoken english faculty is the very good",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/17824626672593131774/reviews/ChdDSUhNMG9nS0VJQ0FnSUQwMGViaHhBRRAB",aiDraft:"Thank you, Sunil! Combining TallyPrime accounting with Spoken English is one of our highest-placement combinations—glad our faculty made every class impactful!"},
      {id:"R41",pKey:"SPOKEN_GP",reviewer:"shivanshu kumar",stars:5,date:"2019-07-17",comment:"",currentReply:"thank you for choosing Samyak Computer Classes and for sharing your positive experience with others. It means the world to us!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/15732900907264575185/reviews/ChZDSUhNMG9nS0VJQ0FnSUNVaE9ieWFREAE",aiDraft:"Thank you, Shivanshu, for your 5-star review of our Gopalpura Spoken English center!"},
      {id:"R42",pKey:"HACKING_VN",reviewer:"Sudama Prajapat",stars:5,date:"2019-06-13",comment:"",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/4985165890661080704/reviews/ChZDSUhNMG9nS0VJQ0FnSUQ0dk5yT0d3EAE",aiDraft:"Thank you, Sudama, for your 5-star rating at our Vaishali Nagar Networking & Cyber Security lab!"},
      {id:"R43",pKey:"RSCIT_VN",reviewer:"Prince Bhatt",stars:5,date:"2019-04-05",comment:"",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/13511275259237703491/reviews/ChZDSUhNMG9nS0VJQ0FnSUNZakozSElBEAE",aiDraft:"Thank you, Prince, for your 5-star rating at our RS-CIT Vaishali Nagar campus!"},
      {id:"R44",pKey:"SPOKEN_GP",reviewer:"Prakash Khilery",stars:5,date:"2019-03-12",comment:"",currentReply:"thank you for choosing Samyak Computer Classes and for sharing your positive experience with others. It means the world to us!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/15732900907264575185/reviews/ChdDSUhNMG9nS0VJQ0FnSURvaEwtZ2l3RRAB",aiDraft:"Thank you, Prakash, for rating our Gopalpura Spoken English center 5 stars!"},
      {id:"R45",pKey:"HACKING_VN",reviewer:"Bablu Singh",stars:5,date:"2018-11-29",comment:"",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/4985165890661080704/reviews/ChZDSUhNMG9nS0VJQ0FnSUNJdGZUZmJnEAE",aiDraft:"Thank you, Bablu, for your 5-star rating at Samyak Vaishali Nagar!"},
      {id:"R46",pKey:"HACKING_VN",reviewer:"Mukesh Sonu",stars:5,date:"2018-11-17",comment:"",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/4985165890661080704/reviews/ChdDSUhNMG9nS0VJQ0FnSUNJbnZ2Z21nRRAB",aiDraft:"Thank you, Mukesh, for your 5-star review of our Ethical Hacking & CCNA center!"},
      {id:"R47",pKey:"DIGI_HQ",reviewer:"khushbu karnani",stars:5,date:"2018-10-30",comment:"Samyak classes is a best institute for learning softwares skills ...In Samyak classes ,study enviourment is very good.. Faculties are experienced...they teache like a family member..",currentReply:"Thank you for choosing Samyak Computer Classes and sharing your positive experience with others! 🌟 It means the world to us! 🌎 We would love to have you again. 💻",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChZDSUhNMG9nS0VJQ0FnSUNJcktpUGVBEAE",aiDraft:"Thank you, Khushbu! Creating a supportive, family-like practical learning environment is at the heart of Samyak Computer Classes."},
      {id:"R48",pKey:"DIGI_HQ",reviewer:"Sakshi Sharma",stars:5,date:"2018-10-30",comment:"It's really worth to connect with you for digital marketing .. plan was in my budget and i can see positive effects on my business... excellent work .. keep it up and thank you :)",currentReply:"Thank you for choosing Samyak Computer Classes and sharing your positive experience with others! 🌟 It means the world to us! 🌎 We would love to have you again. 💻",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/9646043869480217863/reviews/ChZDSUhNMG9nS0VJQ0FnSUNJclBDZU9REAE",aiDraft:"Thank you, Sakshi! Thrilled our budget-aligned digital marketing plan created clear business momentum for you."},
      {id:"R49",pKey:"HACKING_VN",reviewer:"मैंNTALツ KANU",stars:5,date:"2018-09-25",comment:"",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/4985165890661080704/reviews/ChdDSUhNMG9nS0VJQ0FnSURncGZhUjB3RRAB",aiDraft:"Thank you for your 5-star support at Samyak Vaishali Nagar!"},
      {id:"R50",pKey:"HACKING_VN",reviewer:"Re_Programming Movie",stars:4,date:"2018-06-17",comment:"",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/4985165890661080704/reviews/ChdDSUhNMG9nS0VJQ0FnSURBN2E2bnZBRRAB",aiDraft:"Thank you for rating our Vaishali Nagar Cyber Security & CCNA lab!"},
      {id:"R51",pKey:"INTERN_VN",reviewer:"Mukesh Kumar pareek",stars:4,date:"2018-06-08",comment:"",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/17824626672593131774/reviews/ChdDSUhNMG9nS0VJQ0FnSUNnN2ZQNXRRRRAB",aiDraft:"Thank you, Mukesh, for your 4-star review of our Summer Internship campus!"},
      {id:"R52",pKey:"RSCIT_VN",reviewer:"DIPAK PATIL",stars:5,date:"2018-01-17",comment:"I joined with Samyak , the classes of Spoken English..Faculty is too good..It was a great experience with Samyak.",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/13511275259237703491/reviews/ChdDSUhNMG9nS0VJQ0FnSUN3eVBPXzF3RRAB",aiDraft:"Thank you, Dipak! Delighted our Spoken English faculty made your sessions engaging and confidence-building."},
      {id:"R53",pKey:"DM_PN",reviewer:"Arya Gym & fitness centre",stars:5,date:"2017-11-28",comment:"Best",currentReply:"thank you for choosing Samyak Computer Classes and for sharing your positive experience with others. It means the world to us!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/7126657666658482015/reviews/ChdDSUhNMG9nS0VJQ0FnSURRdC1mY21RRRAB",aiDraft:"Thank you for the 5-star rating at our Pratap Nagar Digital Marketing center!"},
      {id:"R54",pKey:"DM_PN",reviewer:"ROHIT KUMAR",stars:5,date:"2017-09-24",comment:"",currentReply:"thank you for choosing Samyak Computer Classes and for sharing your positive experience with others. It means the world to us!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/7126657666658482015/reviews/ChdDSUhNMG9nS0VJQ0FnSURRazVtMV9nRRAB",aiDraft:"Thank you, Rohit, for your 5-star review of Samyak Pratap Nagar!"},
      {id:"R55",pKey:"SPOKEN_GP",reviewer:"Rakesh Kumar",stars:5,date:"2017-08-15",comment:"",currentReply:"thank you for choosing Samyak Computer Classes and for sharing your positive experience with others. It means the world to us!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/15732900907264575185/reviews/ChdDSUhNMG9nS0VJQ0FnSURBeWJyVl9nRRAB",aiDraft:"Thank you, Rakesh, for rating our Gopalpura Spoken English center 5 stars!"},
      {id:"R56",pKey:"SPOKEN_GP",reviewer:"RAKESH MEENA",stars:5,date:"2017-07-13",comment:"",currentReply:"thank you for choosing Samyak Computer Classes and for sharing your positive experience with others. It means the world to us!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/15732900907264575185/reviews/ChZDSUhNMG9nS0VJQ0FnSURnbV8zS2FBEAE",aiDraft:"Thank you, Rakesh, for your 5-star support at Samyak Gopalpura!"},
      {id:"R57",pKey:"INTERN_VN",reviewer:"heena solanki",stars:5,date:"2017-03-23",comment:"Samyak is the best institute in Jaipur.I have learned dtiom in Samyak.",currentReply:"Thank you so much for your kind words! We’re glad to hear you're having a great experience at Samyak Computer Classes. Wishing you continued success in your learning journey!",status:"REPLIED_CLEAN",replyUrl:"https://business.google.com/n/17824626672593131774/reviews/ChZDSUhNMG9nS0VJQ0FnSURndnRxUXVnRRAB",aiDraft:"Thank you, Heena! So glad your diploma training at Samyak Vaishali Nagar gave you strong practical skills."}
    ];
const GBP_KEYWORDS_V812 = [
      {kw:"rscit",pKey:"RSCIT_VN",vol:181,exact:true,intent:"Core Govt Cert",action:"Pin RS-CIT fee ₹5,250 + daily batch slot in GBP Services & Q&A"},
      {kw:"rs cit",pKey:"RSCIT_VN",vol:85,exact:true,intent:"Core Govt Cert",action:"Keep both 'RS-CIT' & 'RSCIT' in GBP description & branch page H2"},
      {kw:"cit",pKey:"RSCIT_VN",vol:56,exact:true,intent:"Short Course",action:"Retain Training Centre primary category + RKCL official photo"},
      {kw:"rs-cit",pKey:"RSCIT_VN",vol:49,exact:true,intent:"Core Govt Cert",action:"Link directly to HTTPS RS-CIT page with UTM tracking"},
      {kw:"rcit",pKey:"RSCIT_VN",vol:21,exact:true,intent:"Spelling Variant",action:"Include common 'RCIT / RS-CIT' FAQ on GBP Q&A"},
      {kw:"rscit course",pKey:"RSCIT_VN",vol:18,exact:true,intent:"High Admission Intent",action:"Post weekly batch start update with 9.105.106.105 call button"},
      {kw:"rscit center near me",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Hyperlocal Near-Me",action:"Add 3 storefront + RKCL lab photos geo-tagged to Vaishali Nagar"},
      {kw:"rscit near me",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Hyperlocal Near-Me",action:"Request 2 fresh RS-CIT student reviews mentioning 'Vaishali Nagar'"},
      {kw:"rscit course fees",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Fee Comparison",action:"Publish official RKCL ₹5,250 fee clearly in GBP Services catalog"},
      {kw:"rscit centre jagatpura jaipur",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Cross-Branch Spillover",action:"Add RS-CIT service tag on Jagatpura branch GMB to capture local traffic"},
      {kw:"rscit center list",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Directory Lookup",action:"Highlight 27+ Jaipur/Kota & 124 Pan-India centers on landing page"},
      {kw:"rscit ilearn",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Enrolled Student Query",action:"Add 1 FAQ explaining internal iLearn 30-mark assessment support"},
      {kw:"rscit full form",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Top-of-Funnel Info",action:"Answer in GBP Q&A with link to Samyak RS-CIT syllabus PDF"},
      {kw:"rscit pratiyogita",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Exam Prep",action:"Post exam date alerts on GBP Updates"},
      {kw:"rs-cit course",pKey:"RSCIT_VN",vol:15,exact:false,intent:"High Admission Intent",action:"Maintain daily 9 AM–8 PM open hours accuracy"},
      {kw:"rcit course",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Spelling Variant",action:"Covered by RS-CIT service entry"},
      {kw:"r s cit",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Spelling Variant",action:"Covered by RS-CIT service entry"},
      {kw:"racit",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Spelling Variant",action:"Covered by RS-CIT service entry"},
      {kw:"pg computer rscit center",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Competitor Comparison",action:"Keep 4.4★ -> 4.8★ review velocity active"},
      {kw:"tasmat rscit coaching",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Competitor Comparison",action:"Highlight Samyak 132-course upgrade path (TallyPrime + Excel)"},
      {kw:"busy accounting training institute",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Accounting Course",action:"Add TallyPrime with GST & Accounting service items"},
      {kw:"marg software course training institute",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Accounting ERP",action:"Route accounting callers to CAP / TallyPrime counselling"},
      {kw:"cnc operator course center jaipur",pKey:"RSCIT_VN",vol:15,exact:false,intent:"CAD / CNC Course",action:"Add AutoCAD & CNC Programming under Engineering CAD services"},
      {kw:"electronics entrepreneurship program",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Embedded / IoT",action:"Map Robotics / Embedded Systems in course catalog"},
      {kw:"rajasthan service rs training",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Govt Job Eligibility",action:"Mention Rajasthan LDC / Patwari / IA eligibility in GBP post"},
      {kw:"itgk centers kahan hai jaipur mein?",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Voice / Hinglish Search",action:"Add landmark 'Opp. Vaibhav Inox, Vaishali Nagar' in Q&A"},
      {kw:"kya rs cit main study material hota hai",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Voice / FAQ Search",action:"Clarify official VMOU-RKCL textbook + practical lab included"},
      {kw:"rcit ke form abhi bhar rahe hain kya?",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Urgent Admission Voice",action:"Post monthly 'Admissions Open for Current Batch' GBP Offer"},
      {kw:"rscit dcm aria me knha karwaya jata hai",pKey:"RSCIT_VN",vol:15,exact:false,intent:"DCM Ajmer Rd Spillover",action:"Verify DCM Ajmer Rd (7413930777) GMB has RS-CIT service added"},
      {kw:"rscit chittorgarh",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Regional Rajasthan",action:"Route outstation leads to nearest Rajasthan center / helpline"},
      {kw:"nri circle yahan se 17 kilometre hai",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Pratap Nagar Navigation",action:"Cross-link Pratap Nagar & Jagatpura hubs on branch locator"},
      {kw:"क्या डाटा एंट्री की जॉब के लिए rscit से काम चल जाएगा क्या",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Hindi Career Query",action:"Recommend RS-CIT + Advanced Excel & Typing upsell"},
      {kw:"राजस्थान में कौन सी पहल स्कूलों में डिजिटल साक्षरता और कंप्यूटर शिक्षा प्रदान करने पर केंद्रित है?",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Exam MCQ Search",action:"Informational impression; no paid ad spend needed"},
      {kw:"rscit certificate he pr usme name me update krana he...",pKey:"RSCIT_VN",vol:15,exact:false,intent:"RKCL Support Query",action:"Add RKCL learner support note in FAQ"},
      {kw:"should i be go to regional my coaching center of rscit to take my certificate...",pKey:"RSCIT_VN",vol:15,exact:false,intent:"Certificate Collection",action:"Notify passed students promptly via WhatsApp when RKCL certs arrive"},
      {kw:"women & girls (it, accounting, english) jaipur centres",pKey:"RSCIT_VN",vol:15,exact:false,intent:"AI Assistant Prompt!",action:"Proof that AI assistants already match Samyak Jaipur listings!"},
      {kw:"ethical hacking course in jaipur",pKey:"HACKING_VN",vol:15,exact:false,intent:"High-Ticket Diploma",action:"Switch http:// to https:// cyber-security course URL + 777 phone"},
      {kw:"ethical hacking institute in rajasthan",pKey:"HACKING_VN",vol:15,exact:false,intent:"Statewide Leader",action:"Pin Rizwan Khan's 5★ Darshan Sir review & lab photos"},
      {kw:"ethical hacking course",pKey:"HACKING_VN",vol:15,exact:false,intent:"Core Cyber Course",action:"Fix Sawai Singh 1★ bakery landmark reply today"},
      {kw:"ceh certification",pKey:"HACKING_VN",vol:15,exact:false,intent:"Global Certification",action:"List ADEH + CEH v12 practical lab modules in GBP Services"},
      {kw:"ceh",pKey:"HACKING_VN",vol:15,exact:false,intent:"Global Certification",action:"Include CEH & Bug Bounty in GBP description"},
      {kw:"network administrator course",pKey:"HACKING_VN",vol:15,exact:false,intent:"CCNA / Networking",action:"Highlight CCNA + Linux Administration combo track"},
      {kw:"hacking course",pKey:"HACKING_VN",vol:15,exact:false,intent:"Core Cyber Course",action:"Keep 'Ethical Hacking & Cyber Security' in service titles"},
      {kw:"hacking",pKey:"HACKING_VN",vol:15,exact:false,intent:"Broad Discovery",action:"Broad impression driver (267 search views/28d)"},
      {kw:"hacking tools",pKey:"HACKING_VN",vol:15,exact:false,intent:"Student Lab Interest",action:"Post 30s Kali Linux / OSINT classroom lab reel"},
      {kw:"hacking ki koi chhoti-moti kitaab hoti hai kya?",pKey:"HACKING_VN",vol:15,exact:false,intent:"Voice Curiosity",action:"Invite for practical career counselling at Vaishali Nagar"},
      {kw:"hackingflix academy",pKey:"HACKING_VN",vol:15,exact:false,intent:"Competitor Search",action:"Outrank via verified 4.8★ student project reviews"},
      {kw:"shekhawat hacking rajapur road",pKey:"HACKING_VN",vol:15,exact:false,intent:"Competitor Search",action:"Capture Jaipur cyber leads via fast 777 callback"},
      {kw:"samyak computer classes jaipur",pKey:"INTERN_VN",vol:15,exact:false,intent:"Brand Navigation",action:"Make Vaishali Nagar primary brand hub & merge 1.3★ Staad duplicate"},
      {kw:"samyak computer classes",pKey:"INTERN_VN",vol:15,exact:false,intent:"Brand Navigation",action:"Ensure HTTPS branch locator URL with UTM parameters"},
      {kw:"near me tally course",pKey:"INTERN_VN",vol:15,exact:false,intent:"High Admission Intent",action:"Add TallyPrime with GST & Verifiable Tally Bengaluru Cert service"},
      {kw:"available intership company by near me",pKey:"INTERN_VN",vol:15,exact:false,intent:"B.Tech / BCA Internship",action:"Post Winter/Summer live-project internship batches"},
      {kw:"english speaking classes near me",pKey:"SPOKEN_GP",vol:15,exact:false,intent:"High Admission Intent",action:"Fix Mohit Yadav 1★ & Puneet 3★ wrong positive replies immediately!"},
      {kw:"anuprati me ras ke liye kon konsi coaching h",pKey:"DM_PN",vol:15,exact:false,intent:"Govt Scheme Info",action:"Add Digital Marketing, Data Analytics & Tally services on Pratap Nagar"}
    ];
const DM_BRANCHES_166_V812 = [
      {"b": "RJ - Alwar - Manu Marg", "p": "7413834777", "h7": true, "e": "alwarsamyak@gmail.com", "u": "https://share.google/SDQoVfnrvpEcU303W", "sv": true, "ig": true, "fb": true, "cl": true, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "RJ - Jaipur - Chomu", "p": "7413814777", "h7": true, "e": "", "u": "https://share.google/Jj5G9NfnP64dkR5fA", "sv": true, "ig": true, "fb": true, "cl": true, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "RJ - Dausa - Agra Road", "p": "7413802777", "h7": true, "e": "", "u": "https://share.google/9TSUBQu8ytnRQPeBV", "sv": true, "ig": true, "fb": true, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "DL - Delhi - Dwarka", "p": "7413800777", "h7": true, "e": "samyakdwarka7@gmail.com", "u": "https://share.google/s9Iv9dBUqZ97Xtfo3", "sv": true, "ig": true, "fb": true, "cl": true, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active"},
      {"b": "HR - Gurugram - Sector-14", "p": "7413860777", "h7": true, "e": "gurgaon@samyakinfotech.com", "u": "https://share.google/a4hZ2x5A8nwm4vxFV", "sv": true, "ig": true, "fb": true, "cl": true, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active"},
      {"b": "RJ - Neem Ka Thana - Abhay Colony", "p": "7413849777", "h7": true, "e": "", "u": "https://share.google/Y719sS3MKOQ7xzktW", "sv": true, "ig": true, "fb": true, "cl": true, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "RJ - Sikar - Piprali Road", "p": "7413836777", "h7": true, "e": "", "u": "https://share.google/QYImkFy0yoJGFYPGL", "sv": false, "ig": true, "fb": true, "cl": true, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "RJ - Churu - Sardar Shahar", "p": "7413829777", "h7": true, "e": "", "u": "https://share.google/FxQvkvjfewsg36Vve", "sv": false, "ig": false, "fb": true, "cl": true, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "PB - Mohali, Zirakpur - Peer Muchalla", "p": "7413823777", "h7": true, "e": "", "u": "https://share.google/p0Xfdx5SwOcMQOew9", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "HR - Gurugram - Badshahpur", "p": "7413831777", "h7": true, "e": "", "u": "https://share.google/4eVp1uDjCIWdfAr0K", "sv": true, "ig": false, "fb": false, "cl": true, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active"},
      {"b": "DL - Delhi - Shahdara", "p": "7413909777", "h7": true, "e": "", "u": "https://share.google/Fjt9z4XMua2OmASId", "sv": true, "ig": true, "fb": true, "cl": true, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "HR - Gurugram - Farrukhnagar", "p": "7413894777", "h7": true, "e": "", "u": "https://share.google/LXA0lNnSjFfRnASec", "sv": true, "ig": true, "fb": false, "cl": true, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "DL - Delhi - Bindapur", "p": "7413832777", "h7": true, "e": "", "u": "https://share.google/uVLl4vQyXEhNUuN1s", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "RJ - Jaipur - Vatika Road", "p": "7413819777", "h7": true, "e": "samyakvatika@gmail.com", "u": "https://share.google/DzCYKLRCmSdzHmK0K", "sv": false, "ig": true, "fb": false, "cl": true, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "RJ - Jodhpur - Ratanada", "p": "7413841777", "h7": true, "e": "", "u": "https://share.google/LWKkqyp4bfD8XaiS5", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active"},
      {"b": "TG - Hyderabad - Kothapet", "p": "7413824777", "h7": true, "e": "", "u": "https://share.google/624MJtvBQX2x1Nbjq", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "RJ - Alwar - Scheme 3", "p": "7413826777", "h7": true, "e": "alwarsamyak@gmail.com", "u": "https://share.google/Bn7Ze5cMcW5Lod4AT", "sv": true, "ig": true, "fb": true, "cl": false, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "GJ - Ahmedabad - South Bopal", "p": "7413876777", "h7": true, "e": "ahmedabadsamyak@gmail.com", "u": "https://share.google/bkSqHJw3XbZtEGWAl", "sv": false, "ig": false, "fb": false, "cl": false, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "MP - Indore - Bhanwarkua", "p": "7413822777", "h7": true, "e": "", "u": "https://share.google/xhjDy9BWPu8iC71JE", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 7.5%"},
      {"b": "HR - Gurugram - Sector-66", "p": "7413890777", "h7": true, "e": "", "u": "https://share.google/0vWVk9bx8hT9O8ZSr", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "HR - Gurugram - New Colony (sadar bazar)", "p": "7413889777", "h7": true, "e": "", "u": "https://share.google/zoqkGk2FHr6M04EgF", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "MH - Pune - Lohegaon", "p": "7413881777", "h7": true, "e": "", "u": "https://share.google/Si1uhD6orlRWHlVb2", "sv": false, "ig": false, "fb": false, "cl": false, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "UP - Agra - Khandari", "p": "7413879777", "h7": true, "e": "", "u": "https://share.google/w31pvswkONU38OnIj", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "MP - Indore - Vijay Nagar", "p": "7413899777", "h7": true, "e": "", "u": "https://share.google/O0ayX0H5Oq6dbgaVy", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "PB - Mohali, Zirakpur - Dhakoli", "p": "7413884777", "h7": true, "e": "", "u": "https://share.google/arCOxy5aRiKehgbxg", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "KA - Bangalore - Kengeri", "p": "7413845777", "h7": true, "e": "", "u": "https://share.google/cyyYxsh0h5OxqUqHu", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "TN - Chennai - T-Nagar", "p": "7413882777", "h7": true, "e": "", "u": "https://share.google/BIaaF8TSSyHGtkRs7", "sv": false, "ig": false, "fb": false, "cl": true, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "HR - Gurugram - Sector-31", "p": "7413885777", "h7": true, "e": "", "u": "https://share.google/UKJT2EHQ3mroomfHe", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "MH - Pune - Kharadi", "p": "7413896777", "h7": true, "e": "", "u": "https://share.google/th9Ae08yjyQRMIUaB", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "PB - Mohali, Zirakpur - Singhpura", "p": "7413863777", "h7": true, "e": "", "u": "https://share.google/Q69k7epIxpHtjgdr3", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "MH - Mumbai - Vasai Road", "p": "7413829666", "h7": false, "e": "", "u": "https://share.google/Tp9MJilWxWhXM4v8O", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "BR - Munger - Pipal Pati Road", "p": "7413940777", "h7": true, "e": "", "u": "https://share.google/mjKIWIPsDx9mINvAv", "sv": false, "ig": false, "fb": false, "cl": true, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "BR - Patna - Hazipur", "p": "7413930777", "h7": true, "e": "", "u": "https://share.google/nKyC2EXqZL3rgZC2c", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "HR - Gurugram - Sector-10A", "p": "7413920777", "h7": true, "e": "", "u": "https://share.google/C9quHDxhy3hJn0x3C", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "UP - Noida - Greater - Pari Chowk - Alpha2", "p": "7413970777", "h7": true, "e": "", "u": "https://share.google/Cb7yDmUTSfeBgteMO", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "RJ - Jodhpur - Kudi-Bhagtasni", "p": "7413960777", "h7": true, "e": "", "u": "https://share.google/g0ur17mdKNrLWFAP2", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 7.5%"},
      {"b": "MH - Mumbai - Panvel", "p": "7413990777", "h7": true, "e": "", "u": "", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "MISSING_GMB", "ops": "Unmapped/Check"},
      {"b": "MH - Nagpur - Gokulpeth", "p": "7413995777", "h7": true, "e": "", "u": "https://share.google/Tathsgr54rc3Xot7W", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "RJ - Udaipur -HM Sec 4", "p": "7413996777", "h7": true, "e": "", "u": "https://share.google/esexiFfg8x688ctoQ", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "RJ - Udaipur - University Road", "p": "7413991777", "h7": true, "e": "", "u": "https://share.google/pVvfdRQ4w8yc4hyP0", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "MP - Bhopal - MP Nagar", "p": "7413993777", "h7": true, "e": "", "u": "https://share.google/Fo7krKb8ACQTOyL53", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "AP - Anantpur - Ashok Nagar", "p": "7413994777", "h7": true, "e": "", "u": "https://share.google/KZa5FyZk5Axo3FO7c", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "UP - Greater Noida - West", "p": "7413913777", "h7": true, "e": "", "u": "https://share.google/hxKruzUjXMenI4U7V", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "UP - Ghaziabad - Surya Nagar", "p": "7413909777", "h7": true, "e": "", "u": "https://share.google/7NArIzIBj6L4HkduO", "sv": false, "ig": false, "fb": false, "cl": true, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active"},
      {"b": "UP - Lucknow - Aliganj", "p": "7413906777", "h7": true, "e": "", "u": "https://share.google/xZzvFBGjXU999qgez", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "MH - Wardha - Arvi Naka", "p": "7413918777", "h7": true, "e": "", "u": "https://share.google/67cFdATcYP3L5l5Lx", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "RJ - Bhilwara - Sindu Nagar", "p": "7413914777", "h7": true, "e": "", "u": "https://share.google/sDdYa77lOex7xP4bq", "sv": false, "ig": false, "fb": false, "cl": true, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active"},
      {"b": "GJ - Ahmedabad - Thaltej", "p": "7413902777", "h7": true, "e": "", "u": "https://share.google/D8bARx0Bux1Xx4Ln9", "sv": false, "ig": false, "fb": false, "cl": true, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "MH - Mumbai - Naigaon", "p": "7413919777", "h7": true, "e": "", "u": "https://share.google/IWEdHLGvwznryUV27", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "closed"},
      {"b": "UP - Azamgarh - Raidopur", "p": "7413908777", "h7": true, "e": "", "u": "", "sv": false, "ig": false, "fb": false, "cl": true, "bo": false, "st": "MISSING_GMB", "ops": "Active 15%"},
      {"b": "MH - Mumbai - Palghar", "p": "7413919777", "h7": true, "e": "", "u": "", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "MISSING_GMB", "ops": "Unmapped/Check"},
      {"b": "RJ - Kotpulti - Behror", "p": "7413948777", "h7": true, "e": "", "u": "https://share.google/u3ASuFD4oz0AivNfF", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "HR - Rohtak - Model Town", "p": "7413938777", "h7": true, "e": "", "u": "https://share.google/RYOMQDWcwWuvqK6JD", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "DL - Delhi - Dashrathpuri", "p": "7413942777", "h7": true, "e": "", "u": "https://share.google/vc6iXiEaMjYJelEOb", "sv": false, "ig": false, "fb": true, "cl": false, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "DL - Delhi - KalkaJi", "p": "7413969777", "h7": true, "e": "", "u": "https://share.google/eALsQZBKlRYHjOPQ6", "sv": false, "ig": false, "fb": true, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "DL - Delhi - Dwarka Mode", "p": "7413943777", "h7": true, "e": "harshaggarwal101@gmail.com", "u": "https://share.google/xv5IUQhkmrTqMgNhP", "sv": false, "ig": false, "fb": true, "cl": true, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "GJ - Ahmedabad - Navrangpura", "p": "7413903777", "h7": true, "e": "meetbhatt240@gmail.com", "u": "https://share.google/LEWxa6Od7bnm8iY0c", "sv": false, "ig": false, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "JK - Srinagar - Chinar Bagh", "p": "7413973777", "h7": true, "e": "jan.ssm12@gmail.com", "u": "https://share.google/q3x8fwczWxpuXSBtw", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "AS - Guwahati - Paltan Bazaar", "p": "7413971777", "h7": true, "e": "dasdiv1999@gmail.com", "u": "https://share.google/bEb0SFxRw1bz7APWO", "sv": false, "ig": false, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "HP - Mandi - Padhar", "p": "7413915777", "h7": true, "e": "Njreducationshub@gmail.com", "u": "https://share.google/a0CzwBjYTiNJDhhX0", "sv": false, "ig": false, "fb": true, "cl": true, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "DL - Delhi - GTB", "p": "7413945777", "h7": true, "e": "", "u": "https://share.google/H3XaPLVtEE3ZrpL8X", "sv": false, "ig": false, "fb": true, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "DL - Delhi - Rohini", "p": "7413901777", "h7": true, "e": "", "u": "https://share.google/4bTspF7hz12ShHBuP", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "DL - Delhi - Badarpur", "p": "7413935777", "h7": true, "e": "", "u": "https://share.google/oziDf0PHvwsQ1zQmE", "sv": false, "ig": false, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "DL - New Delhi - Shakarpur", "p": "7413946777", "h7": true, "e": "", "u": "https://share.google/rCxnFXNF7YcnSpCWW", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "MH - Nagpur - Sadar", "p": "7413905777", "h7": true, "e": "", "u": "https://share.google/qOOijAbSutQR4az3Q", "sv": false, "ig": false, "fb": true, "cl": true, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "MH - Satara - kesarkar peth", "p": "7413962777", "h7": true, "e": "", "u": "https://share.google/mGDxAAzhf0G6Zjzqn", "sv": false, "ig": true, "fb": false, "cl": true, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "MH - Mumbai - Bhayandar", "p": "7413964777", "h7": true, "e": "samyakbhayandar@gmail.com", "u": "https://share.google/rRTD1JeacRQgvvPUj", "sv": false, "ig": true, "fb": true, "cl": true, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "MH -Mumbai - Thane", "p": "7413963777", "h7": true, "e": "thane.samyakclasses@gmail.com", "u": "https://share.google/wRLyWxp2NImwGkRi4", "sv": false, "ig": true, "fb": true, "cl": true, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "MH - Mumbai - Andheri", "p": "7413965777", "h7": true, "e": "mumbai_master_franchise@samyakinfotech.com", "u": "https://share.google/lNt3i0NTIhqM4QMXJ", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "GJ - Ahemdabad - Maninagar", "p": "7413932777", "h7": true, "e": "chiragrmundhra170@gmail.com", "u": "https://share.google/bPSNSd0X23h4xb0kQ", "sv": false, "ig": true, "fb": true, "cl": true, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "AR - Aalo - Bazoo Gumin", "p": "7413926777", "h7": true, "e": "kajom.rime1@gmail.com", "u": "https://share.google/VAa8DnsdsGRypiYKe", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "MH - Mumbai - Mira Road", "p": "7413955777", "h7": true, "e": "Samyakit99@gmail.com", "u": "https://share.google/FziYS5ocAvQY0ZwzU", "sv": false, "ig": true, "fb": false, "cl": true, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active"},
      {"b": "MH - Mumbai - Kandivali", "p": "7413980777", "h7": true, "e": "poonamsbailur@rediffmail.com", "u": "https://share.google/YMMVGS8iRPxgPCz5l", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "MH - Pune -  FC Road", "p": "7413978777", "h7": true, "e": "raviramteke@gmail.com", "u": "https://share.google/bnCovJ87jVLKGUR9V", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "UP - Kanpur - Barra", "p": "7413968777", "h7": true, "e": "Abhisingh1995qr@gmail.com", "u": "https://share.google/gkYZwj7crxiXcFWpS", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "RJ - KuchamanCity - Mirdha Nagar", "p": "7413936777", "h7": true, "e": "rdvishnoi1@gmail.com", "u": "https://share.google/UL4qNlCLFhwqpqcZS", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "DL - Nangloi - Nazafgarh RD", "p": "7413924777", "h7": true, "e": "Swiftsolutionsbest@gmail.com", "u": "https://share.google/YuUnBHgnfMN2RtFMB", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "RJ - Jaipur - Ambabari", "p": "7413801777", "h7": true, "e": "", "u": "https://share.google/bGKseKBrBD1cb802U", "sv": false, "ig": false, "fb": false, "cl": true, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "RJ - Jaipur - Malviya Nagar", "p": "7413815777", "h7": true, "e": "", "u": "https://share.google/NulRC10tFxqI0wBwo", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - Brahmpuri", "p": "7413830777", "h7": true, "e": "", "u": "https://share.google/atHAxYj3eBsHHVqLp", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - C Scheme", "p": "7413865777", "h7": true, "e": "", "u": "https://share.google/4TRP1Iuak9Y85BQg4", "sv": false, "ig": false, "fb": false, "cl": true, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active"},
      {"b": "RJ - Jaipur - Gopalpura", "p": "7413862777", "h7": true, "e": "", "u": "https://share.google/OZ9HW3XiEwurrD9gi", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - Jagatpura", "p": "7413840777", "h7": true, "e": "", "u": "https://share.google/sMmLJsqEzJqM3jTxx", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - Jhotwara", "p": "7413854777", "h7": true, "e": "", "u": "https://share.google/Tgnw4P8i0NSj91V7e", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Kota - Borkheda", "p": "7413868777", "h7": true, "e": "", "u": "https://share.google/bsF0twA3UJeffVMBH", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Kota - Gumanpura", "p": "7413848777", "h7": true, "e": "", "u": "https://share.google/8sYD0TrjD1L7ppHLv", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Kota - Talwandi", "p": "7413858777", "h7": true, "e": "", "u": "https://share.google/3x1GPGSGz1TCFrQFM", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Kota - Station Road", "p": "7413869777", "h7": true, "e": "", "u": "https://share.google/v6yQBHrdIwH4aMULE", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - Mansarovar", "p": "7413861777", "h7": true, "e": "", "u": "https://share.google/rpvthOYed1NO2hwJn", "sv": false, "ig": true, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - Kesar Chouraha", "p": "7413839777", "h7": true, "e": "", "u": "https://share.google/YLAjJTLIr3j3TjmMm", "sv": false, "ig": false, "fb": false, "cl": true, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "RJ - Jaipur - Niwaru Road", "p": "7413875777", "h7": true, "e": "", "u": "https://share.google/dORqK9cHcA0M7wypf", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - Pratap Nagar", "p": "7413851777", "h7": true, "e": "", "u": "https://share.google/ZuelWSApCuiHaScax", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - Raja Park", "p": "7413864777", "h7": true, "e": "", "u": "https://share.google/cGSqmATP24W0I96LL", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - Sanganer", "p": "7413871777", "h7": true, "e": "", "u": "https://share.google/OyVbhUl1BaYToXRvB", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - Sodala", "p": "7413820777", "h7": true, "e": "", "u": "https://share.google/zLn6BWqsVPeWjFNP9", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - Vaishali Nagar", "p": "7413853777", "h7": true, "e": "", "u": "https://share.google/Hbg1CgW30UGiNTCiy", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - Vidhyadhar Nagar", "p": "7413852777", "h7": true, "e": "", "u": "https://share.google/QwjLOKMxYd0HCrjeU", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - Sirsi Road", "p": "7413898777", "h7": true, "e": "", "u": "https://share.google/kckkmFBPVcqwiHQ6o", "sv": false, "ig": false, "fb": false, "cl": false, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - Bhankrota", "p": "7413883777", "h7": true, "e": "", "u": "https://share.google/9vwN2UlunYKo3H36a", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - Murlipura", "p": "7413886777", "h7": true, "e": "", "u": "https://share.google/hSWOLSK9b2gkZIbwK", "sv": false, "ig": false, "fb": false, "cl": true, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "RJ - Jaipur - Patrakar", "p": "7413843777", "h7": true, "e": "", "u": "https://share.google/GJfTljl7MaOUM3h6G", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active"},
      {"b": "GJ - Gandhinagar - Kudasan", "p": "7413982777", "h7": true, "e": "", "u": "https://share.google/wRNWgvPkx2iR58Vte", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "UP - Lucknow - Hazratganj", "p": "7413958777", "h7": true, "e": "reachrahulwadhwa@gmail.com", "u": "https://share.google/N9fv8vFgvoLIw2tCy", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "UP - Lucknow - Manas City", "p": "7413986777", "h7": true, "e": "arnavgupta046@gmail.com", "u": "https://share.google/5RlQU8wYP1ROZP0TH", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active"},
      {"b": "HR - Gurugram - Sector-56", "p": "7413916777", "h7": true, "e": "BECTOR14316@gmail.com", "u": "https://share.google/L5SXIsnEEXNBV5ydm", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "GJ - Rajkot - Raval Nagar", "p": "7413966777", "h7": true, "e": "dharmiksoni8200@gmail.com", "u": "https://share.google/KDyWWUjs6ihRWMBwe", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "UP - Kanpur - Kakadeo", "p": "7413923777", "h7": true, "e": "kaurashmeet427@gmail.com", "u": "https://share.google/hS5PtiPT9qX6BYE0E", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "GJ - Vadodara - Manjalpur", "p": "7413976777", "h7": true, "e": "conceptatlogic@gmail.com", "u": "", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "MISSING_GMB", "ops": "Active 15%"},
      {"b": "UP - Lucknow - Arjunganj", "p": "7413956777", "h7": true, "e": "gorakh.69@rediffmail.com", "u": "https://share.google/GPN7BGq6OkBHMp94C", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "TN - Coimbatore - RS Puram", "p": "7413983777", "h7": true, "e": "", "u": "https://share.google/8dUKgORBXy8sQ3O6p", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "MH - Kolhapur - Rajarampuri", "p": "7413929777", "h7": true, "e": "surajlalwani13@gmail.com", "u": "https://share.google/WHqymov60Ggw704LC", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "HR - Faridabad - Sec7", "p": "7413974777", "h7": true, "e": "", "u": "https://share.google/4GvVarOvTu0rd7bR8", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "RJ - Ajmer - Vaishali Nagar", "p": "7413975777", "h7": true, "e": "", "u": "https://share.google/lJzjq36FpbMYuwEI0", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "MP - Jabalpur - Napier Town", "p": "7413952777", "h7": true, "e": "carishabhchawla@gmail.com", "u": "https://share.google/MM1W6GwcudSiotpqN", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "MH - Mumbai - Ghatkopar", "p": "7413891777", "h7": true, "e": "bhaveshm24@rediffmail.com", "u": "https://share.google/SRzFTpFx3EeuWo2dP", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "MH - Ahmednagar - Savedi", "p": "7413981777", "h7": true, "e": "", "u": "https://share.google/RvEU0d7WuKnAGkO6Q", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "MP - Ujjain - Freeganj", "p": "7413884777", "h7": true, "e": "vipashgurukul@gmail.com", "u": "https://share.google/ffEPJ6MKoa5yDM1Kh", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "BR - Patna - Khazanchi Rd", "p": "7413920777", "h7": true, "e": "aroya0615@gmail.com", "u": "https://share.google/DFEzJxojVYErVhiac", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "RJ - Jaipur - Banipark", "p": "7413801777", "h7": true, "e": "", "u": "", "sv": false, "ig": false, "fb": false, "cl": false, "bo": true, "st": "MISSING_GMB", "ops": "Brand-Owned Active"},
      {"b": "MH - Mumbai - Sion", "p": "7413832777", "h7": true, "e": "shreeservicesrt@gmail.com", "u": "https://share.google/khILnMxqfFsQxPbuU", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 7.5%"},
      {"b": "RJ - Beawar - Chang Gate", "p": "7413949777", "h7": true, "e": "", "u": "https://share.google/MHh09Mem6JLHUe6Xw", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "MH - Navi Mumbai - Ghansoli", "p": "7413990777", "h7": true, "e": "", "u": "https://share.google/OmsROsrfIqFLsP0p7", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "MH - Akola - Yamuna Sankul", "p": "7413823777", "h7": true, "e": "happypankaj@gmail.com", "u": "https://share.google/wZbDnBWSpqtYuc8hL", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "UP - Lucknow - Krishna Nagar", "p": "7413954777", "h7": true, "e": "anitakumari206790@gmail.com", "u": "https://share.google/bZZZMb3UwkF9j7S0X", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "UP - Lucknow - Gomti Nagar", "p": "7413896777", "h7": true, "e": "", "u": "https://share.google/ZZSMhDnuNSXdi7Q2N", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "MP - Bhopal - Indrapuri", "p": "7413811666", "h7": false, "e": "darshnasarathey@gmail.com", "u": "https://share.google/UE2SMAP5511yUWVnT", "sv": false, "ig": false, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "JK - Kathua - Shivpora Lane", "p": "7413844666", "h7": false, "e": "muckco.manav@gmail.com", "u": "https://share.google/ZXgFRoAhEqe1dTHRW", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "RJ - Baran - Deendayal Park Rd", "p": "7413910777", "h7": true, "e": "Najay57@gmail.com", "u": "https://share.google/lZZoYdU999muOfHcH", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "DL - Delhi - Uttam Nagar", "p": "7413822666", "h7": false, "e": "samyakcomputerclassesuttamnaga@gmail.com", "u": "https://share.google/4FJssPc8NAaWp5uW6", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "GJ - Surat - Mota Varachha", "p": "7413914777", "h7": true, "e": "kevinratanpara24@gmail.com", "u": "https://share.google/aTQviXDKQmnKwzyZU", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "GJ - Ahmedabad - CG Road", "p": "7413833666", "h7": false, "e": "samyanknewcgroad@gmail.com", "u": "https://share.google/adXeo4tI2wxScPQ9e", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "DL - New Delhi - Kamla Nagar", "p": "7413809777", "h7": true, "e": "sharpskilldeveloper@gmail.com", "u": "https://share.google/8bbsFFZQ7kGsFS9vk", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "DL - Gautampuri", "p": "7413838666", "h7": false, "e": "", "u": "https://share.google/abcwv8CFqlQeVeXU8", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "DL - New Delhi - Shakarpur", "p": "7413848666", "h7": false, "e": "", "u": "https://share.google/pVEvcnSCqvEz2b0Jk", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "MH - pune - kondhwa", "p": "7413898666", "h7": false, "e": "vishrutamalviya@gmail.com", "u": "https://share.google/Sm1y4ygovqZi1MbpU", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "MH - Mumbai - Kandivali west", "p": "7413820666", "h7": false, "e": "", "u": "https://share.google/SFhuSD0DLQ6YBHW61", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active"},
      {"b": "DL - Delhi - Krishan Vihar", "p": "7413868666", "h7": false, "e": "samyakcomputerclasses01@gmail.com", "u": "https://share.google/8sQMieNJmiIusTKGD", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "UP - Lucknow - Jankipuram", "p": "7413818666", "h7": false, "e": "jainanurag133@gmail.com", "u": "https://share.google/bdMIbTvJ5485XpOms", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "MH - Mumbai - Nerul East", "p": "7413934777", "h7": true, "e": "", "u": "https://share.google/tDypX8R37Wez7m7Tv", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "RJ - Jaipur - Hathoj", "p": "7413872777", "h7": true, "e": "", "u": "https://share.google/nc1PEBxAdgO3K9BGW", "sv": false, "ig": false, "fb": false, "cl": false, "bo": true, "st": "ACTIVE_SHARE_LINK", "ops": "Brand-Owned Active"},
      {"b": "MH - Pune - Chinchwad Station", "p": "7413897666", "h7": false, "e": "", "u": "https://share.google/9o22M1wlkqDj6c9wO", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "MP - Itarsi - Ayudh Nirmani", "p": "7413812666", "h7": false, "e": "", "u": "https://share.google/C9TN6uO5BbMmmYfrH", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "JK - Udhampur - Jamwal Market", "p": "7413803666", "h7": false, "e": "", "u": "https://share.google/cFJcXvz48zgsjGGph", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "OD - Sambalpur - Modipada", "p": "7413808666", "h7": false, "e": "", "u": "https://share.google/Ds6MsLTnioy5EEACr", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "DL - Delhi - Nangal Raya", "p": "7413858666", "h7": false, "e": "", "u": "https://share.google/jZINGIV1pNNTzHiMu", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 7.5%"},
      {"b": "TN - Coimbatore - Hope Collage", "p": "7413984777", "h7": true, "e": "", "u": "https://share.google/N9VKiHX5pAfRrxV30", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "MH - Dhule - Sakri", "p": "7413802666", "h7": false, "e": "", "u": "https://share.google/AE8iSY33iD2DjQ0bx", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "DL - Delhi - Rajouri Garden", "p": "7413815666", "h7": false, "e": "", "u": "https://share.google/pVbeAaP79IAHtDAap", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "HOLD_PARTNER_GMB", "ops": "Hold"},
      {"b": "RJ - Ladnun - Shubham plaza", "p": "7023337786", "h7": false, "e": "", "u": "", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "MISSING_GMB", "ops": "Active"},
      {"b": "MN - Imphal - Sangaiprou Maning", "p": "7413817666", "h7": false, "e": "", "u": "https://share.google/RkAnTOzdoTblJ9VJ2", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "DL-Janakpuri", "p": "7413835666", "h7": false, "e": "", "u": "https://share.google/AsvzKdnq2mNE33LtP", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "UP-Aligarh", "p": "7413813666", "h7": false, "e": "", "u": "https://share.google/31Lir4P85SkiY6T1H", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "BR-Patna-Kankar", "p": "7413839666", "h7": false, "e": "", "u": "https://share.google/U7Hsv4JBybDywwuMB", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "DL - Delhi - GTB New", "p": "7413857666", "h7": false, "e": "", "u": "https://share.google/kc2DHfzkQOGn5vVCq", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "DL - Delhi - Rohini Sec 8", "p": "9818073322", "h7": false, "e": "anujapatheja@gmail.com", "u": "https://share.google/GRrgXNYeigpN4Hrp9", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "RJ - Jaipur - Bagru", "p": "7413842666", "h7": false, "e": "Kaushal.agrawal699@gmail.com", "u": "https://share.google/nsqXEpMvZuH7M5nCn", "sv": false, "ig": true, "fb": true, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "HR - Gurugram - Manesar", "p": "7413852666", "h7": false, "e": "", "u": "https://share.google/vRnwl4V5RqXVR8ab3", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "CLOSED_BRANCH_GMB_LIVE", "ops": "Closed"},
      {"b": "GJ - Raopura - Vadodra", "p": "7413843666", "h7": false, "e": "", "u": "https://share.google/72hfE5pLLRGLVPJDF", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "RJ - Jaipur - DCM Ajmer RD", "p": "7413930777", "h7": true, "e": "", "u": "https://share.google/v45TcIIpvzVvrdUFh", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active"},
      {"b": "CG - Raipur - Tatibandh", "p": "7413849666", "h7": false, "e": "", "u": "https://share.google/ui1zBo3zc8n4rcd9I", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "MP - Mandsaur - BPL Chouraha", "p": "7413847666", "h7": false, "e": "", "u": "https://share.google/k48sgwGdgQ6SnMcsR", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active 15%"},
      {"b": "MH - Nashik - College Road", "p": "7413851666", "h7": false, "e": "", "u": "https://share.google/av7QxXZe6a7xd8nRN", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "UK - Dehradun - Karanpur", "p": "7413831666", "h7": false, "e": "", "u": "https://share.google/T7zwkqJ89jeMrtIdr", "sv": false, "ig": false, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "RJ - Hanumangarh", "p": "7413837666", "h7": false, "e": "", "u": "https://share.google/OuZ9RELYFaA6SaZst", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Unmapped/Check"},
      {"b": "UP - Lucknow - LDA Colony", "p": "7413824666", "h7": false, "e": "", "u": "https://share.google/2yb9DMSzBdtG5BClY", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active"},
      {"b": "PB - Dhuri - Sherpur Rd", "p": "7413995777", "h7": true, "e": "", "u": "https://share.google/SGi79iFARZ0Eh2TFV", "sv": false, "ig": true, "fb": false, "cl": false, "bo": false, "st": "ACTIVE_SHARE_LINK", "ops": "Active"}
    ];
const AI_SUGGESTIONS_V812 = [
      {id:"AI1",prio:"P0 TODAY",title:"Replace 4 Embarrassing 'Positive Experience' Replies on 1★ & 3★ Reviews",impact:"+28% Map-Pack Trust",desc:"Open Reviews Studio → filter 'Wrong Positive Reply (4)' on Learn Spoken English (Mohit 1★, Puneet 3★) & Pratap Nagar DM (Manish 3★, Ayush 3★) → click 'Copy AI Reply & Open GBP' to overwrite them in 2 minutes.",done:false},
      {id:"AI2",prio:"P0 TODAY",title:"Fix 0 Website Clicks Across All 8 GBP Profiles (Blank URL & HTTP Root Bug)",impact:"Unlocks Direct Web Leads",desc:"Add https://www.samyakinfotech.com/ to NIOS (5.0★, currently blank!) and upgrade Digital Samyak, Ethical Hacking & Spoken English from plain http:// to dedicated HTTPS branch/course URLs with ?utm_source=gbp.",done:false},
      {id:"AI3",prio:"HIGH",title:"Retire / Merge 1.3★ 'Staad Pro Training' & Consolidate 4 Vaishali Nagar Micro-Listings",impact:"Removes 1.3★ Brand Drag",desc:"4 separate course GMBs share 5A-5B Opp. Vaibhav Inox. Request Google Support to merge/remove the 1.3★ Staad Pro micro-listing into your main Samyak Computer Classes Vaishali Nagar hub.",done:false},
      {id:"AI4",prio:"HIGH",title:"Promote 777 / 9.105.106.105 as Primary Phone on 7 Jaipur GBP Profiles",impact:"100% IVR Call Tracking",desc:"7 of 8 API-linked profiles still have 097722 71081 as Primary Phone (only Digital Samyak has 074138 38777 primary). Swap primary/additional numbers so every call routes through tracked IVR.",done:false},
      {id:"AI5",prio:"HIGH",title:"Mark 35 Closed Franchise GMBs 'Permanently Closed' & Create 6 Missing GMBs",impact:"Stops Dead-Branch Walk-Ins",desc:"35 Closed branches in Partner Masterdata still have live share.google links in DM - Samyak, while Banipark (Brand-Owned!), Panvel, Palghar, Azamgarh, Manjalpur & Ladnun have no GMB URL logged.",done:false},
      {id:"AI6",prio:"ARCHITECTURE",title:"Move All 160 Branch GMBs from 48 Personal Gmails into 1 Official GBP Location Group",impact:"Unlocks All-India Live API",desc:"Create one 'Samyak Computer Classes Official' Location Group under mmittal2000@gmail.com / seo@digitalsamyak.com and request Primary Ownership transfer from the 48 scattered branch Gmails (keeping Partners as Managers).",done:false}
    ];

const MEM_V812 = {
  reviewStatusById: {},
  reviewDraftById: {},
  suggestionDoneById: {}
};

const PROFILE_MAP_V812 = {};
GBP_PROFILES_V812.forEach(p => { PROFILE_MAP_V812[p.key] = p; });

function cleanLow(v) { return String(v == null ? '' : v).trim().toLowerCase(); }

function computeScoreV812(p, reviews) {
  const ratingPts = Math.round((p.rating / 5.0) * 35);
  const profRevs = reviews.filter(r => r.pKey === p.key);
  const misCnt = profRevs.filter(r => r.status === 'MISREPLIED_FIX_NOW').length;
  const genCnt = profRevs.filter(r => r.status === 'GENERIC_NEEDS_UPGRADE').length;
  const replyPts = Math.max(2, 20 - (misCnt * 8) - (genCnt * 3));
  const totalViews = p.mobileSearch + p.desktopSearch + p.mobileMaps + p.desktopMaps;
  const velocityPts = Math.min(25, Math.round(Math.min(13, totalViews / 60) + Math.min(7, p.directions / 5) + Math.min(5, p.callClicks)));
  let compliancePts = 5;
  if (p.has777Primary) compliancePts += 7;
  else if (p.additionalPhone && p.additionalPhone.indexOf('777') !== -1) compliancePts += 3;
  if (p.websiteState === 'HTTPS_COURSE_PAGE') compliancePts += 8;
  else if (p.websiteState === 'HTTPS_ROOT') compliancePts += 5;
  else if (p.websiteState === 'LEGACY_HTTP_ROOT') compliancePts += 2;
  return Math.min(100, ratingPts + replyPts + velocityPts + compliancePts);
}

function getLiveReviewsV812() {
  return INITIAL_REVIEWS_V812.map(r => {
    const p = PROFILE_MAP_V812[r.pKey] || GBP_PROFILES_V812[0];
    return {
      ...r,
      branch: p.mappedBranch,
      listingTitle: p.title,
      isNegativeUnder4: r.stars < 4,
      status: MEM_V812.reviewStatusById[r.id] || r.status,
      internalStatus: MEM_V812.reviewStatusById[r.id] || r.status,
      aiDraft: MEM_V812.reviewDraftById[r.id] || r.aiDraft
    };
  });
}

function mountV812GbpRoutes(app, samyakV700) {
  app.get('/api/v812/dm-gbp-command', (req, res) => {
    const email = req.query.email || req.headers['x-samyak-user'];
    const realEmail = req.query.realEmail || req.headers['x-samyak-real-user'] || email;
    const viewer = samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function'
      ? samyakV700.classifyViewerAccessV700(email, req.query.viewAsRole, realEmail)
      : { canSeeAllReviewsAndNegativeQueue: cleanLow(email) === 'mmittal2000@gmail.com' || cleanLow(email) === 'afrojk200@gmail.com', allowedBranches: [] };

    const isNet = Boolean(viewer.canSeeAllReviewsAndNegativeQueue);
    const allowedSet = new Set((viewer.allowedBranches || []).map(cleanLow));
    const allRevs = getLiveReviewsV812();
    const scopedProfiles = isNet
      ? GBP_PROFILES_V812
      : GBP_PROFILES_V812.filter(p => allowedSet.has(cleanLow(p.mappedBranch)));
    const activeProfiles = scopedProfiles.length ? scopedProfiles : (isNet ? GBP_PROFILES_V812 : GBP_PROFILES_V812.slice(0, 1));
    const pKeys = new Set(activeProfiles.map(p => p.key));
    const reviews = allRevs.filter(r => isNet || pKeys.has(r.pKey));

    const leaderboard = activeProfiles.map(p => ({
      ...p,
      score: computeScoreV812(p, allRevs),
      totalViews: p.mobileSearch + p.desktopSearch + p.mobileMaps + p.desktopMaps
    })).sort((a, b) => b.score - a.score);

    const keywords = isNet
      ? GBP_KEYWORDS_V812
      : GBP_KEYWORDS_V812.filter(k => pKeys.has(k.pKey));

    const branches166 = isNet
      ? DM_BRANCHES_166_V812
      : DM_BRANCHES_166_V812.filter(b => allowedSet.has(cleanLow(b.b)));

    return res.json({
      ok: true,
      version: 'v8.1.2-GBP-COMMAND',
      isNetworkDm: isNet,
      summary: {
        activePanIndiaCenters: 124,
        brandOwnedCenters: 27,
        dmSheetTrackedRows: 166,
        dmSheetWithGmbUrl: 160,
        dmSheetMissingGmb: 6,
        closedBranchesWithLiveGmb: 35,
        holdBranchesWithGmb: 18,
        cmdGbpTotalLocations: 11,
        cmdGbpVerifiedLive: 8,
        cmdGbpUnverifiedOrSuspended: 3,
        totalReviewsAudited: reviews.length,
        unrepliedPendingCount: 0,
        misrepliedPositiveOnUnder4Count: reviews.filter(r => r.status === 'MISREPLIED_FIX_NOW').length,
        genericUnder4NeedsUpgradeCount: reviews.filter(r => r.status === 'GENERIC_NEEDS_UPGRADE').length,
        totalCallClicks28d: activeProfiles.reduce((s, p) => s + p.callClicks, 0),
        totalDirections28d: activeProfiles.reduce((s, p) => s + p.directions, 0),
        totalSearchViews28d: activeProfiles.reduce((s, p) => s + p.mobileSearch + p.desktopSearch, 0),
        totalMapsViews28d: activeProfiles.reduce((s, p) => s + p.mobileMaps + p.desktopMaps, 0),
        totalWebsiteClicks28d: 0,
        trackedKeywordsCount: keywords.length
      },
      leaderboard,
      reviews,
      keywords,
      branches166,
      aiSuggestions: AI_SUGGESTIONS_V812.map(s => ({
        ...s,
        done: Boolean(MEM_V812.suggestionDoneById[s.id])
      }))
    });
  });

  app.post('/api/v812/dm-reviews/update', express.json(), (req, res) => {
    const body = req.body || {};
    const id = String(body.id || '').trim();
    if (!id) return res.status(400).json({ ok: false, error: 'Missing review id' });
    if (body.status) MEM_V812.reviewStatusById[id] = String(body.status).trim();
    if (typeof body.aiDraft === 'string') MEM_V812.reviewDraftById[id] = body.aiDraft.slice(0, 1200);
    return res.json({
      ok: true,
      id,
      status: MEM_V812.reviewStatusById[id] || null,
      aiDraft: MEM_V812.reviewDraftById[id] || null
    });
  });

  app.post('/api/v812/dm-suggestions/toggle', express.json(), (req, res) => {
    const body = req.body || {};
    const id = String(body.id || '').trim();
    if (!id) return res.status(400).json({ ok: false, error: 'Missing suggestion id' });
    MEM_V812.suggestionDoneById[id] = Boolean(body.done);
    return res.json({ ok: true, id, done: MEM_V812.suggestionDoneById[id] });
  });
}

module.exports = {
  GBP_PROFILES_V812,
  INITIAL_REVIEWS_V812,
  GBP_KEYWORDS_V812,
  DM_BRANCHES_166_V812,
  getLiveReviewsV812,
  mountV812GbpRoutes
};
