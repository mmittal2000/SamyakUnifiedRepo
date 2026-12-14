'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.15 (Gate 134) — TWO HARD PRIVACY FIREWALLS
 * + 🦚 ASK KANHA 3-COMPANION PLAYFUL CHILD VOICE (GEMINI 2.5 FLASH TTS)
 * ============================================================================
 * 1. Privacy Firewall 1 (HO-Only Terminology):
 *    - Strictly FORBIDS "Brand Owned", "Brand-Owned", "Partner", "Partner Center",
 *      "Arpita's", "Arpita" (ownership tag), "JV", "Joint Venture" anywhere visible
 *      or audible outside CMD, Admins, HR, and HO / Corporate Office — AND redacts
 *      automatically for CMD in View As!
 * 2. Privacy Firewall 2 (CMD-Only Branch Counts):
 *    - Strictly NEVER shows any branch count (27, 28, 34, 93, 160, (160), 74/93,
 *      (34), (27)) to anyone except CMD (mmittal2000@gmail.com) NOT in View As!
 * 3. Playful Natkhat Child Voice (`/api/v12115/companion/speak`):
 *    - Gemini 2.5 Flash TTS -> Google Cloud Chirp 3 HD -> Neural2 (en-IN / hi-IN)
 *    - Never robotic/chipmunk, never browser speechSynthesis, never Romanized Hinglish.
 *    - Text normalizer (strips arrows/pipes/emojis, expands ₹ amounts in Indian words,
 *      expands P&L -> "P and L").
 *    - SHA-256 RAM + /tmp disk cache (< 50ms repeat plays, ₹0 repeat cost).
 * ============================================================================
 */

const crypto = require('crypto');
const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');

const CMD_EMAIL = 'mmittal2000@gmail.com';
const CACHE_DIR_V12115 = '/tmp/samyak_kanha_tts_cache_v12115';
const TTS_MEM_CACHE_V12115 = new Map();
const MAX_TTS_MEM_CACHE = 250;

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

// ----------------------------------------------------------------------------
// 1. TWO HARD PRIVACY FIREWALLS (SERVER + VOICE + VIEW-AS)
// ----------------------------------------------------------------------------
function resolvePrivacyViewerFlagsV12115(req, samyakV700) {
  const q = (req && req.query) || {};
  const b = (req && req.body) || {};
  const h = (req && req.headers) || {};
  const email = cleanLow(q.email || b.email || h['x-samyak-user'] || '');
  const realEmail = cleanLow(q.realEmail || b.realEmail || h['x-samyak-real-user'] || email);
  const viewAsRole = cleanStr(q.viewAsRole || q.viewAs || b.viewAsRole || b.viewAs || h['x-samyak-view-as-role'] || '');
  const previewEmail = cleanLow(q.previewEmail || q.viewAsEmail || b.previewEmail || b.viewAsEmail || '');

  const isViewAs = Boolean(
    (viewAsRole && !/^(cmd|owner|superadmin|mm_owner)$/i.test(viewAsRole)) ||
    (previewEmail && realEmail && previewEmail !== realEmail) ||
    (email && realEmail && email !== realEmail)
  );

  let viewer = null;
  if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function') {
    try { viewer = samyakV700.classifyViewerAccessV700(email || realEmail, viewAsRole, realEmail); } catch (_e) {}
  }

  const isRealCmdNotViewAs = Boolean(!isViewAs && realEmail === CMD_EMAIL && (!email || email === CMD_EMAIL));
  const roleStr = cleanLow((viewer && viewer.role) || viewAsRole || '');
  const isBranchFrontlineRole = /\b(counselor|counsellor|faculty|teacher|partner|franchise)\b/i.test(roleStr);
  const allowedBrs = (viewer && Array.isArray(viewer.allowedBranches)) ? viewer.allowedBranches : [];
  const isHoBranch = !isBranchFrontlineRole && allowedBrs.some((br) => /corporate\s*office|head\s*office|\bho\b/i.test(String(br || '')));

  // Firewall 1: Only real CMD (not View As), Sub-Admin, HR, or non-frontline HO/Corporate Office may see ownership terminology
  const isHoTerminologyAllowed = Boolean(
    isRealCmdNotViewAs ||
    (!isViewAs && !isBranchFrontlineRole && (
      (viewer && (viewer.isSubAdmin || viewer.isHr || viewer.isHrHead || viewer.isAccounts || viewer.isAudit)) ||
      /\b(sub[\s-]?admin|admin|hr|head\s*office|corporate\s*office)\b/i.test(roleStr) ||
      isHoBranch
    ))
  );

  // Firewall 2: STRICTLY ONLY real CMD (mmittal2000@gmail.com) NOT in View As may see branch counts
  const isBranchCountsAllowed = isRealCmdNotViewAs;

  return {
    email,
    realEmail,
    viewAsRole,
    isViewAs,
    isRealCmdNotViewAs,
    isHoTerminologyAllowed,
    isBranchCountsAllowed
  };
}

function redactOwnershipTerminologyV12115(text) {
  if (typeof text !== 'string' || !text) return text;
  let out = text;
  out = out.replace(/\bCOMPANY\s+BRAND[\s-]+OWNED\b/gi, 'Samyak Network');
  out = out.replace(/\bBrand[\s-]+Owned\s+(?:Centers?|Branches|Hubs?)\b/gi, 'Samyak Branches');
  out = out.replace(/\bBrand[\s-]+Owned\b/gi, 'Branch');
  out = out.replace(/\bPartner\s*&\s*Franchise\b/gi, 'Samyak Network');
  out = out.replace(/\bPartners\s*&\s*Franchise\b/gi, 'Samyak Network');
  out = out.replace(/\bPartner\s+Centers?\b/gi, 'Center');
  out = out.replace(/\bPartner\s+Network\b/gi, 'Samyak Network');
  out = out.replace(/\bPartner\s+Branches\b/gi, 'Network Branches');
  out = out.replace(/\bMy\s+Partner\s+Center\b/gi, 'My Center');
  out = out.replace(/\bPartner\b/gi, 'Center');
  out = out.replace(/\bArpita(?:'s|’s)?\s*(?:4\s*)?(?:NCR\s*)?(?:JV\s*)?(?:centers?|branches)?\b/gi, 'Network Center');
  out = out.replace(/\bJoint\s+Ventures?\b/gi, 'Center');
  out = out.replace(/\bJV\b/g, 'Center');
  return out;
}

function redactBranchCountsV12115(text) {
  if (typeof text !== 'string' || !text) return text;
  let out = text;
  // Strip explicit branch/center/hub count phrases and parenthetical counts
  out = out.replace(/\(\s*(?:27|28|34|36|93|108|116|126|133|144|148|150\+?|160)\s*(?:Centers?|Branches|Hubs?|Active)?\s*\)/gi, '');
  out = out.replace(/\b(?:27|28|34|36|93|108|116|126|133|144|148|160)[\s-]+(?:Active[\s-]+)?(?:Brand[\s-]+Owned[\s-]+|Partner[\s-]+|Samyak[\s-]+)?(?:Centers?|Branches|Hubs?)\b/gi, 'Samyak Network');
  out = out.replace(/\b\d{1,3}\s*\/\s*(?:93|108|116|133|144|148|160)\s*(?:Active|Operating|Branches|Centers)?\b/gi, 'Network');
  out = out.replace(/\bAll\s+Authorized\s+Branches\s*\(\s*\d+\s*\)/gi, 'All Authorized Branches');
  out = out.replace(/\bAll\s+Network\s+Branches\s*\(\s*\d+\s*\)/gi, 'All Authorized Branches');
  out = out.replace(/\s{2,}/g, ' ').trim();
  return out;
}

function applyPrivacyFirewallsToTextV12115(text, flags) {
  if (typeof text !== 'string' || !text) return text;
  let out = text;
  if (!flags || !flags.isHoTerminologyAllowed) {
    out = redactOwnershipTerminologyV12115(out);
  }
  if (!flags || !flags.isBranchCountsAllowed) {
    out = redactBranchCountsV12115(out);
  }
  return out;
}

const SKIP_REDACT_KEYS_V12115 = new Set([
  'email', 'realEmail', 'branch', 'branchCode', 'branch_code', 'enrolmentId', 'enrollmentId',
  'certUid', 'formId', 'receiptNo', 'url', 'href', 'pdfUrl', 'websiteUrl', 'verifyUrl',
  'directDownloadUrl', 'token', 'id', 'key', 'code', 'slug', 'model', 'role', 'tab', 'subTab'
]);

function sanitizeDisplayPayloadV12115(obj, flags, depth = 0) {
  if (depth > 8 || obj == null) return obj;
  if (flags && flags.isHoTerminologyAllowed && flags.isBranchCountsAllowed) return obj;
  if (typeof obj === 'string') return applyPrivacyFirewallsToTextV12115(obj, flags);
  if (Array.isArray(obj)) return obj.map((v) => sanitizeDisplayPayloadV12115(v, flags, depth + 1));
  if (typeof obj === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      if (SKIP_REDACT_KEYS_V12115.has(k)) {
        out[k] = v;
      } else if (!flags.isBranchCountsAllowed && (k === 'centersCount' || k === 'activeBranchesCount' || k === 'totalBranches' || k === 'adminBranchCounts' || k === 'franchiseOperating' || k === 'franchiseAgreements' || k === 'networkCount')) {
        out[k] = null;
      } else {
        out[k] = sanitizeDisplayPayloadV12115(v, flags, depth + 1);
      }
    }
    return out;
  }
  return obj;
}

// ----------------------------------------------------------------------------
// 2. SPOKEN TEXT NORMALIZER (INDIAN NUMBERING WORDS + CLEAN CADENCE)
// ----------------------------------------------------------------------------
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function twoDigitsWords(n) {
  if (n < 20) return ONES[n];
  return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
}

function threeDigitsWords(n) {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  return (h ? ONES[h] + ' hundred' + (rem ? ' ' : '') : '') + (rem ? twoDigitsWords(rem) : '');
}

function indianNumberToWordsV12115(num) {
  const n = Math.floor(Math.abs(Number(num) || 0));
  if (n === 0) return 'zero';
  const parts = [];
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  if (crore) parts.push(`${indianNumberToWordsV12115(crore)} crore`);
  if (lakh) parts.push(`${twoDigitsWords(lakh)} lakh`);
  if (thousand) parts.push(`${twoDigitsWords(thousand)} thousand`);
  if (rest) parts.push(threeDigitsWords(rest));
  return parts.join(' ').trim();
}

function normalizeSpokenTextV12115(rawText, flags) {
  let s = applyPrivacyFirewallsToTextV12115(cleanStr(rawText), flags);
  if (!s) return '';
  // Expand ₹ amounts with Indian commas (e.g. ₹23,66,682 -> twenty three lakh sixty six thousand six hundred eighty two rupees)
  s = s.replace(/₹\s*([0-9][0-9,]*(?:\.[0-9]+)?)\s*([Ll])\b/g, (_m, numStr) => `${numStr.replace(/,/g, '')} lakh rupees`);
  s = s.replace(/₹\s*([0-9][0-9,]*(?:\.[0-9]+)?)\s*(?:Cr|cr)\b/g, (_m, numStr) => `${numStr.replace(/,/g, '')} crore rupees`);
  s = s.replace(/₹\s*([0-9][0-9,]*)/g, (_m, numStr) => {
    const val = parseInt(numStr.replace(/,/g, ''), 10);
    if (!Number.isFinite(val)) return numStr + ' rupees';
    return `${indianNumberToWordsV12115(val)} rupees`;
  });
  // Expand acronyms for crisp natural cadence
  s = s.replace(/\bP\s*&\s*L\b/gi, 'P and L');
  s = s.replace(/\bQ\s*&\s*A\b/gi, 'Q and A');
  s = s.replace(/\bSLA\b/g, 'S L A');
  s = s.replace(/\bKPI\b/g, 'K P I');
  s = s.replace(/\bEMI\b/g, 'E M I');
  s = s.replace(/\bGST\b/g, 'G S T');
  s = s.replace(/\bQR\b/g, 'Q R');
  s = s.replace(/\bPDF\b/g, 'P D F');
  // Strip visual separators, markdown, and emojis
  s = s.replace(/[→←↑↓↔·•|★☆✓✔✕✖▪▸▾▲▼]+/g, ', ');
  s = s.replace(/[*_`~#<>[\]{}]/g, ' ');
  s = s.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/gu, ' ');
  s = s.replace(/\s*,\s*,+/g, ', ').replace(/\s+/g, ' ').trim();
  return s.slice(0, 650);
}

// ----------------------------------------------------------------------------
// 3. GEMINI 2.5 FLASH TTS -> CHIRP 3 HD -> NEURAL2 + SHA-256 CACHE
// ----------------------------------------------------------------------------
const COMPANION_VOICES_V12115 = {
  kanha: {
    name: 'Kanha',
    geminiVoice: 'Leda',
    chirpVoiceEn: 'en-IN-Chirp3-HD-Leda',
    chirpVoiceHi: 'hi-IN-Chirp3-HD-Leda',
    neural2En: 'en-IN-Neural2-A',
    neural2Hi: 'hi-IN-Neural2-A',
    stylePrompt: 'Adorable, cheerful, playful 7-year-old Indian child (little Kanha) speaking in warm, sweet, everyday natural Hinglish (friendly Indian mix of Hindi and simple English, lightly natkhat affectionate andaaz) — never robotic, never overly formal shuddh Hindi, never chipmunk-pitched.'
  },
  hanuman: {
    name: 'Bal Hanuman',
    geminiVoice: 'Puck',
    chirpVoiceEn: 'en-IN-Chirp3-HD-Puck',
    chirpVoiceHi: 'hi-IN-Chirp3-HD-Puck',
    neural2En: 'en-IN-Neural2-B',
    neural2Hi: 'hi-IN-Neural2-B',
    stylePrompt: 'Bright, enthusiastic, fearless playful 7-year-old Indian child (little Bal Hanuman / Maruti) with warm encouraging energy and crystal-clear natural Indian cadence in English or natural everyday Devanagari Hindi — never robotic or chipmunk-pitched.'
  },
  ganesh: {
    name: 'Bal Ganesh',
    geminiVoice: 'Aoede',
    chirpVoiceEn: 'en-IN-Chirp3-HD-Aoede',
    chirpVoiceHi: 'hi-IN-Chirp3-HD-Aoede',
    neural2En: 'en-IN-Neural2-A',
    neural2Hi: 'hi-IN-Neural2-A',
    stylePrompt: 'Sweet, clever, joyful 7-year-old Indian child (little Bal Ganesh / Gannu) with a warm, calm, friendly smile in the voice and crystal-clear natural Indian cadence in English or natural everyday Devanagari Hindi — never robotic or chipmunk-pitched.'
  }
};

let _cachedGcpMetaTok = { tok: '', exp: 0 };
function fetchGcpMetadataTokenV12115() {
  if (_cachedGcpMetaTok.tok && Date.now() < _cachedGcpMetaTok.exp) {
    return Promise.resolve(_cachedGcpMetaTok.tok);
  }
  return new Promise((resolve) => {
    const req = http.get(
      {
        host: 'metadata.google.internal',
        path: '/computeMetadata/v1/instance/service-accounts/default/token',
        headers: { 'Metadata-Flavor': 'Google' },
        timeout: 1200
      },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            const j = JSON.parse(data);
            if (j && j.access_token) {
              _cachedGcpMetaTok = { tok: j.access_token, exp: Date.now() + Math.max(60, (j.expires_in || 600) - 60) * 1000 };
              return resolve(j.access_token);
            }
          } catch (_e) {}
          resolve('');
        });
      }
    );
    req.on('error', () => resolve(''));
    req.on('timeout', () => { try { req.destroy(); } catch (_e) {} resolve(''); });
  });
}

function httpsPostJsonV12115(urlStr, headers, bodyObj, timeoutMs = 4500) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const body = JSON.stringify(bodyObj);
    const req = https.request(
      {
        hostname: u.hostname,
        path: u.pathname + u.search,
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }, headers),
        timeout: timeoutMs
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          try { resolve({ status: res.statusCode, body: JSON.parse(raw) }); }
          catch (_e) { resolve({ status: res.statusCode, body: null }); }
        });
      }
    );
    req.on('error', reject);
    req.on('timeout', () => { try { req.destroy(); } catch (_e) {} reject(new Error('timeout')); });
    req.write(body);
    req.end();
  });
}

function buildGentleFluteChimeWavV12115() {
  // Clean 24kHz 16-bit mono WAV gentle 3-note Raga Bhupali bansuri chime (offline/local test fallback)
  const sr = 24000;
  const durSec = 0.72;
  const numSamples = Math.floor(sr * durSec);
  const pcm = Buffer.alloc(numSamples * 2);
  const notes = [523.25, 587.33, 659.25]; // C5 -> D5 -> E5 (Sa Re Ga)
  for (let i = 0; i < numSamples; i++) {
    const t = i / sr;
    const idx = Math.min(notes.length - 1, Math.floor(t / 0.24));
    const nt = t - idx * 0.24;
    const env = Math.sin(Math.min(1, nt / 0.24) * Math.PI) * Math.exp(-nt * 2.2);
    const freq = notes[idx];
    const s = (Math.sin(2 * Math.PI * freq * t) * 0.72 + Math.sin(2 * Math.PI * freq * 2 * t) * 0.14) * env * 0.28;
    pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(s * 32767))), i * 2);
  }
  const hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0);
  hdr.writeUInt32LE(36 + pcm.length, 4);
  hdr.write('WAVE', 8);
  hdr.write('fmt ', 12);
  hdr.writeUInt32LE(16, 16);
  hdr.writeUInt16LE(1, 20);
  hdr.writeUInt16LE(1, 22);
  hdr.writeUInt32LE(sr, 24);
  hdr.writeUInt32LE(sr * 2, 28);
  hdr.writeUInt16LE(2, 32);
  hdr.writeUInt16LE(16, 34);
  hdr.write('data', 36);
  hdr.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([hdr, pcm]);
}

function wrapLinear16AsWavIfNeeded(buf) {
  if (buf.length >= 4 && buf.slice(0, 4).toString('ascii') === 'RIFF') return buf;
  const sr = 24000;
  const hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0);
  hdr.writeUInt32LE(36 + buf.length, 4);
  hdr.write('WAVE', 8);
  hdr.write('fmt ', 12);
  hdr.writeUInt32LE(16, 16);
  hdr.writeUInt16LE(1, 20);
  hdr.writeUInt16LE(1, 22);
  hdr.writeUInt32LE(sr, 24);
  hdr.writeUInt32LE(sr * 2, 28);
  hdr.writeUInt16LE(2, 32);
  hdr.writeUInt16LE(16, 34);
  hdr.write('data', 36);
  hdr.writeUInt32LE(buf.length, 40);
  return Buffer.concat([hdr, buf]);
}

async function synthesizeKanhaCompanionAudioV12115({ text, companion = 'kanha', lang = 'auto', flags = null }) {
  const cKey = COMPANION_VOICES_V12115[cleanLow(companion)] ? cleanLow(companion) : 'kanha';
  const profile = COMPANION_VOICES_V12115[cKey];
  const spokenText = normalizeSpokenTextV12115(text || 'Radhe Radhe! How can I help you today?', flags);
  const hasDevanagari = /[\u0900-\u097F]/.test(spokenText);
  const langCode = (lang === 'hi' || lang === 'hi-IN' || (lang === 'auto' && hasDevanagari)) ? 'hi-IN' : 'en-IN';

  const hash = crypto.createHash('sha256').update(`${cKey}|${langCode}|${spokenText}`).digest('hex').slice(0, 28);
  if (TTS_MEM_CACHE_V12115.has(hash)) {
    const hit = TTS_MEM_CACHE_V12115.get(hash);
    return { ...hit, cacheHit: true };
  }
  const diskPath = path.join(CACHE_DIR_V12115, `${hash}.wav`);
  try {
    if (fs.existsSync(diskPath)) {
      const buf = fs.readFileSync(diskPath);
      const entry = { audioBuffer: buf, mimeType: 'audio/wav', engine: 'disk-cache-gemini-tts', spokenText, companion: cKey, langCode };
      TTS_MEM_CACHE_V12115.set(hash, entry);
      return { ...entry, cacheHit: true };
    }
  } catch (_eDiskR) {}

  const gcpTok = await fetchGcpMetadataTokenV12115();
  const projId = process.env.GOOGLE_CLOUD_PROJECT || process.env.GCLOUD_PROJECT || 'samyak-one-portal';
  let audioBuffer = null;
  let engineUsed = 'gentle-bansuri-fallback';

  if (gcpTok) {
    const hdrs = { Authorization: `Bearer ${gcpTok}`, 'x-goog-user-project': projId };
    // Tier 1: Gemini 2.5 Flash TTS with playful 7-year-old child style direction
    try {
      const r1 = await httpsPostJsonV12115(
        'https://texttospeech.googleapis.com/v1/text:synthesize',
        hdrs,
        {
          input: { text: spokenText, prompt: profile.stylePrompt },
          voice: { languageCode: langCode, name: profile.geminiVoice, modelName: 'gemini-2.5-flash-tts' },
          audioConfig: { audioEncoding: 'LINEAR16', sampleRateHertz: 24000, speakingRate: 1.06 }
        },
        4800
      );
      if (r1.status === 200 && r1.body && r1.body.audioContent) {
        audioBuffer = wrapLinear16AsWavIfNeeded(Buffer.from(r1.body.audioContent, 'base64'));
        engineUsed = `gemini-2.5-flash-tts (${profile.geminiVoice})`;
      }
    } catch (_e1) {}

    // Tier 2: Google Cloud Chirp 3 HD fallback
    if (!audioBuffer) {
      const chirpName = langCode === 'hi-IN' ? profile.chirpVoiceHi : profile.chirpVoiceEn;
      try {
        const r2 = await httpsPostJsonV12115(
          'https://texttospeech.googleapis.com/v1/text:synthesize',
          hdrs,
          {
            input: { text: spokenText },
            voice: { languageCode: langCode, name: chirpName },
            audioConfig: { audioEncoding: 'LINEAR16', sampleRateHertz: 24000, speakingRate: 1.06 }
          },
          4200
        );
        if (r2.status === 200 && r2.body && r2.body.audioContent) {
          audioBuffer = wrapLinear16AsWavIfNeeded(Buffer.from(r2.body.audioContent, 'base64'));
          engineUsed = `chirp3-hd (${chirpName})`;
        }
      } catch (_e2) {}
    }

    // Tier 3: Google Cloud Neural2 Indian HD fallback
    if (!audioBuffer) {
      const n2Name = langCode === 'hi-IN' ? profile.neural2Hi : profile.neural2En;
      try {
        const r3 = await httpsPostJsonV12115(
          'https://texttospeech.googleapis.com/v1/text:synthesize',
          hdrs,
          {
            input: { text: spokenText },
            voice: { languageCode: langCode, name: n2Name },
            audioConfig: { audioEncoding: 'LINEAR16', sampleRateHertz: 24000, speakingRate: 1.06, pitch: 2.0 }
          },
          3800
        );
        if (r3.status === 200 && r3.body && r3.body.audioContent) {
          audioBuffer = wrapLinear16AsWavIfNeeded(Buffer.from(r3.body.audioContent, 'base64'));
          engineUsed = `neural2-hd (${n2Name})`;
        }
      } catch (_e3) {}
    }
  }

  if (!audioBuffer) {
    audioBuffer = buildGentleFluteChimeWavV12115();
  }

  const entry = { audioBuffer, mimeType: 'audio/wav', engine: engineUsed, spokenText, companion: cKey, langCode };
  if (TTS_MEM_CACHE_V12115.size >= MAX_TTS_MEM_CACHE) {
    const firstKey = TTS_MEM_CACHE_V12115.keys().next().value;
    if (firstKey) TTS_MEM_CACHE_V12115.delete(firstKey);
  }
  TTS_MEM_CACHE_V12115.set(hash, entry);
  try {
    if (!fs.existsSync(CACHE_DIR_V12115)) fs.mkdirSync(CACHE_DIR_V12115, { recursive: true });
    fs.writeFileSync(diskPath, audioBuffer);
  } catch (_eDiskW) {}
  return { ...entry, cacheHit: false };
}

function mountV12115PrivacyFirewallAndKanhaRoutes(app, deps = {}) {
  const samyakV700 = deps.samyakV700 || null;

  // Global Privacy Firewall Middleware for display API endpoints
  const FIREWALL_PATHS = new Set([
    '/api/v70/bootstrap',
    '/api/v1063/my-today',
    '/api/v1110/brain/brief',
    '/api/v12113/muse/diagnose',
    '/api/v1049/help/ask-buddy'
  ]);
  app.use((req, res, next) => {
    if (!FIREWALL_PATHS.has(req.path)) return next();
    const flags = resolvePrivacyViewerFlagsV12115(req, samyakV700);
    if (flags.isHoTerminologyAllowed && flags.isBranchCountsAllowed) return next();
    const origJson = res.json.bind(res);
    res.json = function (payload) {
      try {
        const cleanPayload = sanitizeDisplayPayloadV12115(payload, flags);
        if (cleanPayload && typeof cleanPayload === 'object') {
          cleanPayload._privacyFirewallV12115 = {
            hoTerminologyAllowed: flags.isHoTerminologyAllowed,
            branchCountsAllowed: flags.isBranchCountsAllowed
          };
        }
        return origJson(cleanPayload);
      } catch (_eSan) {
        return origJson(payload);
      }
    };
    return next();
  });

  // Companion Speak Endpoint (POST + GET) — returns raw audio/wav (or JSON if ?format=json)
  const handleSpeak = async (req, res) => {
    const q = req.query || {};
    const b = req.body || {};
    const text = cleanStr(b.text || q.text || 'Radhe Radhe! How can I help you today?');
    const companion = cleanLow(b.companion || q.companion || 'kanha');
    const lang = cleanStr(b.lang || q.lang || 'auto');
    const wantJson = cleanLow(q.format || b.format) === 'json';
    const flags = resolvePrivacyViewerFlagsV12115(req, samyakV700);

    try {
      const out = await synthesizeKanhaCompanionAudioV12115({ text, companion, lang, flags });
      res.setHeader('X-Samyak-TTS-Engine', out.engine);
      res.setHeader('X-Samyak-TTS-Cache', out.cacheHit ? 'HIT' : 'MISS');
      res.setHeader('X-Samyak-Companion', out.companion);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      if (wantJson) {
        return res.status(200).json({
          ok: true,
          companion: out.companion,
          engine: out.engine,
          cacheHit: out.cacheHit,
          langCode: out.langCode,
          spokenText: out.spokenText,
          mimeType: out.mimeType,
          audioBase64: out.audioBuffer.toString('base64')
        });
      }
      res.setHeader('Content-Type', out.mimeType);
      return res.status(200).send(out.audioBuffer);
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  };

  app.post('/api/v12115/companion/speak', handleSpeak);
  app.get('/api/v12115/companion/speak', handleSpeak);

  // v12.1.17: MediaRecorder Server Gemini STT Fallback (Hinglish transcription when Web Speech API is unavailable)
  app.post('/api/v12115/companion/stt', async (req, res) => {
    const b = req.body || {};
    const audioBase64 = cleanStr(b.audioBase64 || b.audio || '');
    const mimeType = cleanStr(b.mimeType || 'audio/webm');
    if (!audioBase64 || audioBase64.length < 24) {
      return res.status(400).json({ ok: false, error: 'Missing audioBase64 payload for STT.' });
    }
    const apiKey = cleanStr(process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || '');
    if (!apiKey) {
      return res.status(200).json({ ok: true, transcript: '', provider: 'offline-fallback', note: 'Configure GEMINI_API_KEY for server STT fallback.' });
    }
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
      const resp = await httpsPostJsonV12115(url, {}, {
        contents: [{
          parts: [
            { text: 'Transcribe this Indian staff voice query cleanly into natural Hinglish (Roman script, concise, exact numbers/enrollment IDs). Return ONLY the transcript text.' },
            { inlineData: { mimeType, data: audioBase64.replace(/^data:[^;]+;base64,/, '') } }
          ]
        }]
      }, 9000);
      const parts = resp && resp.body && resp.body.candidates && resp.body.candidates[0] && resp.body.candidates[0].content && resp.body.candidates[0].content.parts;
      const transcript = Array.isArray(parts) ? parts.map((p) => cleanStr(p.text)).filter(Boolean).join(' ').trim() : '';
      return res.status(200).json({ ok: true, transcript, provider: 'gemini-2.5-flash-stt' });
    } catch (err) {
      return res.status(200).json({ ok: false, transcript: '', error: String(err && err.message || err) });
    }
  });

  // =========================================================================
  // v12.1.18 (Gate 137) — PART 5: 🦚 ASK KANHA LIVE HINGLISH ANALYTICS Q&A
  // =========================================================================
  const handleKanhaAsk = async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    const q = (req && req.query) || {};
    const b = (req && req.body) || {};
    const question = cleanStr(b.question || b.query || b.q || q.q || q.question || '');
    if (!question) {
      return res.status(400).json({ ok: false, error: 'Please ask a question in Hinglish or English.' });
    }
    const flags = resolvePrivacyViewerFlagsV12115(req, samyakV700);
    const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
    const pool = getPool();
    const low = question.toLowerCase();

    // Resolve viewer branch & role cleanly
    let viewer = null;
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function' && (flags.email || flags.realEmail)) {
      try { viewer = samyakV700.classifyViewerAccessV700(flags.email || flags.realEmail, flags.viewAsRole, flags.realEmail); } catch (_e) {}
    }
    const roleStr = cleanStr(flags.viewAsRole || (viewer && viewer.role) || (flags.isRealCmdNotViewAs ? 'CMD' : 'COUNSELOR')).toUpperCase();
    const primaryBranch = cleanStr((viewer && (viewer.primaryBranch || (Array.isArray(viewer.allowedBranches) && viewer.allowedBranches[0]))) || '');
    const brLow = cleanLow(primaryBranch);
    const isAllScope = Boolean(flags.isRealCmdNotViewAs || (!flags.isViewAs && /sub_?admin|accounts/i.test(roleStr)));

    const istNow = new Date(Date.now() + 19800000);
    const todayYmd = istNow.toISOString().slice(0, 10);
    const monthPrefix = todayYmd.slice(0, 7);
    const fmtRs = (n) => `₹${Math.round(Number(n || 0)).toLocaleString('en-IN')}`;

    let intent = 'LIVE_SUMMARY';
    let hinglishReply = '';
    let metrics = {};
    let action = { label: '🏠 Home Pulse Dekhein', tab: 'HOME', subTab: 'DEFAULT' };
    let directAction = null;

    // v12.1.21 (Gate 138C): <5ms Direct Portal Action & 3-Layer Privacy Firewall Check (Zero 2-Question Quizzes!)
    try {
      const kanhaLiveV12121 = require('./samyak_v12121_kanha_live_ws_engine');
      const fastHit = kanhaLiveV12121.classifyDirectPortalActionV12121(question, flags);
      if (fastHit) {
        const allowRadheFast = Boolean(b.isFirstTurn === true || Number(b.turnNumber) === 1);
        let safeFastReply = kanhaLiveV12121.applyFullKanhaPrivacyFirewallV12121(fastHit.reply, flags);
        if (!allowRadheFast) safeFastReply = String(safeFastReply || '').replace(/^\s*Radhe\s+Radhe[,!.\s🙏-]*/i, '').trim() || safeFastReply;
        const fastPayload = kanhaLiveV12121.sanitizeKanhaPayloadV12121({
          ok: true,
          version: 'v12.1.21',
          language: 'hinglish',
          intent: fastHit.intent,
          privacyBlocked: Boolean(fastHit.blockedByPrivacyFirewall),
          reply: safeFastReply,
          answer: safeFastReply,
          directAction: fastHit.tool ? { tool: fastHit.tool, args: fastHit.args } : null,
          metrics: {},
          action: fastHit.tool === 'navigate_tab'
            ? { label: fastHit.args.label || fastHit.args.tab, tab: fastHit.args.tab, subTab: fastHit.args.subTab || '' }
            : (fastHit.tool === 'open_form'
              ? { label: `Open ${fastHit.args.formId}`, formId: fastHit.args.formId, tab: 'STUDENTS', subTab: 'ALL_FORMS' }
              : action),
          actions: []
        }, flags);
        return res.status(200).json(fastPayload);
      }
    } catch (_eFast12121) {}

    try {
      // Intent 1: Anti-bluff alerts (CMD / Authorized Managers only)
      if (/anti[- ]?bluff|bluff|fake\s*call|copy[- ]?paste|ghost\s*batch/i.test(low)) {
        intent = 'ANTI_BLUFF_ALERTS';
        if (!flags.isRealCmdNotViewAs && !(!flags.isViewAs && /sub_?admin|hr|manager/i.test(roleStr))) {
          hinglishReply = 'Namaste! Anti-Bluff review alerts sirf CMD aur authorized HO Managers ke liye restricted hain. Aap apne Green Benchmark tasks par focus kar sakte hain!';
          action = { label: '✅ Mere Tasks Dekhein', tab: 'HOME', subTab: 'TASKS' };
        } else {
          const abMod = deps.samyakV1170Accountability || require('./samyak_v1170_accountability_antibluff_trends_engine');
          const abRes = await abMod.runLiveAntiBluffDetectionV12118(pool, deps);
          const openCnt = Number((abRes && abRes.openCount) || 0);
          const topAlert = abRes && Array.isArray(abRes.alerts) && abRes.alerts[0];
          metrics = { openAlerts: openCnt, totalAlerts: Number((abRes && abRes.total) || 0) };
          hinglishReply = openCnt > 0
            ? `Radhe Radhe! Abhi ${openCnt} live Anti-Bluff alert${openCnt > 1 ? 's' : ''} review ke liye open hain${topAlert ? ` — sabse pehla: ${topAlert.signal_label} (${topAlert.branch})` : ''}. Neeche click karke ek tap mein review ya gentle coaching nudge bhej sakte hain!`
            : `Radhe Radhe! Shabash — abhi 0 open Anti-Bluff alerts hain. Sabhi live lead follow-ups aur batch logs clean dikh rahe hain!`;
          action = { label: '🕵️ Anti-Bluff Desk Kholein', fn: 'openAntiBluffWorkspaceV1170', tab: 'ADMIN', subTab: 'STAFF_HR' };
        }
      }
      // Intent 2: Green Benchmark / Efficiency
      else if (/green\s*benchmark|benchmark|efficiency|green\s*hone|kya\s*karoo?n|kya\s*karu/i.test(low)) {
        intent = 'GREEN_BENCHMARK';
        const brainMod = deps.samyakV1110Brain || require('./samyak_v1110_samyak_brain_mv_engine');
        const eff = await brainMod.computeEfficiencyBenchmarkV12118(pool, {
          email: flags.email || flags.realEmail || 'staff@samyakinfotech.com',
          role: roleStr,
          isCmd: flags.isRealCmdNotViewAs,
          canViewAllBranches: isAllScope,
          primaryBranch
        }, deps);
        metrics = { userScorePct: eff.userScorePct, greenTargetPct: eff.greenTargetPct, redCount: eff.redCount, amberCount: eff.amberCount };
        hinglishReply = eff.userScorePct >= eff.greenTargetPct
          ? `Radhe Radhe! Bahut badhiya — aapka 7-day efficiency score ${eff.userScorePct}% hai, jo 7-Day Green Benchmark (${eff.greenTargetPct}%) se upar hai! Isi momentum ko banaye rakhein.`
          : `Radhe Radhe! Aapka live efficiency score abhi ${eff.userScorePct}% hai aur 7-Day Green Benchmark ${eff.greenTargetPct}% par hai. Green hone ke liye ${eff.nextActionLabel} — bas upar ya neeche click karein!`;
        action = { label: '🎯 Pending Tasks Clear Karein', fn: 'openTickTickTasksV1213', tab: eff.targetTab || 'HOME', subTab: eff.targetSubTab || 'TASKS' };
      }
      // Intent 3: Today's Collection ("Aaj kitna collection hua?")
      else if (/\b(aaj|today|todays)\b.*(collect|fee|paisa|revenue|kamai|hua|receipt|admission)|collection.*(aaj|today)/i.test(low)) {
        intent = 'TODAY_COLLECTION';
        let todayRs = 0;
        let todayCnt = 0;
        if (pool && typeof pool.query === 'function') {
          const tQ = await pool.query(`
            SELECT COALESCE(SUM(amount), 0)::bigint AS tot_rs, COUNT(*)::int AS cnt
            FROM fee_receipts
            WHERE amount > 0
              AND COALESCE(student_name,'') !~* '(sanity|probe|dry\\s*check|dry\\s*run|auto\\s*probe)'
              AND COALESCE(receipt_no,'') !~* '^(FEE-|SH1046-|SH1047-|PGADM-)'
              AND COALESCE(payload_json->>'voided','false') <> 'true'
              AND COALESCE(NULLIF(SUBSTRING(submitted_date_ist,1,10),''), TO_CHAR(COALESCE(receipt_date::timestamptz, created_at) AT TIME ZONE 'Asia/Kolkata','YYYY-MM-DD')) = $1
              AND ($2::boolean = TRUE OR ($3 <> '' AND LOWER(COALESCE(NULLIF(branch_label,''), branch_code, '')) LIKE ('%' || $3 || '%')))
          `, [todayYmd, isAllScope, brLow]).catch(() => ({ rows: [{}] }));
          todayRs = Number((tQ.rows && tQ.rows[0] && tQ.rows[0].tot_rs) || 0);
          todayCnt = Number((tQ.rows && tQ.rows[0] && tQ.rows[0].cnt) || 0);
        }
        metrics = { todayYmd, todayCollectionRs: todayRs, todayReceiptsCount: todayCnt };
        const scopeName = isAllScope ? 'live network' : (primaryBranch || 'aapke center');
        hinglishReply = todayRs > 0
          ? `Radhe Radhe! Aaj (${todayYmd}) ${scopeName} par total ${fmtRs(todayRs)} collection hua hai (${todayCnt} verified receipts ke saath). Bahut badhiya raftaar hai — detail dekhne ke liye neeche click karein!`
          : `Radhe Radhe! Aaj (${todayYmd}) abhi tak ${scopeName} par ${fmtRs(0)} receipt log hui hai (${todayCnt} entries). Naya Admission ya Due Fee entry log karne ke liye neeche button dabayein!`;
        action = { label: '💵 Fees & Receipts Dekhein', tab: 'STUDENTS', subTab: 'CASH_HISAB' };
      }
      // Intent 4: Monthly Collection / Target Remaining ("Is mahine ka collection / target kitna bacha?")
      else if (/\b(mahine|month|mtd|target|bacha|remaining|kitna\s*collection)\b/i.test(low)) {
        intent = 'MTD_COLLECTION_TARGET';
        const truthH = require('./samyak_v1212_brand_owned_truth_helper');
        let mtdRs = 0;
        let targetRs = 8220000;
        if (pool && typeof pool.query === 'function') {
          if (isAllScope) {
            const pgT = await truthH.queryDirectPostgresDashboardTruthV1212(pool, { monthPrefix, upToYmd: todayYmd }).catch(() => null);
            if (pgT && pgT.ok && pgT.brandOwned) {
              mtdRs = Number(pgT.brandOwned.collectedRs || 0);
              targetRs = Number(pgT.brandOwned.monthlyBenchmarkRs || 8220000);
            }
          } else {
            const bmk = truthH.getCanonicalBenchmarkRsV1212 ? truthH.getCanonicalBenchmarkRsV1212(primaryBranch) : 0;
            targetRs = bmk > 0 ? bmk : 300000;
            const mQ = await pool.query(`
              SELECT COALESCE(SUM(amount), 0)::bigint AS tot_rs
              FROM fee_receipts
              WHERE amount > 0
                AND COALESCE(student_name,'') !~* '(sanity|probe|dry\\s*check|dry\\s*run)'
                AND COALESCE(payload_json->>'voided','false') <> 'true'
                AND COALESCE(NULLIF(SUBSTRING(submitted_date_ist,1,7),''), TO_CHAR(COALESCE(receipt_date::timestamptz, created_at) AT TIME ZONE 'Asia/Kolkata','YYYY-MM')) = $1
                AND ($2 <> '' AND LOWER(COALESCE(NULLIF(branch_label,''), branch_code, '')) LIKE ('%' || $2 || '%'))
            `, [monthPrefix, brLow]).catch(() => ({ rows: [{}] }));
            mtdRs = Number((mQ.rows && mQ.rows[0] && mQ.rows[0].tot_rs) || 0);
          }
        }
        const remainingRs = Math.max(0, targetRs - mtdRs);
        const pct = targetRs > 0 ? Math.round((mtdRs / targetRs) * 100) : 0;
        metrics = { monthPrefix, mtdCollectionRs: mtdRs, targetRs, remainingRs, attainmentPct: pct };
        hinglishReply = `Radhe Radhe! Is mahine (${monthPrefix}) abhi tak ${fmtRs(mtdRs)} collect hua hai, jo monthly target (${fmtRs(targetRs)}) ka ${pct}% hai. Target poora karne ke liye ${fmtRs(remainingRs)} aur baaki hai — 5-Horizon Trends mein daily pace dekhein!`;
        action = { label: '📈 5-Horizon Trends Dekhein', fn: 'openCmdAccountabilityTrendsV1170', tab: 'ADMIN', subTab: 'STAFF_HR' };
      }
      // Intent 5: Single-student Enrollment ID Canonical Fee Ledger Lookup (v12.1.19 P0 SSOT)
      else if (/\b\d{4}\s*-\s*\d{4,6}\b/.test(question)) {
        intent = 'STUDENT_FEE_LEDGER_LOOKUP';
        const mEid = question.match(/\b(\d{4}\s*-\s*\d{4,6})\b/);
        const studentLedgerV12119 = require('./samyak_v12119_canonical_student_fee_ledger_engine');
        const normEid = studentLedgerV12119.normalizeEnrollmentIdV12119(mEid ? mEid[1] : '');
        const ledg = (pool && normEid) ? await studentLedgerV12119.getCanonicalStudentFeeByIdV12119(pool, normEid).catch(() => null) : null;
        if (ledg) {
          const allowedBranch = isAllScope || (brLow && cleanLow(ledg.branch).includes(brLow));
          if (!allowedBranch) {
            metrics = { enrollmentId: normEid, forbidden: true };
            hinglishReply = `Radhe Radhe! Student ${normEid} doosri branch se belong karta hai — RBAC scope ke kaaran details aapke account mein restricted hain.`;
            action = { label: '🎓 Student 360° Dekhein', tab: 'STUDENTS', subTab: 'DIRECTORY' };
          } else {
            metrics = {
              enrollmentId: ledg.enrolmentId,
              studentName: ledg.studentName,
              branch: ledg.branch,
              totalFeeRs: ledg.totalFeeRs,
              feesPaidRs: ledg.feesPaidRs,
              balanceDueRs: ledg.balanceDueRs,
              canonicalSource: 'v_canonical_student_fee_ledger'
            };
            hinglishReply = `Radhe Radhe! ${ledg.studentName} (${ledg.enrolmentId}, ${ledg.branch}) ka live Canonical Fee Ledger: Total Fee ${fmtRs(ledg.totalFeeRs)}, Paid ${fmtRs(ledg.feesPaidRs)}, Balance Due ${fmtRs(ledg.balanceDueRs)}. ${ledg.balanceDueRs === 0 ? 'Fees 100% clear hain!' : 'Due Fee Form se installment collect kar sakte hain.'}`;
            action = { label: '🎓 Student 360° Kholein', tab: 'STUDENTS', subTab: 'DIRECTORY' };
          }
        } else {
          metrics = { enrollmentId: normEid, found: false };
          hinglishReply = `Radhe Radhe! Enrollment ID ${normEid} live canonical ledger mein nahi mila — kripya ID dobara check karein.`;
          action = { label: '🎓 Student 360° Search Karein', tab: 'STUDENTS', subTab: 'DIRECTORY' };
        }
      }
      // Intent 5B (v12.1.27): Unified Human AI Domain Knowledge Base (399 Courses, 164 Branches, 14 Forms, SOPs, Franchise Playbook, Pulse HR, No-Demo & Phone Separation)
      else if (/\b(no[\s-]*demo|demo\s*class|phone\s*number|helpline|contact\s*number|franchise\s*playbook|74138|9\.?105\.?106\.?105|nbfc|byloan|emi|hisab|samyak\s*pulse|kiosk|punch|how\s*many\s*courses|399|14\s*forms|operational\s*forms|sop|royalty|gst|sim\s*charge)\b/i.test(low)) {
        intent = 'UNIFIED_HUMAN_AI_DOMAIN_KB';
        if (/\b(no[\s-]*demo|demo\s*class)\b/i.test(low)) {
          hinglishReply = 'Samyak ki strict No-Demo Policy hai: kabhi free demo class promise na karein. Hamesha 1-on-1 Expert Career Counselling & Technical Team Consultation (8 AM–8 PM) book karein. Student queries ke liye sirf 9.105.106.105 share karein.';
          action = { label: '📚 Courses & Fees Kholein', tab: 'STUDENTS', subTab: 'COURSES_FEES' };
        } else if (/\b(franchise|74138|royalty|sim\s*charge)\b/i.test(low)) {
          hinglishReply = 'Franchise Playbook & Royalty SOP: Franchise enquiries ke liye strictly 74138.50777 aur 74138.10777 (Chat 10777) use karein — kabhi student number (9.105.106.105) mix na karein. Monthly Royalty formula (Franchise!R85): 11% of Monthly Revenue + 18% GST on Royalty + ₹354 SIM charge per active center.';
          action = { label: '🤝 Franchise Workspace', tab: 'FRANCHISE', subTab: 'FRANCHISE_LEADS_CRM' };
        } else if (/\b(samyak\s*pulse|punch|kiosk|attendance\s*sop|hr\s*sop|salary\s*slip)\b/i.test(low)) {
          hinglishReply = 'Samyak Pulse HRMS SOP: Staff Daily Punch (/?form=punch) aur Reception Kiosk (/?form=kiosk) live Selfie + GPS se chalte hain — Branch Wi-Fi strictly NOT mandatory hai (4G/5G par chalta hai). GPS/selfie fail hone par request HR Exception Approval Queue mein jati hai. Rakesh (HR) Brand-Owned onboarding & monthly finalize handle karte hain.';
          action = { label: '📍 Samyak Pulse Kholein', fn: 'openSamyakPulseAttendanceV1048', tab: 'HR' };
        } else if (/\b(nbfc|byloan|emi|hisab|receipt|utr|fee\s*sop)\b/i.test(low)) {
          hinglishReply = 'Admissions, Fees, Hisab & NBFC SOP: Brand-Owned admissions/dues ke liye Colored Physical Receipt + >=8 KB genuine scan upload mandatory hai. 0% EMI / ByLoan cases Accounts NBFC desk se reconcile hote hain. Saturday Hisab aur Custodian Cash-to-HO ₹0 variance par locked hain.';
          action = { label: '🏦 Accounts & Hisab', tab: 'ACCOUNTS' };
        } else {
          hinglishReply = 'Samyak Unified Domain Knowledge Base live hai: 399 Official Courses & Fees, 14 Operational Forms, No-Demo Policy (Expert Counselling & Technical Consultation only), Admissions/Fees/Hisab/NBFC SOPs, Samyak Pulse HRMS SOPs, aur strict Phone Separation (Student: 9.105.106.105 | Franchise: 74138.50777 & 74138.10777). Kisi bhi specific course ya module ka naam bolein, main turant khol doonga!';
          action = { label: '📚 Courses & Fees Catalog', tab: 'STUDENTS', subTab: 'COURSES_FEES' };
        }
      }
      // Intent 6: Strict Role-Wise Default Guidance (Stop Talking Admissions to Non-Counselors!)
      else {
        let v12127Mod = null;
        try { v12127Mod = require('./samyak_v12127_pulse_hrms_rbac_royalty_hardening_engine'); } catch (_eMod) {}
        const roleCtx = v12127Mod ? v12127Mod.resolveStrictRoleScopeV12127(viewer, req) : { scope: 'BRANCH_COUNSELOR', isCounselor: true };
        if (roleCtx.scope !== 'BRANCH_COUNSELOR') {
          intent = `ROLE_SCOPED_GUIDANCE_${roleCtx.scope}`;
          const ROLE_KANHA_GUIDANCE = {
            HR: {
              reply: 'Aapke HR & Samyak Pulse workspace mein aaj ke KPIs, Missing-Out Regularizations, Pending Onboarding (Brand-Owned), Shift/Leave approvals aur Dec-26 Payroll Finalize ready hain. Top-right "HR & Pulse Video Guide" se 6-chapter walkthrough bhi dekh sakte hain!',
              action: { label: '📍 Samyak Pulse HR Cockpit', fn: 'openSamyakPulseAttendanceV1048', tab: 'HR' }
            },
            ACCOUNTS_AUDIT: {
              reply: 'Accounts & Audit workspace ready hai: Payment Audit (future-dated receipt flags), Saturday Hisab, Custodian Cash-to-HO, aur Monthly Franchise Royalty Calculator (11% + 18% GST + ₹354 SIM) 1 click mein review karein.',
              action: { label: '🏦 Accounts & Audit Desk', tab: 'ACCOUNTS' }
            },
            FRANCHISE_B2B: {
              reply: 'Franchise B2B desk active hai: apni assigned B2B leads, Chat 10777 (+91 74138 10777), 30-day Franchise Onboarding aur Partner ROI Booklet follow-ups yahan manage karein. Hamesha 74138.50777 / 74138.10777 share karein.',
              action: { label: '🤝 Franchise B2B Pipeline', tab: 'FRANCHISE', subTab: 'FRANCHISE_LEADS_CRM' }
            },
            NEW_LEAD_TEAM: {
              reply: 'New Lead Team intake desk ready hai: fresh enquiries ko 10 minute ke andar introduce karke nearest Samyak branch mein route karein (strictly fresh intake & routing only; Student Helpline: 9.105.106.105, No-Demo Policy).',
              action: { label: '🔥 Fresh Lead Intake', tab: 'LEADS', subTab: 'QUEUE' }
            },
            HQ_OPS_TECH: {
              reply: 'HQ Ops & Tech workspace active hai: apne assigned HQ tasks, infrastructure/asset tickets, aur Custodian settlements track karein.',
              action: { label: '✅ HQ Tasks & Ops', tab: 'TASKS' }
            },
            HIRING: {
              reply: 'Hiring & TalentOS workspace active hai: open trainer/counselor requisitions, candidate screening aur interview pipeline review karein.',
              action: { label: '💼 Hiring Pipeline', tab: 'HIRING' }
            },
            DM: {
              reply: 'Digital Marketing Command Center active hai: GBP reviews, SEO coverage, aur campaign performance check karein.',
              action: { label: '📈 DM & GBP Hub', tab: 'DM' }
            },
            PARTNER_SUPPORT: {
              reply: 'Partner Support Desk active hai: Partner Support tickets, Non-Brand-Owned 1st-level Onboarding review aur Monthly Royalty status yahan track karein.',
              action: { label: '🤝 Partner Support & Tickets', tab: 'FRANCHISE' }
            },
            ADMIN_CMD: {
              reply: 'Admin Governance Hub active hai: Portal_Correction_Queue, Non-Brand-Owned Onboarding approvals/overrides, HQ escalations aur executive approvals 1 click mein action karein.',
              action: { label: '🛡️ Admin Approvals & Corrections', tab: 'TASKS' }
            }
          };
          const pickedRole = ROLE_KANHA_GUIDANCE[roleCtx.scope] || ROLE_KANHA_GUIDANCE.HQ_OPS_TECH;
          hinglishReply = pickedRole.reply;
          action = pickedRole.action;
          metrics = { roleScope: roleCtx.scope, domainKbUnified: true };
        } else {
          intent = 'PENDING_LEADS_AND_DUES';
          let hotLeads = 0;
          let openDueStudents = 0;
          let openDueRs = 0;
          if (pool && typeof pool.query === 'function') {
            const [lQ, dQ] = await Promise.all([
              pool.query(`
                SELECT COUNT(*)::int AS cnt
                FROM mumbai_leados_leads_v530
                WHERE COALESCE(is_canary, FALSE) = FALSE
                  AND (UPPER(COALESCE(bucket,''))='HOT' OR UPPER(COALESCE(stage,'')) IN ('NEW','HOT','HOT FOLLOW-UP','CALLBACK SCHEDULED'))
                  AND ($1::boolean = TRUE OR LOWER(COALESCE(owner_email,'')) = $2 OR ($3 <> '' AND LOWER(COALESCE(branch_canon,'')) LIKE ('%' || $3 || '%')))
              `, [isAllScope, flags.email || '', brLow]).catch(() => ({ rows: [{}] })),
              pool.query(`
                SELECT COUNT(*)::int AS cnt,
                       COALESCE(SUM(canonical_balance_due), 0)::bigint AS due_rs
                FROM v_canonical_student_fee_ledger
                WHERE UPPER(COALESCE(status,'ACTIVE')) NOT IN ('CANCELLED','VOID','DROPPED')
                  AND COALESCE(student_name,'') !~* '(sanity|probe|dry\\s*check|dry\\s*run)'
                  AND canonical_balance_due > 0
                  AND ($1::boolean = TRUE OR ($2 <> '' AND LOWER(COALESCE(branch_name, branch_code, '')) LIKE ('%' || $2 || '%')))
              `, [isAllScope, brLow]).catch(() => ({ rows: [{}] }))
            ]);
            hotLeads = Number((lQ.rows && lQ.rows[0] && lQ.rows[0].cnt) || 0);
            openDueStudents = Number((dQ.rows && dQ.rows[0] && dQ.rows[0].cnt) || 0);
            openDueRs = Number((dQ.rows && dQ.rows[0] && dQ.rows[0].due_rs) || 0);
          }
          metrics = { hotLeads, openDueStudents, openDueRs, roleScope: 'BRANCH_COUNSELOR' };
          hinglishReply = `Abhi aapke branch scope mein ${hotLeads} hot pending leads hain aur ${openDueStudents} students ke ${fmtRs(openDueRs)} installment dues open hain. Pehle hot leads ko 15 minute ke andar call karein (No-Demo Policy: Expert Counselling book karein; Helpline: 9.105.106.105)!`;
          action = { label: '🔥 Hot Leads Queue Kholein', tab: 'LEADS', subTab: 'QUEUE' };
        }
      }
    } catch (_eAsk) {
      hinglishReply = 'Radhe Radhe! Main aapka live data check kar raha hoon — kripya Home dashboard par ek baar refresh karein ya dobara poochhein!';
    }

    // v12.1.27: "Radhe Radhe" greeting is strictly once on session open — strip leading "Radhe Radhe" from all Q&A replies!
    const strippedReply = String(hinglishReply || '').replace(/^\s*Radhe\s+Radhe[,!.\s🙏-]*/i, '').trim();
    // STRICT 3-LAYER PRIVACY FIREWALL: Never leak branch counts, HO-only terminology, or CMD-only salary/ROI/Net-Worth to non-CMD / View As!
    let kanhaLiveMod = null;
    try { kanhaLiveMod = require('./samyak_v12121_kanha_live_ws_engine'); } catch (_eKl) {}
    const safeReply = kanhaLiveMod
      ? kanhaLiveMod.applyFullKanhaPrivacyFirewallV12121(strippedReply, flags)
      : applyPrivacyFirewallsToTextV12115(strippedReply, flags);
    const rawPayload = {
      ok: true,
      version: 'v12.1.21',
      language: 'hinglish',
      intent,
      reply: safeReply,
      answer: safeReply,
      directAction,
      metrics,
      action,
      actions: [action]
    };
    const payload = kanhaLiveMod
      ? kanhaLiveMod.sanitizeKanhaPayloadV12121(rawPayload, flags)
      : sanitizeDisplayPayloadV12115(rawPayload, flags);
    return res.status(200).json(payload);
  };

  app.post('/api/v12115/kanha/ask', handleKanhaAsk);
  app.get('/api/v12115/kanha/ask', handleKanhaAsk);
}

module.exports = {
  resolvePrivacyViewerFlagsV12115,
  redactOwnershipTerminologyV12115,
  redactBranchCountsV12115,
  applyPrivacyFirewallsToTextV12115,
  sanitizeDisplayPayloadV12115,
  indianNumberToWordsV12115,
  normalizeSpokenTextV12115,
  synthesizeKanhaCompanionAudioV12115,
  mountV12115PrivacyFirewallAndKanhaRoutes
};
