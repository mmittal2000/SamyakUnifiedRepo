/* ==========================================================================
 * Samyak One Portal — v6.1.0 Client Engine:
 * 1. Student-Bound 360° Workspace (All 8 Student Actions Bound to Student ID)
 * 2. Smart Camera Capture / Image Upload / Paste Autofill + Personal UPI Alert
 * 3. 100% Hardened Canonical Dropdown Synchronizer (BO Select vs Partner 3-Alpha)
 * 4. 8-Module Unified Ecosystem Operations Hub (Learned Across All Sheets/Forms)
 * ========================================================================== */
window.__SMYK_STUDENT_360_V610__ = true;
(function () {
  if (window.__SMYK_STUDENT_360_MOUNTED_V610__) return;
  window.__SMYK_STUDENT_360_MOUNTED_V610__ = true;

  var S610 = {
    stuData: null,
    activeAction: 'COLLECT_DUE',
    dropdownCache: null,
    lastDropBranch: '',
    ecoData: null,
    activeEcoMod: 'GODOWN_BOOKS',
    camStream: null,
    camTargetMode: 'ADMISSION_FORM'
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtRs(n) {
    var v = Math.round(Number(n || 0));
    return '₹' + v.toLocaleString('en-IN');
  }

  function getUserV610() {
    if (window.__smykLastLoginUser && window.__smykLastLoginUser.email) return window.__smykLastLoginUser;
    try {
      if (typeof state !== 'undefined' && state && state.user && state.user.email) return state.user;
    } catch (_e) {}
    return null;
  }

  function getCredsV610() {
    try {
      if (typeof window.getAuthCreds === 'function') {
        var ac = window.getAuthCreds();
        if (ac && ac.sessionToken) return ac;
      }
      if (typeof state !== 'undefined' && state && state.creds && state.creds.sessionToken) return state.creds;
      if (window.state && window.state.creds && window.state.creds.sessionToken) return window.state.creds;
      var s59 = localStorage.getItem('samyak_one_session_v59') || sessionStorage.getItem('samyak_one_session_v59') || localStorage.getItem('samyak_portal_creds_v1');
      if (s59) {
        var p59 = JSON.parse(s59);
        if (p59 && p59.sessionToken) {
          var uAct = getUserV610() || {};
          return {
            email: p59.email || uAct.realEmail || uAct.email || '',
            impersonateEmail: p59.impersonateEmail || (uAct.isImpersonating ? (uAct.email || '') : ''),
            sessionToken: p59.sessionToken
          };
        }
      }
    } catch (_e) {}
    var u = getUserV610() || {};
    var tok = '';
    try { tok = localStorage.getItem('smyk_session_token') || localStorage.getItem('samyak_session_token') || sessionStorage.getItem('samyak_session_token') || ''; } catch (_e2) {}
    return {
      email: u.realEmail || u.email || '',
      impersonateEmail: u.isImpersonating ? (u.email || '') : '',
      sessionToken: tok
    };
  }

  function rpcV610(fnName, args, onOk, onErr) {
    fetch('/api/v34/rpc/' + encodeURIComponent(fnName), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: args || [] })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok) {
          if (onOk) onOk(d.rpcResult);
        } else {
          if (onErr) onErr((d && d.rpcError) || 'Operation failed');
        }
      })
      .catch(function (e) {
        if (onErr) onErr(e && e.message ? e.message : 'Network error');
      });
  }

  function notifyV610(msg, isErr) {
    if (!isErr && typeof window.celebratePositiveStepV540 === 'function') {
      window.celebratePositiveStepV540(msg);
      return;
    }
    if (typeof window.showToast === 'function') {
      window.showToast(msg, isErr ? 'error' : 'success');
      return;
    }
    window.alert(msg);
  }

  // ==========================================================================
  // PILLAR 4: 100% HARDENED DROPDOWNS SYNCHRONIZER (BO Select vs Partner 3-Alpha)
  // ==========================================================================
  function populateSelectClean(sel, items, placeholder, keepValue) {
    if (!sel || sel.tagName !== 'SELECT') return;
    var cur = keepValue !== undefined ? keepValue : sel.value;
    var sig = JSON.stringify(items || []);
    if (sel.getAttribute('data-v610-sig') === sig) return;
    sel.setAttribute('data-v610-sig', sig);
    var html = '<option value="">' + esc(placeholder || 'Select...') + '</option>';
    (items || []).forEach(function (it) {
      var val = typeof it === 'object' ? it.name : it;
      var lbl = typeof it === 'object' ? (it.name + (it.applicableFee ? ' (' + fmtRs(it.applicableFee) + ')' : '')) : it;
      html += '<option value="' + esc(val) + '">' + esc(lbl) + '</option>';
    });
    sel.innerHTML = html;
    if (cur) sel.value = cur;
    if ((items || []).length === 1 && !sel.value) {
      var onlyVal = typeof items[0] === 'object' ? items[0].name : items[0];
      sel.value = onlyVal;
    }
  }

  function applyFacultyFieldModeV610(fieldId, cat) {
    var el = document.getElementById(fieldId);
    if (!el || !el.parentNode) return;
    var facs = (cat && cat.dropdowns && cat.dropdowns.faculties) || [];
    var isStrictBo = Boolean(cat && cat.branchIsBrandOwned);

    if (isStrictBo) {
      if (el.tagName !== 'SELECT') {
        var sel = document.createElement('select');
        sel.id = el.id;
        sel.name = el.name || el.id;
        sel.className = el.className;
        el.parentNode.replaceChild(sel, el);
        el = sel;
      }
      populateSelectClean(el, facs, 'Select Verified Brand-Owned Faculty (195)...');
    } else {
      // Partner Center: 3-Alphabet Assisted Free-Text Input!
      var dlId = fieldId + '_v610_partner_dl';
      var dl = document.getElementById(dlId);
      if (!dl) {
        dl = document.createElement('datalist');
        dl.id = dlId;
        document.body.appendChild(dl);
      }
      if (el.tagName !== 'INPUT') {
        var inp = document.createElement('input');
        inp.type = 'text';
        inp.id = el.id;
        inp.name = el.name || el.id;
        inp.className = el.className;
        inp.placeholder = 'Type 3+ letters for Partner Center Faculty...';
        inp.setAttribute('autocomplete', 'off');
        el.parentNode.replaceChild(inp, el);
        el = inp;
      }
      if (!el.getAttribute('data-v610-3alpha-bound')) {
        el.setAttribute('data-v610-3alpha-bound', '1');
        el.addEventListener('input', function () {
          var v = String(el.value || '').trim();
          if (v.length >= 3) {
            dl.innerHTML = facs.map(function (f) { return '<option value="' + esc(f) + '"></option>'; }).join('');
            el.setAttribute('list', dlId);
          } else {
            el.removeAttribute('list');
          }
        });
      }
    }
  }

  function applyHardenedCatalogToDom(cat) {
    if (!cat || !cat.dropdowns) return;
    S610.dropdownCache = cat;
    var dd = cat.dropdowns;

    // 1. Canonical Branches (159 Active, Zero Duplicates)
    ['adBranch', 'dfBranch', 'exBranch', 'hr45Branch'].forEach(function (bid) {
      var bEl = document.getElementById(bid);
      if (bEl && bEl.tagName === 'SELECT') {
        populateSelectClean(bEl, dd.branches, 'Select Canonical Center / Branch...');
        if (!bEl.getAttribute('data-v610-br-bound')) {
          bEl.setAttribute('data-v610-br-bound', '1');
          bEl.addEventListener('change', function () {
            syncHardenedDropdownsV610(bEl.value);
          });
        }
      }
    });

    // 2. 177 Courses + Auto-Calculated Metro (1.25x) vs Non-Metro Applicable Fee (Editable / Above Listed Allowed!)
    var cEl = document.getElementById('adCourse');
    if (cEl && cEl.tagName === 'SELECT') {
      populateSelectClean(cEl, dd.courses, 'Select Course (177 Canonical Courses)...');
      if (!cEl.getAttribute('data-v610-crs-bound')) {
        cEl.setAttribute('data-v610-crs-bound', '1');
        cEl.addEventListener('change', function () {
          var hit = (dd.courses || []).filter(function (x) { return x.name === cEl.value; })[0];
          var tf = document.getElementById('adTotFees');
          if (hit && tf && (!tf.value || Number(tf.value) === 0)) {
            tf.value = hit.applicableFee || hit.nonMetroFee || '';
          }
        });
      }
    }

    // 3. Role-Scoped Counselors & IVR Lead Credit (Zero 'Telecaller' wording!)
    ['adMainC', 'adHelpC'].forEach(function (cid) {
      var el = document.getElementById(cid);
      if (el && el.tagName === 'SELECT' && dd.counselors && dd.counselors.length) {
        populateSelectClean(el, dd.counselors, 'Select Counselor (CITY - Name)...');
      }
    });
    ['adAddedBy', 'adTele'].forEach(function (aid) {
      var el = document.getElementById(aid);
      if (el) {
        var lbl = el.previousElementSibling;
        if (lbl && /telecaller/i.test(lbl.textContent || '')) {
          lbl.textContent = lbl.textContent.replace(/telecaller/gi, 'IVR / Lead Credit');
        }
        if (el.tagName === 'SELECT' && dd.addedByIvr && dd.addedByIvr.length) {
          populateSelectClean(el, dd.addedByIvr, 'Select IVR / Added-By Credit...');
        }
      }
    });

    // 4. BO Strict <select> (195) vs Partner 3-Alpha Assisted Faculty Input
    applyFacultyFieldModeV610('adFac1', cat);
    applyFacultyFieldModeV610('adFac2', cat);

    // 5. Payment Modes (7) + NBFC Partner Sub-Selector when ByLoan is selected, Lead Sources (24) & Batch Slots
    ['adPayMode', 'dfMode'].forEach(function (pid) {
      var pEl = document.getElementById(pid);
      if (pEl && pEl.tagName === 'SELECT') {
        populateSelectClean(pEl, dd.paymentModes, 'Select Payment Mode...');
      }
    });
    var srcEl = document.getElementById('adSource');
    if (srcEl && srcEl.tagName === 'SELECT') populateSelectClean(srcEl, dd.leadSources, 'Select Enquiry Source (24)...');
    var batEl = document.getElementById('adBatch');
    if (batEl && batEl.tagName === 'SELECT') populateSelectClean(batEl, dd.batchSlots, 'Select Batch Slot...');
    var cfEl = document.getElementById('cfFieldSel');
    if (cfEl && cfEl.tagName === 'SELECT') populateSelectClean(cfEl, dd.correctionFields, 'Select Field to Correct...');
  }

  function syncHardenedDropdownsV610(optBranch) {
    var u = getUserV610();
    if (!u || !u.email) return;
    var br = String(optBranch || (document.getElementById('adBranch') && document.getElementById('adBranch').value) || '');
    if (S610.dropdownCache && S610.lastDropBranch === br) {
      applyHardenedCatalogToDom(S610.dropdownCache);
      return;
    }
    S610.lastDropBranch = br;
    rpcV610('getHardenedDropdownsCatalogV610', [getCredsV610(), br], function (res) {
      if (res && res.ok) applyHardenedCatalogToDom(res);
    });
  }
  window.syncHardenedDropdownsV610 = syncHardenedDropdownsV610;

  // ==========================================================================
  // PILLAR 3: SMART CAMERA CAPTURE / IMAGE UPLOAD & AUTOFILL (Counselor-Editable)
  // ==========================================================================
  function setEditableAutofillValue(id, val) {
    if (val === undefined || val === null || val === '') return false;
    var el = document.getElementById(id);
    if (!el) return false;
    el.value = String(val);
    el.classList.add('smyk610-autofilled-field');
    el.title = '✨ Auto-filled from Image/Text — Review & edit freely before submitting';
    if (!el.getAttribute('data-v610-edit-clear')) {
      el.setAttribute('data-v610-edit-clear', '1');
      el.addEventListener('input', function () { el.classList.remove('smyk610-autofilled-field'); });
    }
    try { el.dispatchEvent(new Event('change', { bubbles: true })); } catch (_e) {}
    return true;
  }

  function applyExtractedFieldsToForm(targetMode, res, statusNode) {
    if (!res || !res.ok) {
      if (statusNode) statusNode.innerHTML = '<span style="color:#dc2626;font-weight:700;">⚠️ ' + esc((res && res.error) || 'Could not parse image') + '</span>';
      return;
    }
    var f = res.fields || {};
    var cnt = 0;
    if (targetMode === 'ADMISSION_FORM') {
      if (setEditableAutofillValue('adBranch', f.branch)) cnt++;
      if (setEditableAutofillValue('adName', f.studentName)) cnt++;
      if (setEditableAutofillValue('adFather', f.fatherName)) cnt++;
      if (setEditableAutofillValue('adDob', f.dob)) cnt++;
      if (setEditableAutofillValue('adGender', f.gender)) cnt++;
      if (setEditableAutofillValue('adCat', f.category)) cnt++;
      if (setEditableAutofillValue('adQual', f.qualification)) cnt++;
      if (setEditableAutofillValue('adMob', f.mobile)) cnt++;
      if (setEditableAutofillValue('adAltMob', f.altMobile)) cnt++;
      if (setEditableAutofillValue('adEmail', f.email)) cnt++;
      if (setEditableAutofillValue('adCourse', f.course)) cnt++;
      if (setEditableAutofillValue('adBatch', f.batchSlot)) cnt++;
      if (setEditableAutofillValue('adTotFees', f.totalFees || f.suggestedCourseFee)) cnt++;
      if (setEditableAutofillValue('adRecdFees', f.feesReceived)) cnt++;
      if (setEditableAutofillValue('adPayMode', f.paymentMode)) cnt++;
      if (setEditableAutofillValue('adRcptNo', f.receiptNo)) cnt++;
      if (f.utrNo) setEditableAutofillValue('adComments', 'UTR: ' + f.utrNo);
    } else if (targetMode === 'DUE_FORM') {
      if (setEditableAutofillValue('dfId', f.enrolId)) cnt++;
      if (setEditableAutofillValue('dfLookupIn', f.enrolId || f.mobile)) cnt++;
      if (setEditableAutofillValue('dfAmt', f.feesReceived)) cnt++;
      if (setEditableAutofillValue('dfMode', f.paymentMode)) cnt++;
      if (setEditableAutofillValue('dfRcptNo', f.receiptNo)) cnt++;
      if (setEditableAutofillValue('dfTxn', f.utrNo)) cnt++;
    } else if (targetMode === 'STU360_DUE') {
      if (setEditableAutofillValue('s610DueAmt', f.feesReceived)) cnt++;
      if (setEditableAutofillValue('s610DueMode', f.paymentMode)) cnt++;
      if (setEditableAutofillValue('s610DueRcpt', f.receiptNo)) cnt++;
      if (setEditableAutofillValue('s610DueUtr', f.utrNo)) cnt++;
    }

    var alertHtml = '';
    if (res.personalUpiAlert || (res.warnings && res.warnings.length)) {
      alertHtml = '<div class="smyk610-upi-alert">🚨 ' + esc((res.warnings || []).join(' | ')) + '</div>';
    }
    if (statusNode) {
      statusNode.innerHTML =
        '<div style="font-size:12px;color:#047857;font-weight:700;margin-top:6px;">✨ ' +
          esc(res.message || ('Auto-filled ' + cnt + ' fields — counselors can review & edit any field!')) +
        '</div>' + alertHtml;
    }
  }

  function processAutofillInputV610(targetMode, opts, statusNode) {
    if (statusNode) statusNode.innerHTML = '<div style="font-size:12px;color:#0071e3;font-weight:700;margin-top:6px;">⏳ Extracting student &amp; payment details...</div>';
    var br = (document.getElementById('adBranch') && document.getElementById('adBranch').value) || '';
    var payload = {
      docType: targetMode,
      branch: br,
      fileName: opts.fileName || '',
      mimeType: opts.mimeType || 'image/jpeg',
      imageBase64: opts.imageBase64 || '',
      ocrText: opts.ocrText || ''
    };
    rpcV610('extractSmartImageAutofillV610', [getCredsV610(), payload], function (res) {
      applyExtractedFieldsToForm(targetMode, res, statusNode);
    }, function (err) {
      if (statusNode) statusNode.innerHTML = '<span style="color:#dc2626;font-size:12px;font-weight:700;">⚠️ ' + esc(err) + '</span>';
    });
  }

  function handleFileForAutofill(file, targetMode, statusNode) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      processAutofillInputV610(targetMode, {
        fileName: file.name || 'capture.jpg',
        mimeType: file.type || 'image/jpeg',
        imageBase64: String(ev.target.result || '')
      }, statusNode);
    };
    reader.readAsDataURL(file);
  }

  // Live WebRTC Camera Modal for Desktop/Laptop/Tablet Counselors!
  function stopCameraStreamV610() {
    if (S610.camStream) {
      try { S610.camStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_e) {}
      S610.camStream = null;
    }
  }

  window.closeSmartCameraModalV610 = function () {
    stopCameraStreamV610();
    var bd = document.getElementById('smyk610CameraModalBackdrop');
    if (bd) bd.classList.remove('open');
  };

  window.openSmartCameraScanModalV610 = function (m, s) { return window.openSmartCameraModalV610(m === 'ADMISSION' ? 'ADMISSION_FORM' : (m || 'ADMISSION_FORM'), s); };
  window.openSmartCameraModalV610 = function (targetMode, statusNodeId) {
    S610.camTargetMode = targetMode || 'ADMISSION_FORM';
    var bd = document.getElementById('smyk610CameraModalBackdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'smyk610CameraModalBackdrop';
      bd.addEventListener('click', function(ev){ if (ev.target === bd) window.closeSmartCameraModalV610(); });
      bd.innerHTML =
        '<div class="smyk610-modal" style="max-width:560px;">' +
          '<div class="smyk610-hdr">' +
            '<div><div style="font-size:16px;font-weight:800;color:#0f172a;">📷 Capture NSDC Form / ID / Receipt</div>' +
            '<div style="font-size:12px;color:#64748b;">Snap photo to auto-fill fields (100% editable before saving)</div></div>' +
            '<button type="button" class="smyk610-close-btn" onclick="window.closeSmartCameraModalV610()">✕</button>' +
          '</div>' +
          '<div class="smyk610-body" style="text-align:center;">' +
            '<video id="smyk610CamVideo" autoplay playsinline style="width:100%;max-height:320px;border-radius:14px;background:#0f172a;object-fit:cover;"></video>' +
            '<canvas id="smyk610CamCanvas" style="display:none;"></canvas>' +
            '<div style="display:flex;justify-content:center;gap:10px;margin-top:14px;flex-wrap:wrap;">' +
              '<button type="button" class="smyk610-primary-btn" id="smyk610SnapBtn">📸 Snap &amp; Auto-Fill</button>' +
              '<label class="smyk610-cam-btn" style="cursor:pointer;">📁 Or Choose Photo/PDF<input type="file" id="smyk610FallbackCamFile" accept="image/*,.pdf" capture="environment" style="display:none;" /></label>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(bd);
    }
    bd.classList.add('open');
    var video = document.getElementById('smyk610CamVideo');
    var statusNode = statusNodeId ? document.getElementById(statusNodeId) : null;

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(function (stream) {
          S610.camStream = stream;
          if (video) video.srcObject = stream;
        })
        .catch(function () {});
    }

    var snapBtn = document.getElementById('smyk610SnapBtn');
    if (snapBtn) snapBtn.onclick = function () {
      var canvas = document.getElementById('smyk610CamCanvas');
      if (video && canvas && video.videoWidth > 0) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d').drawImage(video, 0, 0);
        var b64 = canvas.toDataURL('image/jpeg', 0.86);
        window.closeSmartCameraModalV610();
        processAutofillInputV610(S610.camTargetMode, { fileName: 'camera_snap.jpg', mimeType: 'image/jpeg', imageBase64: b64 }, statusNode);
      }
    };

    var fbIn = document.getElementById('smyk610FallbackCamFile');
    if (fbIn) fbIn.onchange = function () {
      if (fbIn.files && fbIn.files[0]) {
        var f = fbIn.files[0];
        window.closeSmartCameraModalV610();
        handleFileForAutofill(f, S610.camTargetMode, statusNode);
      }
    };
  };

  function createAutofillBarDom(barId, targetMode, titleText) {
    var statusId = barId + '_status';
    var fileId = barId + '_file';
    var wrap = document.createElement('div');
    wrap.id = barId;
    wrap.innerHTML =
      '<div class="smyk610-autofill-bar">' +
        '<div>' +
          '<div style="font-size:13px;font-weight:800;color:#0f172a;">📷 ' + esc(titleText) + '</div>' +
          '<div style="font-size:11.5px;color:#475569;">Capture via camera, upload scan/receipt, or paste UPI/WhatsApp text — auto-filled fields stay <b>100% counselor-editable</b>.</div>' +
        '</div>' +
        '<div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">' +
          '<button type="button" class="smyk610-cam-btn primary" onclick="window.openSmartCameraModalV610(\'' + targetMode + '\',\'' + statusId + '\')">📷 Camera Capture</button>' +
          '<label class="smyk610-cam-btn" style="margin:0;">📤 Upload Image / Scan<input type="file" id="' + fileId + '" accept="image/*,.pdf" style="display:none;" /></label>' +
          '<button type="button" class="smyk610-cam-btn" id="' + barId + '_pasteTxt">📋 Paste UPI / Form Text</button>' +
        '</div>' +
      '</div>' +
      '<div id="' + statusId + '"></div>';

    setTimeout(function () {
      var stNode = document.getElementById(statusId);
      var fIn = document.getElementById(fileId);
      if (fIn) fIn.onchange = function () {
        if (fIn.files && fIn.files[0]) handleFileForAutofill(fIn.files[0], targetMode, stNode);
      };
      var pBtn = document.getElementById(barId + '_pasteTxt');
      if (pBtn) pBtn.onclick = function () {
        var txt = window.prompt('Paste WhatsApp Enquiry, NSDC Form Text, or UPI Payment SMS/UTR below to auto-fill fields:');
        if (txt && txt.trim()) {
          processAutofillInputV610(targetMode, { ocrText: txt.trim() }, stNode);
        }
      };
    }, 30);
    return wrap;
  }

  function mountSmartAutofillBarsOnFormsV610() {
    var adName = document.getElementById('adName');
    if (adName && !document.getElementById('smyk610AdmAutofillBar')) {
      var admContainer = adName.closest('form') || adName.parentNode.parentNode;
      if (admContainer) {
        admContainer.insertBefore(
          createAutofillBarDom('smyk610AdmAutofillBar', 'ADMISSION_FORM', 'Smart Admission Autofill (NSDC Form · ID · UPI Screenshot)'),
          admContainer.firstChild
        );
      }
    }
    var dfAmt = document.getElementById('dfAmt');
    if (dfAmt && !document.getElementById('smyk610DueAutofillBar')) {
      var dueContainer = dfAmt.closest('form') || dfAmt.parentNode.parentNode;
      if (dueContainer) {
        dueContainer.insertBefore(
          createAutofillBarDom('smyk610DueAutofillBar', 'DUE_FORM', 'Smart Due Receipt Autofill (UPI Screenshot · Fee Slip)'),
          dueContainer.firstChild
        );
      }
    }
  }

  // ==========================================================================
  // PILLAR 2: STUDENT-BOUND 360° WORKSPACE ("Data As-Is — Add Only What Is Needed")
  // ==========================================================================
  window.closeStudent360WorkspaceV610 = function () {
    var bd = document.getElementById('smyk610Student360Backdrop');
    if (bd) bd.classList.remove('open');
  };

  window.__openLegacyStudent360ModalV610 = function (initialQuery, optDefaultAction) {
    if (typeof window.smykV600CloseAllOverlays === 'function') {
      window.smykV600CloseAllOverlays('smyk610Student360Backdrop');
    }
    if (optDefaultAction) S610.activeAction = optDefaultAction;
    var bd = document.getElementById('smyk610Student360Backdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'smyk610Student360Backdrop';
      bd.addEventListener('click', function (ev) {
        if (ev.target === bd) window.closeStudent360WorkspaceV610();
      });
      document.body.appendChild(bd);
    }
    bd.classList.add('open');
    renderStudent360ModalV610();
    syncHardenedDropdownsV610('');
    if (initialQuery && String(initialQuery).trim().length >= 2) {
      var inp = document.getElementById('smyk610StuSearchIn');
      if (inp) inp.value = String(initialQuery).trim();
      lookupStudent360NowV610(String(initialQuery).trim());
    } else {
      lookupStudent360NowV610('__RECENT__');
    }
  };

  window.lookupStudent360NowV610 = lookupStudent360NowV610;
  function lookupStudent360NowV610(optQ) {
    var inp = document.getElementById('smyk610StuSearchIn');
    var q = String(optQ !== undefined ? optQ : (inp ? inp.value : '')).trim();
    var stage = document.getElementById('smyk610StuStage');
    if (!q) q = '__RECENT__';
    if (q !== '__RECENT__' && q.length < 2) {
      if (stage) stage.innerHTML = '<div style="padding:26px;text-align:center;color:#64748b;font-size:13.5px;">Type at least 2 letters of <b>Student Name</b> (e.g. <code>Deepak</code>), <b>Enrolment ID</b>, or <b>Mobile Number</b>.</div>';
      return;
    }
    if (stage) stage.innerHTML = '<div style="padding:24px;text-align:center;color:#0071e3;font-weight:600;">🔍 Loading Student 360° profile...</div>';
    rpcV610('lookupStudent360ProfileV610', [getCredsV610(), q], function (res) {
      S610.stuData = res;
      renderStudent360StageV610();
      if (res && res.selected && res.selected.branch) {
        syncHardenedDropdownsV610(res.selected.branch);
      }
    }, function (err) {
      if (stage) stage.innerHTML = '<div style="padding:20px;color:#dc2626;font-weight:700;">⚠️ ' + esc(err) + '</div>';
    });
  }

  window.selectStudent360ActionTabV610 = function (actKey) {
    S610.activeAction = actKey;
    renderStudent360StageV610();
  };


  function buildStudentPictorialJourneyHtmlV660(stu) {
    var jp = stu.journeyPictorial;
    if (!jp || !jp.stages) return '';
    var cc = stu.certificateConditions || {};
    var pct = Number(jp.progressPct || 15);
    return '<div class="smyk660-journey-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
        '<div><span style="font-size:13.5px;font-weight:800;color:#0f172a;">🚀 Live Student Journey Tracker</span> <span style="font-size:12px;color:#64748b;">(Click any milestone to update or add details anytime)</span></div>' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
          '<span style="padding:3px 10px;border-radius:999px;font-size:11.5px;font-weight:700;background:' + (cc.readyForRelease ? '#dcfce7;color:#15803d;' : '#eff6ff;color:#1d4ed8;') + '">' +
            (cc.readyForRelease ? '🎓 Certificate Ready (Counselor Can Download)' : '🎓 Cert Gate: ' + (cc.zeroDueCleared ? '₹0 Due ✓ · Mark Course Over' : 'Clear Due & Complete Course')) +
          '</span>' +
          '<span style="font-size:12px;font-weight:800;color:#0071e3;">' + pct + '% Complete</span>' +
        '</div>' +
      '</div>' +
      '<div class="smyk660-pizza-track">' +
        '<div class="smyk660-pizza-bar-bg"><div class="smyk660-pizza-bar-fill" style="width:' + pct + '%;"></div></div>' +
        '<div class="smyk660-pizza-nodes">' +
          jp.stages.map(function (st) {
            return '<button type="button" class="smyk660-pizza-node ' + esc(st.state.toLowerCase()) + '" onclick="window.selectStudent360ActionTabV610(\'' + esc(st.actionKey) + '\')" title="Click to open ' + esc(st.title) + '">' +
              '<div class="smyk660-pizza-circle">' + st.icon + (st.done ? '<span class="smyk660-pizza-chk">✓</span>' : '') + '</div>' +
              '<div class="smyk660-pizza-lbl">' + esc(st.title) + '</div>' +
              '<div class="smyk660-pizza-sub">' + esc(st.sub) + '</div>' +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div style="margin-top:12px;padding-top:10px;border-top:1px dashed #e2e8f0;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">' +
        '<div style="font-size:12px;color:#475569;"><strong>➕ Add / Update Anything Anytime:</strong> Choose format to bind directly to <b>' + esc(stu.studentName) + ' (' + esc(stu.enrolId) + ')</b>:</div>' +
        '<select onchange="if(this.value)window.selectStudent360ActionTabV610(this.value)" style="height:34px;padding:0 12px;border-radius:9px;border:1px solid #0071e3;background:#eff6ff;color:#0f172a;font-size:12.5px;font-weight:700;cursor:pointer;">' +
          (stu.availableDeltaActions || []).map(function (a) {
            return '<option value="' + esc(a.key) + '"' + (S610.activeAction === a.key ? ' selected' : '') + '>' + a.icon + ' ' + esc(a.label) + ' (' + esc(a.badge) + ')</option>';
          }).join('') +
        '</select>' +
      '</div>' +
    '</div>';
  }

  function renderDeltaActionFormHtml(stu) {
    var act = S610.activeAction || 'COLLECT_DUE';
    var dd = (S610.dropdownCache && S610.dropdownCache.dropdowns) || {
      paymentModes: ['Cash', 'PayTM QR Code', 'UPI / GPay / PhonePe', 'Card / POS', 'NEFT / IMPS / Bank', 'Cheque', 'ByLoan'],
      nbfcPartners: ['Bajaj Finserv', 'FINZ', 'LiquiLoans', 'Eduvanz', 'GrayQuest'],
      batchSlots: ['08:00 AM - 10:00 AM', '10:00 AM - 12:00 PM', '12:00 PM - 02:00 PM', '04:00 PM - 06:00 PM'],
      correctionFields: ['Student Full Name (Spelling as per Marksheet)', 'Course Name / PLUS Upgrade Switch', 'Primary Mobile Number', 'Batch Slot / Assigned Faculty', 'Fee Amount / Discount Waiver (Routes to CMD Approval)'],
      branches: [stu.branch],
      faculties: [stu.faculty]
    };

    if (act === 'PARTIAL_FEE_APOLOGY') {
      var nextWk = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      return '<div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:10px;">🤝 Partial Fee / Late Installment Apology &amp; Commitment Date (Bound to ' + esc(stu.enrolId) + ')</div>' +
        '<div class="smyk610-form-row">' +
          '<div class="smyk610-field"><label>Promised Balance Installment Date *</label><input id="s610ApolDate" type="date" value="' + nextWk + '" /></div>' +
          '<div class="smyk610-field"><label>Partial Token Paid Today (₹, Optional)</label><input id="s610ApolAmt" type="number" min="0" placeholder="e.g. 2000 (or 0 if date extension)" /></div>' +
          '<div class="smyk610-field"><label>Student / Parent Apology &amp; Commitment Note *</label><input id="s610ApolNote" type="text" placeholder="e.g. Parent salary on 10th; signed commitment on form" /></div>' +
        '</div>' +
        '<button type="button" class="smyk610-primary-btn" onclick="window.submitBoundActionNowV610(\'PARTIAL_FEE_APOLOGY\')">✓ Log Partial Fee Apology &amp; Commitment Date</button>';
    }

    if (act === 'COURSE_UPGRADE_ADDON') {
      return '<div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:10px;">⬆️ Course Upgrade / PLUS Track Add-On (Bound to ' + esc(stu.enrolId) + ')</div>' +
        '<div class="smyk610-form-row">' +
          '<div class="smyk610-field"><label>Target PLUS Upgrade / Add-On Course *</label><input id="s610UpgCourse" type="text" placeholder="e.g. Upgrade to Data Analytics PLUS / Add Power BI" /></div>' +
          '<div class="smyk610-field"><label>Additional Top-Up Fee (₹)</label><input id="s610UpgFee" type="number" min="0" placeholder="e.g. 6500" /></div>' +
          '<div class="smyk610-field"><label>Counselor Remarks</label><input id="s610UpgRem" type="text" value="Student opted for PLUS career upgrade" /></div>' +
        '</div>' +
        '<button type="button" class="smyk610-primary-btn" onclick="window.submitBoundActionNowV610(\'COURSE_UPGRADE_ADDON\')">✓ Save Course / Add-On Upgrade</button>';
    }

    if (act === 'COLLECT_DUE') {
      return '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
          '<div style="font-size:14px;font-weight:800;color:#0f172a;">💰 Collect Due Installment — Only Enter Payment Delta</div>' +
          '<button type="button" class="smyk610-cam-btn primary" onclick="window.openSmartCameraModalV610(\'STU360_DUE\',\'s610DueOcrStatus\')">📷 Snap / Upload UPI Receipt</button>' +
        '</div>' +
        '<div id="s610DueOcrStatus"></div>' +
        '<div class="smyk610-form-row">' +
          '<div class="smyk610-field"><label>Installment Amount Received (₹) *</label><input id="s610DueAmt" type="number" min="1" value="' + (stu.dueFeesRs > 0 ? stu.dueFeesRs : '') + '" placeholder="Enter ₹ received" /></div>' +
          '<div class="smyk610-field"><label>Hardened Payment Mode *</label><select id="s610DueMode">' + dd.paymentModes.map(function (m) { return '<option value="' + esc(m) + '">' + esc(m) + '</option>'; }).join('') + '</select></div>' +
          '<div class="smyk610-field"><label>4-Digit Receipt Serial *</label><input id="s610DueRcpt" type="text" placeholder="e.g. 4821" /></div>' +
          '<div class="smyk610-field"><label>12-Digit UPI UTR / Loan Ref</label><input id="s610DueUtr" type="text" placeholder="12-digit UTR or NBFC ref" /></div>' +
        '</div>' +
        '<button type="button" class="smyk610-primary-btn" onclick="window.submitBoundActionNowV610(\'COLLECT_DUE\')">✓ Commit Verified Due Receipt for ' + esc(stu.enrolId) + '</button>';
    }

    if (act === 'ISSUE_BOOKS') {
      var books = (stu.recommendedBooks && stu.recommendedBooks.length) ? stu.recommendedBooks : [{ sku: 'BK-GEN', name: 'Course Study Material & Student Welcome Kit' }];
      return '<div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:10px;">📚 Issue Study Material / Student Kit (Synced with Jaipur HO Godown)</div>' +
        '<div class="smyk610-form-row">' +
          '<div class="smyk610-field"><label>Matched Course Book / Kit SKU *</label><select id="s610BookSku">' +
            books.map(function (b) { return '<option value="' + esc(b.sku + ' — ' + b.name) + '">' + esc(b.sku + ' — ' + b.name) + '</option>'; }).join('') +
          '</select></div>' +
          '<div class="smyk610-field"><label>Student Acknowledgement / Handover Note</label><input id="s610BookNote" type="text" value="Issued physical book & bag kit at center" /></div>' +
        '</div>' +
        '<button type="button" class="smyk610-primary-btn" onclick="window.submitBoundActionNowV610(\'ISSUE_BOOKS\')">✓ Log Book / Kit Handover</button>';
    }

    if (act === 'MARK_COURSE_OVER_CERT') {
      return '<div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:10px;">🎓 Mark Course Over, NSDC eKYC &amp; Trigger HQ Certificate</div>' +
        '<div class="smyk610-form-row">' +
          '<div class="smyk610-field"><label>Batch Start Date</label><input id="s610CertStart" type="date" /></div>' +
          '<div class="smyk610-field"><label>Course Completion Date *</label><input id="s610CertEnd" type="date" value="' + new Date().toISOString().slice(0, 10) + '" /></div>' +
          '<div class="smyk610-field"><label>NSDC / Skill India eKYC Status *</label><select id="s610NsdcEkyc"><option value="Completed">Completed ✓</option><option value="Not Applicable (Non-NSDC)">Not Applicable</option><option value="Pending Student OTP">Pending Student OTP</option></select></div>' +
        '</div>' +
        '<button type="button" class="smyk610-primary-btn" onclick="window.submitBoundActionNowV610(\'MARK_COURSE_OVER_CERT\')">✓ Submit Course Over &amp; Queue Certificate</button>';
    }

    if (act === 'BRAND_EXAM_VOUCHER') {
      return '<div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:10px;">🏅 Request Global / Brand Exam Voucher (MOS · Tally · RKCL · Adobe)</div>' +
        '<div class="smyk610-form-row">' +
          '<div class="smyk610-field"><label>Exam Body / Voucher *</label><select id="s610ExamVendor"><option>Tally Official Certification</option><option>Microsoft Office Specialist (MOS)</option><option>RKCL / VMOU RS-CIT</option><option>Certiport / Adobe / Autodesk</option><option>NSDC Skill India Assessment</option></select></div>' +
          '<div class="smyk610-field"><label>Preferred Exam Slot / Month</label><input id="s610ExamWin" type="text" placeholder="e.g. Next Saturday Lab Slot" /></div>' +
        '</div>' +
        '<button type="button" class="smyk610-primary-btn" onclick="window.submitBoundActionNowV610(\'BRAND_EXAM_VOUCHER\')">✓ Queue Brand Exam Request</button>';
    }

    if (act === 'BRANCH_BATCH_TRANSFER') {
      var isBo = Boolean(S610.dropdownCache && S610.dropdownCache.branchIsBrandOwned);
      var facControl = isBo
        ? '<select id="s610TrFac">' + (dd.faculties || []).map(function (f) { return '<option value="' + esc(f) + '"' + (f === stu.faculty ? ' selected' : '') + '>' + esc(f) + '</option>'; }).join('') + '</select>'
        : '<input id="s610TrFac" type="text" value="' + esc(stu.faculty) + '" placeholder="Type 3+ letters for Partner Trainer..." />';
      return '<div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:10px;">🔄 Batch Slot, Trainer Reassignment or Inter-Branch Transfer</div>' +
        '<div class="smyk610-form-row">' +
          '<div class="smyk610-field"><label>Target Branch (159 Canonical)</label><select id="s610TrBranch">' + (dd.branches || [stu.branch]).map(function (b) { return '<option value="' + esc(b) + '"' + (b === stu.branch ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') + '</select></div>' +
          '<div class="smyk610-field"><label>Assigned Faculty (' + (isBo ? 'Verified BO List' : 'Partner 3-Alpha') + ')</label>' + facControl + '</div>' +
          '<div class="smyk610-field"><label>New Batch Slot</label><select id="s610TrSlot">' + dd.batchSlots.map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + '</option>'; }).join('') + '</select></div>' +
        '</div>' +
        '<button type="button" class="smyk610-primary-btn" onclick="window.submitBoundActionNowV610(\'BRANCH_BATCH_TRANSFER\')">✓ Save Batch / Branch Update</button>';
    }

    if (act === 'PLACEMENT_CHECKIN') {
      return '<div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:10px;">💼 Placement Drive Gate Check-In &amp; Resume Tag (' + (stu.zeroDue ? 'Zero-Due Verified ✓' : ('Fee Due ' + fmtRs(stu.dueFeesRs))) + ')</div>' +
        '<div class="smyk610-form-row">' +
          '<div class="smyk610-field"><label>Target Career Stream *</label><select id="s610PlcStream"><option>Accounts / TallyPrime / GST</option><option>Data Analytics / MIS / Power BI</option><option>Full Stack / Python / Software</option><option>Digital Marketing / Design</option><option>Banking / Corporate Operations</option></select></div>' +
          '<div class="smyk610-field"><label>Employer / Placement Drive Pool</label><input id="s610PlcComp" type="text" value="Samyak Corporate Placement Pool" /></div>' +
        '</div>' +
        '<button type="button" class="smyk610-primary-btn" onclick="window.submitBoundActionNowV610(\'PLACEMENT_CHECKIN\')">✓ Record Placement Gate Check-In</button>';
    }

    // DATA_CORRECTION
    return '<div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:10px;">✏️ Maker-Checker Profile / Fee Correction (Current Record Bound As-Is)</div>' +
      '<div class="smyk610-form-row">' +
        '<div class="smyk610-field"><label>Field Requiring Correction *</label><select id="s610CorField">' + dd.correctionFields.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('') + '</select></div>' +
        '<div class="smyk610-field"><label>Corrected New Value *</label><input id="s610CorVal" type="text" placeholder="Enter exact corrected spelling / value" /></div>' +
        '<div class="smyk610-field"><label>Reason / Proof Note *</label><input id="s610CorReason" type="text" placeholder="e.g. As per 10th Marksheet / Aadhaar" /></div>' +
      '</div>' +
      '<button type="button" class="smyk610-primary-btn" onclick="window.submitBoundActionNowV610(\'DATA_CORRECTION\')">✓ Route Correction Request</button>';
  }

  window.submitBoundActionNowV610 = function (actionType) {
    var stu = S610.stuData && S610.stuData.selected;
    if (!stu) return;
    var delta = {};
    if (actionType === 'COLLECT_DUE') {
      delta.amountPaid = document.getElementById('s610DueAmt').value;
      delta.paymentMode = document.getElementById('s610DueMode').value;
      delta.receiptNo = document.getElementById('s610DueRcpt').value;
      delta.utrNo = document.getElementById('s610DueUtr').value;
    } else if (actionType === 'ISSUE_BOOKS') {
      delta.bookSkuOrName = document.getElementById('s610BookSku').value;
      delta.remarks = document.getElementById('s610BookNote').value;
    } else if (actionType === 'MARK_COURSE_OVER_CERT') {
      delta.startDate = document.getElementById('s610CertStart').value;
      delta.endDate = document.getElementById('s610CertEnd').value;
      delta.nsdcEkyc = document.getElementById('s610NsdcEkyc').value;
    } else if (actionType === 'BRAND_EXAM_VOUCHER') {
      delta.examVendor = document.getElementById('s610ExamVendor').value;
      delta.examWindow = document.getElementById('s610ExamWin').value;
    } else if (actionType === 'GST_INVOICE_REQ') {
      delta.billingLegalName = document.getElementById('s610GstName').value;
      delta.gstin = document.getElementById('s610Gstin').value;
    } else if (actionType === 'BRANCH_BATCH_TRANSFER') {
      delta.targetBranch = document.getElementById('s610TrBranch').value;
      delta.faculty = document.getElementById('s610TrFac').value;
      delta.batchSlot = document.getElementById('s610TrSlot').value;
    } else if (actionType === 'PLACEMENT_CHECKIN') {
      delta.jobStream = document.getElementById('s610PlcStream').value;
      delta.companyName = document.getElementById('s610PlcComp').value;
    } else if (actionType === 'PARTIAL_FEE_APOLOGY') {
      delta.promisedDate = document.getElementById('s610ApolDate').value;
      delta.partialTodayRs = document.getElementById('s610ApolAmt').value;
      delta.apologyReason = document.getElementById('s610ApolNote').value;
    } else if (actionType === 'COURSE_UPGRADE_ADDON') {
      delta.upgradeCourse = document.getElementById('s610UpgCourse').value;
      delta.additionalFeeRs = document.getElementById('s610UpgFee').value;
      delta.remarks = document.getElementById('s610UpgRem').value;
    } else if (actionType === 'DATA_CORRECTION') {
      delta.fieldName = document.getElementById('s610CorField').value;
      delta.newValue = document.getElementById('s610CorVal').value;
      delta.reason = document.getElementById('s610CorReason').value;
    }

    rpcV610('submitStudentBoundActionV610', [getCredsV610(), { enrolId: stu.enrolId, actionType: actionType, delta: delta }], function (res) {
      notifyV610((res && res.message) || 'Student-bound action saved!', false);
      lookupStudent360NowV610(stu.enrolId);
    }, function (err) {
      var bd = document.getElementById('smyk610EcosystemBackdrop');
      if (bd) {
        bd.innerHTML = '<div class="smyk610-modal" style="max-width:540px;"><div class="smyk610-hdr"><div style="font-size:16px;font-weight:800;color:#0f172a;">🏢 Samyak Operations Hub</div><button type="button" class="smyk610-close-btn" onclick="window.closeEcosystemHubV610()">✕</button></div><div class="smyk610-body" style="padding:24px;text-align:center;"><div style="color:#dc2626;font-weight:700;margin-bottom:12px;">⚠️ ' + esc(err) + '</div><button type="button" class="smyk610-primary-btn" onclick="window.openEcosystemHubV610()">↻ Retry Now</button></div></div>';
      }
    });
  };

  function renderStudent360StageV610() {
    var stage = document.getElementById('smyk610StuStage');
    if (!stage) return;
    var d = S610.stuData;
    if (!d || !d.selected) {
      stage.innerHTML = '<div style="padding:26px;text-align:center;color:#64748b;font-size:13.5px;">' + esc((d && d.message) || 'No student matched within your authorized branch scope.') + '</div>';
      return;
    }
    var stu = d.selected;
    var matchesBar = (d.matches && d.matches.length > 1)
      ? '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;align-items:center;"><span style="font-size:11.5px;color:#64748b;font-weight:700;">Matches:</span>' +
          d.matches.slice(0, 12).map(function (m) {
            var isSel = m.enrolId === stu.enrolId;
            return '<button type="button" class="smyk610-cam-btn' + (isSel ? ' primary' : '') + '" onclick="window.lookupStudent360NowV610(\'' + esc(m.enrolId) + '\')">' + esc(m.studentName + ' (' + m.enrolId + ')') + '</button>';
          }).join('') +
        '</div>'
      : '';

    var actionsHtml = (stu.availableDeltaActions || []).map(function (a) {
      var isAct = S610.activeAction === a.key;
      return '<button type="button" class="smyk610-act-pill' + (isAct ? ' active' : '') + '" onclick="window.selectStudent360ActionTabV610(\'' + esc(a.key) + '\')">' +
        '<span>' + a.icon + '</span><span>' + esc(a.label) + '</span>' +
        (a.badge ? '<span class="smyk610-act-sub">' + esc(a.badge) + '</span>' : '') +
      '</button>';
    }).join('');

    var timelineRows = (stu.boundActions || []).map(function (b) {
      return '<tr><td><strong>' + esc(b.actionType) + '</strong></td><td>' + esc(b.summary) + '</td><td><span style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:#ecfdf5;color:#047857;">' + esc(b.status) + '</span></td><td>' + esc(b.atIst) + '</td></tr>';
    }).join('');

    stage.innerHTML =
      matchesBar +
      '<div class="smyk610-stu-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
          '<div>' +
            '<span style="font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:#dbeafe;color:#1e40af;">🎓 Student Profile</span> ' +
            '<strong style="font-size:17px;color:#0f172a;margin-left:6px;">' + esc(stu.studentName) + '</strong> ' +
            '<span style="font-size:13px;color:#475569;font-weight:700;">(' + esc(stu.enrolId) + ')</span>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;">' +
            '<span style="padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:800;background:' + (stu.zeroDue ? '#dcfce7;color:#166534' : '#fef3c7;color:#92400e') + ';">' +
              (stu.zeroDue ? '✓ ZERO FEE DUE (' + stu.pctPaid + '%)' : ('Pending Due: ' + fmtRs(stu.dueFeesRs))) +
            '</span>' +
            (stu.certPdfUrl ? '<a href="' + esc(stu.certPdfUrl) + '" target="_blank" class="smyk610-cam-btn">📜 View Cert PDF</a>' : '') +
          '</div>' +
        '</div>' +
        '<div class="smyk610-stu-grid">' +
          '<div class="smyk610-kv"><div class="smyk610-kv-lbl">Center / Branch</div><div class="smyk610-kv-val">' + esc(stu.branch) + '</div></div>' +
          '<div class="smyk610-kv"><div class="smyk610-kv-lbl">Enrolled Course</div><div class="smyk610-kv-val">' + esc(stu.course) + '</div></div>' +
          '<div class="smyk610-kv"><div class="smyk610-kv-lbl">Trainer &amp; Mobile</div><div class="smyk610-kv-val">' + esc(stu.faculty) + ' · ' + esc(stu.mobileMasked) + '</div></div>' +
          '<div class="smyk610-kv"><div class="smyk610-kv-lbl">Booked / Paid / Due</div><div class="smyk610-kv-val">' + fmtRs(stu.totalFeesRs) + ' / <span style="color:#059669;">' + fmtRs(stu.paidFeesRs) + '</span> / <span style="color:#dc2626;">' + fmtRs(stu.dueFeesRs) + '</span></div></div>' +
        '</div>' +
      '</div>' +
      '<div class="smyk610-act-tabs">' + actionsHtml + '</div>' +
      '<div class="smyk610-delta-box">' + renderDeltaActionFormHtml(stu) + '</div>' +
      (timelineRows
        ? '<div style="margin-top:10px;"><div style="font-size:12px;font-weight:800;color:#475569;margin-bottom:6px;">📋 Student-Bound Action History</div>' +
          '<table class="smyk510-clean-table"><thead><tr><th>Action</th><th>Delta Logged</th><th>Status</th><th>Timestamp</th></tr></thead><tbody>' + timelineRows + '</tbody></table></div>'
        : '');
  }

  function renderStudent360ModalV610() {
    var bd = document.getElementById('smyk610Student360Backdrop');
    if (!bd) return;
    bd.innerHTML =
      '<div class="smyk610-modal" role="dialog" aria-label="Student 360 Bound Actions">' +
        '<div class="smyk610-hdr">' +
          '<div>' +
            '<div style="font-size:17px;font-weight:800;color:#0f172a;">🎓 Student 360° — All Student Actions Bound With Student</div>' +
            '<div style="font-size:12px;color:#64748b;">Master identity, course, branch &amp; fee ledger stay locked as-is — counselors only add what is needed.</div>' +
          '</div>' +
          '<button type="button" class="smyk610-close-btn" onclick="window.closeStudent360WorkspaceV610()">✕</button>' +
        '</div>' +
        '<div class="smyk610-body">' +
          '<div style="display:flex;gap:8px;margin-bottom:14px;">' +
            '<input id="smyk610StuSearchIn" type="search" placeholder="🔍 Enter Student Enrolment ID (e.g. 2610-21646), 10-Digit Mobile, or Student Name..." onkeydown="if(event.key===\'Enter\')window.lookupStudent360NowV610()" style="flex:1;padding:10px 14px;border-radius:12px;border:1px solid #94a3b8;font-size:13.5px;" />' +
            '<button type="button" class="smyk610-primary-btn" onclick="window.lookupStudent360NowV610()">Search Student →</button>' +
          '</div>' +
          '<div id="smyk610StuStage"><div style="padding:26px;text-align:center;color:#64748b;font-size:13.5px;">Search any student above to execute Due Receipts, Book Kits, Course Over/Certs, Brand Exams, GST Invoices, Transfers, Placements or Corrections without re-typing student data.</div></div>' +
        '</div>' +
      '</div>';
  }

  // Intercept any click on [data-enrol-id] across portal tables to launch Student 360° directly!
  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('[data-enrol-id]') : null;
    if (t) {
      var eid = t.getAttribute('data-enrol-id');
      if (eid && eid.length >= 4) {
        ev.preventDefault();
        window.openStudent360WorkspaceV610(eid);
      }
    }
  });

  // ==========================================================================
  // PILLAR 5: 8-MODULE UNIFIED ECOSYSTEM OPERATIONS HUB
  // ==========================================================================
  window.closeEcosystemHubV610 = function () {
    var bd = document.getElementById('smyk610EcosystemBackdrop');
    if (bd) bd.classList.remove('open');
  };

  window.openEcosystemHubV610 = function (optModKey) {
    if (typeof window.smykV600CloseAllOverlays === 'function') {
      window.smykV600CloseAllOverlays('smyk610EcosystemBackdrop');
    }
    if (optModKey) S610.activeEcoMod = optModKey;
    var bd = document.getElementById('smyk610EcosystemBackdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'smyk610EcosystemBackdrop';
      bd.addEventListener('click', function (ev) {
        if (ev.target === bd) window.closeEcosystemHubV610();
      });
      document.body.appendChild(bd);
    }
    bd.classList.add('open');
    bd.innerHTML = '<div class="smyk610-modal"><div class="smyk610-body" style="padding:32px;text-align:center;font-weight:700;color:#0071e3;">⏳ Loading Unified Operations Hub...</div></div>';
    syncHardenedDropdownsV610('');
    refreshEcosystemHubV610();
  };

  function refreshEcosystemHubV610() {
    rpcV610('getEcosystemOperationsHubV610', [getCredsV610(), ''], function (res) {
      S610.ecoData = res;
      if (res && res.modules && res.modules.length) {
        var hasCur = res.modules.some(function (m) { return m.key === S610.activeEcoMod; });
        if (!hasCur) S610.activeEcoMod = res.modules[0].key;
      }
      renderEcosystemHubDomV610();
    }, function (err) {
      var bd = document.getElementById('smyk610EcosystemBackdrop');
      if (bd) {
        bd.innerHTML = '<div class="smyk610-modal" style="max-width:540px;"><div class="smyk610-hdr"><div style="font-size:16px;font-weight:800;color:#0f172a;">🏢 Samyak Operations Hub</div><button type="button" class="smyk610-close-btn" onclick="window.closeEcosystemHubV610()">✕</button></div><div class="smyk610-body" style="padding:24px;text-align:center;"><div style="color:#dc2626;font-weight:700;margin-bottom:12px;">⚠️ ' + esc(err) + '</div><button type="button" class="smyk610-primary-btn" onclick="window.openEcosystemHubV610()">↻ Retry Now</button></div></div>';
      }
    });
  }

  window.switchEcoModTabV610 = function (modKey) {
    S610.activeEcoMod = modKey;
    renderEcosystemHubDomV610();
  };

  window.submitEcoEntryNowV610 = function () {
    var mod = S610.activeEcoMod;
    var br = document.getElementById('s610EcoBranch') ? document.getElementById('s610EcoBranch').value : '';
    var eid = document.getElementById('s610EcoEid') ? document.getElementById('s610EcoEid').value : '';
    var title = document.getElementById('s610EcoTitle') ? document.getElementById('s610EcoTitle').value : '';
    var amt = document.getElementById('s610EcoAmt') ? document.getElementById('s610EcoAmt').value : '0';
    var meta = {};
    var reqCmd = false;

    if (mod === 'EXT_FACULTY_OS') {
      meta.batchFeeRs = document.getElementById('s610ExtBatchFee') ? document.getElementById('s610ExtBatchFee').value : '0';
      reqCmd = Boolean(document.getElementById('s610ExtCmdOv') && document.getElementById('s610ExtCmdOv').checked);
    } else if (mod === 'GST_CATALYST') {
      meta.subType = document.getElementById('s610GstCatSub') ? document.getElementById('s610GstCatSub').value : 'GST_RECEIPT';
    } else if (mod === 'LEAVE_STAFF_ID') {
      meta.subType = document.getElementById('s610LveSub') ? document.getElementById('s610LveSub').value : 'STAFF_LEAVE';
      meta.backupPlan = document.getElementById('s610LveBackup') ? document.getElementById('s610LveBackup').value : '';
    }

    rpcV610('submitEcosystemModuleEntryV610', [getCredsV610(), {
      moduleKey: mod,
      branch: br,
      enrolId: eid,
      titleOrPerson: title,
      amountRs: amt,
      requestCmdOverride: reqCmd,
      meta: meta
    }], function (res) {
      notifyV610((res && res.message) || 'Saved!', false);
      refreshEcosystemHubV610();
    }, function (err) {
      notifyV610(err, true);
    });
  };

  function renderEcosystemHubDomV610() {
    var bd = document.getElementById('smyk610EcosystemBackdrop');
    if (!bd || !S610.ecoData) return;
    var d = S610.ecoData;
    var mods = d.modules || [];
    var cur = mods.filter(function (m) { return m.key === S610.activeEcoMod; })[0] || mods[0];
    if (!cur) return;
    var rows = (d.rows || []).filter(function (r) { return r.moduleKey === cur.key; });
    var branches = (S610.dropdownCache && S610.dropdownCache.dropdowns && S610.dropdownCache.dropdowns.branches) || ['RJ - Jaipur - Vaishali Nagar'];

    var extraFields = '';
    if (cur.key === 'EXT_FACULTY_OS') {
      extraFields =
        '<div class="smyk610-field"><label>Total Student Batch Fee (₹) * (Enforces &lt;= 1/3 = 33.3% Cap)</label><input id="s610ExtBatchFee" type="number" placeholder="e.g. 18000" /></div>' +
        '<div class="smyk610-field" style="display:flex;align-items:flex-end;"><label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input id="s610ExtCmdOv" type="checkbox" style="width:auto;" /> Escalate &gt;1/3 Exception to CMD</label></div>';
    } else if (cur.key === 'GST_CATALYST') {
      extraFields =
        '<div class="smyk610-field"><label>Request Type *</label><select id="s610GstCatSub"><option value="GST_RECEIPT">Official GST Tax Invoice</option><option value="CATALYST_INCENTIVE">Catalyst Referral Incentive (Requires Paid Student ID)</option></select></div>';
    } else if (cur.key === 'LEAVE_STAFF_ID') {
      extraFields =
        '<div class="smyk610-field"><label>Request Type *</label><select id="s610LveSub"><option value="STAFF_LEAVE">Staff Leave (With Batch Coverage Guard)</option><option value="STAFF_ID_CARD">Digital QR Staff ID Card</option></select></div>' +
        '<div class="smyk610-field"><label>Backup Faculty / Desk Coverage Plan *</label><input id="s610LveBackup" type="text" placeholder="Who covers active batches during leave?" /></div>';
    }

    var godownStrip = (cur.key === 'GODOWN_BOOKS' && d.godownSummary)
      ? '<div style="padding:10px 14px;border-radius:12px;background:#f0fdf4;border:1px solid #bbf7d0;margin-bottom:12px;font-size:12.5px;color:#065f46;font-weight:700;">' +
          '📦 Jaipur HO Godown Live Stock: <b>' + esc(d.godownSummary.liveGodownUnits) + ' Units</b> across 24 SKUs · Tracked Lab IT Assets: <b>' + esc(d.godownSummary.trackedBranchAssets) + ' Systems</b>' +
        '</div>'
      : '';

    bd.innerHTML =
      '<div class="smyk610-modal" role="dialog" aria-label="Unified Ecosystem Operations Hub">' +
        '<div class="smyk610-hdr">' +
          '<div>' +
            '<div style="font-size:17px;font-weight:800;color:#0f172a;">🏢 Samyak Operations Hub — Unified Native Ecosystem Modules</div>' +
            '<div style="font-size:12px;color:#64748b;">Replaces scattered Google Forms &amp; Sheets with server-verified PostgreSQL workflows and automatic business gates.</div>' +
          '</div>' +
          '<button type="button" class="smyk610-close-btn" onclick="window.closeEcosystemHubV610()">✕</button>' +
        '</div>' +
        '<div class="smyk610-body">' +
          '<div class="smyk610-act-tabs">' +
            mods.map(function (m) {
              var isAct = m.key === cur.key;
              return '<button type="button" class="smyk610-act-pill' + (isAct ? ' active' : '') + '" onclick="window.switchEcoModTabV610(\'' + esc(m.key) + '\')">' +
                '<span>' + m.icon + '</span><span>' + esc(m.label) + '</span><span class="smyk610-act-sub">' + esc(m.count) + '</span></button>';
            }).join('') +
          '</div>' +
          godownStrip +
          '<div class="smyk610-delta-box">' +
            '<div style="font-size:13.5px;font-weight:800;color:#0f172a;margin-bottom:4px;">' + cur.icon + ' ' + esc(cur.label) + '</div>' +
            '<div style="font-size:12px;color:#64748b;margin-bottom:10px;">' + esc(cur.desc) + '</div>' +
            '<div class="smyk610-form-row">' +
              '<div class="smyk610-field"><label>Center / Branch *</label><select id="s610EcoBranch">' + branches.map(function (b) { return '<option value="' + esc(b) + '">' + esc(b) + '</option>'; }).join('') + '</select></div>' +
              '<div class="smyk610-field"><label>Linked Student Enrolment ID (if applicable)</label><input id="s610EcoEid" type="text" placeholder="e.g. 2610-21646" /></div>' +
              '<div class="smyk610-field"><label>Item / Faculty / Candidate / Details *</label><input id="s610EcoTitle" type="text" placeholder="Enter SKU, trainer, scheme or audit note" /></div>' +
              '<div class="smyk610-field"><label>Amount / Payout / Score (₹)</label><input id="s610EcoAmt" type="number" value="0" /></div>' +
              extraFields +
            '</div>' +
            '<button type="button" class="smyk610-primary-btn" onclick="window.submitEcoEntryNowV610()">✓ Submit to ' + esc(cur.label) + '</button>' +
          '</div>' +
          '<table class="smyk510-clean-table">' +
            '<thead><tr><th>Ref</th><th>Branch</th><th>Student ID</th><th>Details</th><th>Amount</th><th>Status</th></tr></thead>' +
            '<tbody>' +
            (rows.length ? rows.map(function (r) {
              return '<tr><td><strong>' + esc(r.recId) + '</strong></td><td>' + esc(r.branch) + '</td>' +
                '<td>' + (r.enrolId ? '<a href="#" data-enrol-id="' + esc(r.enrolId) + '" style="color:#0071e3;font-weight:700;">' + esc(r.enrolId) + '</a>' : '—') + '</td>' +
                '<td>' + esc(r.titleOrPerson) + '</td><td>' + (r.amountRs > 0 ? fmtRs(r.amountRs) : '—') + '</td>' +
                '<td><span style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:#eff6ff;color:#1d4ed8;">' + esc(r.status) + '</span></td></tr>';
            }).join('') : '<tr><td colspan="6" style="text-align:center;padding:18px;color:#64748b;">No records in this module for your scope yet.</td></tr>') +
            '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';
  }

  function tickV610() {
    mountSmartAutofillBarsOnFormsV610();
    var adBr = document.getElementById('adBranch');
    if (adBr && !adBr.getAttribute('data-v610-sig')) {
      syncHardenedDropdownsV610(adBr.value || '');
    }
  }

  setTimeout(tickV610, 450);
  setInterval(tickV610, 1800);
})();

window.openStudent360WorkspaceV610 = function (initialQuery, optDefaultAction) {
  if (typeof window.openStudent360FullPageV660 === 'function') {
    return window.openStudent360FullPageV660(initialQuery || '', optDefaultAction || '');
  }
  return window.__openLegacyStudent360ModalV610(initialQuery, optDefaultAction);
};
