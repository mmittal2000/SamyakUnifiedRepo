window.__SMYK_BIR_V289__=1;(function(){
  if(window.__SMYK_BIR_CLIENT_ACTIVE_V289__)return;
  window.__SMYK_BIR_CLIENT_ACTIVE_V289__=true;

  try{
    if(localStorage.getItem("SMYK_RANK_SCHEMA_VER")!=="510_NATIVE_SQL_CLEAN_VY"){
      var rmKeys=[];
      for(var ki=0;ki<localStorage.length;ki++){
        var kn=localStorage.key(ki)||"";
        if(/PERF|RANK|ARENA|VAULT265_PERF|VAULT266_PERF|smyak_instant_perf|TURBO_IDB/i.test(kn))rmKeys.push(kn);
      }
      rmKeys.forEach(function(k){try{localStorage.removeItem(k);}catch(_e){}});
      localStorage.setItem("SMYK_RANK_SCHEMA_VER","510_NATIVE_SQL_CLEAN_VY");
    }
  }catch(_eLs){}

  var PLANNER={rows:[],curMonthLabel:"December 2026",lastMonthLabel:"November 2026"};

  function fmtInr_(n){
    var v=Math.round(Number(n)||0);
    return (v<0?"-\u20B9":"\u20B9")+Math.abs(v).toLocaleString("en-IN");
  }
  function esc_(s){
    return String(s===null||s===undefined?"":s)
      .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }
  function shortBranch_(raw){
    return String(raw||"").replace(/^#\d+\s+/,"").replace(/\s*\u2022\s*Rev[\s\S]*$/i,"").replace(/^[A-Z]{2}\s*-\s*/i,"").trim();
  }
  function viewerCanSeeBrandOwned_(perf){
    try{
      if(perf&&perf.ownershipAccess&&typeof perf.ownershipAccess.canSeeBrandOwned==="boolean"){
        return Boolean(perf.ownershipAccess.canSeeBrandOwned);
      }
      if(typeof state==="object"&&state){
        if(state.ownershipAccess&&typeof state.ownershipAccess.canSeeBrandOwned==="boolean"){
          return Boolean(state.ownershipAccess.canSeeBrandOwned);
        }
        var roleUp=String((state.user&&state.user.role)||"").toUpperCase();
        if(/PARTNER|FRANCHISE/.test(roleUp))return false;
        if(typeof state.isBrandOwned==="boolean")return Boolean(state.isBrandOwned);
      }
    }catch(_e){}
    return false;
  }
  function isStrictFounderClient_(){
    try{
      if(typeof state==="undefined"||!state||state.isImpersonating)return false;
      var em=String((state.user&&state.user.email)||(state.creds&&state.creds.email)||state.email||"").trim().toLowerCase();
      return em==="mmittal2000@gmail.com";
    }catch(_e){return false;}
  }
  function callServerRpc_(fnName,args,onOk,onErr){
    if(typeof window.v205_rpc==="function"){
      try{
        window.v205_rpc(fnName,args,function(res){if(onOk)onOk(res);},function(err){if(onErr)onErr(err);});
        return;
      }catch(_eV){}
    }
    if(window.google&&google.script&&google.script.run){
      var runner=google.script.run.withSuccessHandler(function(res){if(onOk)onOk(res);});
      if(onErr)runner=runner.withFailureHandler(function(err){onErr(err);});
      runner[fnName].apply(runner,args);
    }
  }

  /* Enforce viewer-specific defaults:
   * 1. Period ALWAYS defaults to 'currentMonth' (This Month) EVERYWHERE.
   * 2. Brand-Owned staff ALWAYS default to 'BO' (Brand-Owned); everyone else defaults to 'ALL'.
   * 3. Partners NEVER get 'BO' or 'PARTNER' filter states. */
  function syncViewerPerfDefaults_(perf){
    if(typeof state!=="object"||!state)return;
    var canBo=viewerCanSeeBrandOwned_(perf);
    var userKey=String((state.user&&state.user.email)||"anon").toLowerCase()+"::"+String((state.creds&&state.creds.impersonateEmail)||"").toLowerCase()+"::"+(canBo?"BO":"ALL");
    if(state.__smykPerfInitKeyV289!==userKey){
      state.perfPeriod="currentMonth";
      state.perfIncTab="currentMonth";
      state.perfGamTab="currentMonth";
      state.perfAllBrFilterV131=canBo?"BO":"ALL";
      state.__smykPerfInitKeyV289=userKey;
    }
    if(!state.perfPeriod)state.perfPeriod="currentMonth";
    if(!state.perfIncTab)state.perfIncTab="currentMonth";
    if(!state.perfGamTab)state.perfGamTab="currentMonth";
    if(!canBo){
      if(state.perfAllBrFilterV131==="BO"||state.perfAllBrFilterV131==="PARTNER"||!state.perfAllBrFilterV131){
        state.perfAllBrFilterV131="ALL";
      }
    }else if(!state.perfAllBrFilterV131){
      state.perfAllBrFilterV131="BO";
    }
    state.perfBranchSortV131="MONEY";
  }

  /* Strict Partner Confidentiality Scrub across the entire Portal DOM:
   * Partners never see "Brand-Owned" / "Brand Only" buttons, filters, optgroups, or placeholders. */
  function scrubBrandLabelsForPartnerDom_(perf){
    if(viewerCanSeeBrandOwned_(perf))return;
    try{
      ["wsBrand","sScopeModeBtnV123","cScopeModeBtnV123","smykSheetIncentiveProjV268"].forEach(function(id){
        var el=document.getElementById(id);
        if(el){el.style.display="none";if(id==="smykSheetIncentiveProjV268"&&el.parentNode)el.parentNode.removeChild(el);}
      });
      var optgroups=document.querySelectorAll("optgroup[label]");
      for(var i=0;i<optgroups.length;i++){
        var lbl=optgroups[i].getAttribute("label")||"";
        if(/brand[\s\-]*owned|brand[\s\-]*only/i.test(lbl)){
          var cleanLbl=lbl
            .replace(/Counselors\s*\(Brand[\s\-]*Owned\s*(?:&|\/|and)\s*Partner\)/gi,"All Samyak Counselors")
            .replace(/Faculty\s*\(Brand[\s\-]*Owned\s*(?:&|\/|and)\s*Partner\)/gi,"All Samyak Faculty")
            .replace(/Brand[\s\-]*Owned\s+Counselors/gi,"Samyak HQ & Network Counselors")
            .replace(/Brand[\s\-]*Owned\s+Faculty/gi,"Samyak HQ & Network Faculty")
            .replace(/Brand[\s\-]*Owned/gi,"Samyak");
          optgroups[i].setAttribute("label",cleanLbl);
        }
      }
      var opts=document.querySelectorAll("select option");
      for(var j=0;j<opts.length;j++){
        var ov=opts[j].value||"",ot=opts[j].textContent||"";
        if(ov==="BO"||ov==="BRAND_OWNED"||/^\s*Brand[\s\-]*(Owned|Only)\s*$/i.test(ot)){
          if(opts[j].parentNode)opts[j].parentNode.removeChild(opts[j]);
        }else if(/brand[\s\-]*owned|brand[\s\-]*only/i.test(ot)){
          opts[j].textContent=ot
            .replace(/\s*\(Brand[\s\-]*Owned\s*(?:\/|&|and)\s*Partner\)/gi,"")
            .replace(/\s*\(Brand[\s\-]*Owned\)/gi,"")
            .replace(/Brand[\s\-]*Owned/gi,"Samyak");
        }
      }
      var banners=document.querySelectorAll(".smyk44-form-top-track-bar strong, #analyticsWrap p, .perf-card p");
      for(var k=0;k<banners.length;k++){
        var bt=banners[k].textContent||"";
        if(/brand[\s\-]*(?:owned|only)/i.test(bt)){
          banners[k].textContent=bt.replace(/Partner\s*&\s*Brand[\s\-]*Owned\s*Centers/gi,"Samyak Centers").replace(/Brand[\s\-]*(?:Owned|Only)/gi,"Samyak");
        }
      }
      var allBtns=document.querySelectorAll("button, label");
      for(var b=0;b<allBtns.length;b++){
        var btxt=(allBtns[b].textContent||"").trim();
        if(/^(?:[^A-Za-z0-9]*\s*)?Brand[\s\-]*(?:Owned|Only)$/i.test(btxt)){
          if(allBtns[b].parentNode)allBtns[b].parentNode.removeChild(allBtns[b]);
        }
      }
      var helpEls=document.querySelectorAll("[data-help-body],[data-help-title],[title]");
      for(var h=0;h<helpEls.length;h++){
        ["data-help-body","data-help-title","title"].forEach(function(attr){
          var av=helpEls[h].getAttribute(attr);
          if(av&&/brand[\s\-]*(?:owned|only)/i.test(av)){
            helpEls[h].setAttribute(attr,av.replace(/Brand[\s\-]*(?:Owned|Only)/gi,"Samyak"));
          }
        });
      }
    }catch(_eScrub){}
  }

  function compareIncentiveThenRevenue_(a,b){
    var ia=Number(a.incentiveRs!==undefined?a.incentiveRs:a.incentive)||0;
    var ib=Number(b.incentiveRs!==undefined?b.incentiveRs:b.incentive)||0;
    if(ib!==ia)return ib-ia;
    var ra=Number(a.amtRs!==undefined?a.amtRs:a.revenue)||0;
    var rb=Number(b.amtRs!==undefined?b.amtRs:b.revenue)||0;
    if(rb!==ra)return rb-ra;
    var ca=(Number(a.admCount)||0)+(Number(a.dueCount)||0);
    var cb=(Number(b.admCount)||0)+(Number(b.dueCount)||0);
    if(cb!==ca)return cb-ca;
    var ba=Number(a.benchmarkRs!==undefined?a.benchmarkRs:a.benchmark)||0;
    var bb=Number(b.benchmarkRs!==undefined?b.benchmarkRs:b.benchmark)||0;
    return bb-ba;
  }

  function comparePartnerCleanCollection_(a,b){
    var ra=Number(a.amtRs!==undefined?a.amtRs:(a._amt||0))||0;
    var rb=Number(b.amtRs!==undefined?b.amtRs:(b._amt||0))||0;
    if(rb!==ra)return rb-ra;
    var ca=(Number(a.admCount)||0)+(Number(a.dueCount)||0);
    var cb=(Number(b.admCount)||0)+(Number(b.dueCount)||0);
    if(cb!==ca)return cb-ca;
    return (Number(a.rank)||999)-(Number(b.rank)||999);
  }

  function renderMedal_(rk){
    if(rk===1)return '<span style="font-size:15px;">\uD83E\uDD47</span>';
    if(rk===2)return '<span style="font-size:15px;">\uD83E\uDD48</span>';
    if(rk===3)return '<span style="font-size:15px;">\uD83E\uDD49</span>';
    return '<span style="display:inline-block;min-width:24px;padding:1px 5px;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:11px;font-weight:800;text-align:center;">#'+rk+'</span>';
  }

  function buildThisMonthFirstTabsHtml_(pk,pLabels,fnName){
    var fn=fnName||"setPerfPeriod";
    var lbl=pLabels||{};
    return '<div class="smyk289-ptabs" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">'
      +'<button type="button" class="gen-stab'+(pk==="currentMonth"?" active":"")+'" onclick="'+fn+'(\'currentMonth\')">\uD83D\uDCC5 '+esc_(lbl.currentMonth||"This Month")+'</button>'
      +'<button type="button" class="gen-stab'+(pk==="lastMonth"?" active":"")+'" onclick="'+fn+'(\'lastMonth\')">\u23EA '+esc_(lbl.lastMonth||"Last Month")+'</button>'
      +'<button type="button" class="gen-stab'+(pk==="thisWeek"?" active":"")+'" onclick="'+fn+'(\'thisWeek\')">\uD83D\uDCC6 '+esc_(lbl.thisWeek||"This Week (7d)")+'</button>'
      +'<button type="button" class="gen-stab'+(pk==="today"?" active":"")+'" onclick="'+fn+'(\'today\')">\u26A1 '+esc_(lbl.today||"Today")+'</button>'
      +'</div>';
  }

  function filterRowsForScope_(rows,brType,canBo){
    var arr=(rows||[]).slice();
    if(canBo){
      if(brType==="BO")arr=arr.filter(function(x){return Boolean(x.isBrandOwned);});
      else if(brType==="ARPITA")arr=arr.filter(function(x){return Boolean(x.isArpitaOwned);});
      else if(brType==="MAMTA")arr=arr.filter(function(x){return Boolean(x.isMamtaOwned);});
      else if(brType==="PARTNER")arr=arr.filter(function(x){return !x.isBrandOwned&&!x.isArpitaOwned&&!x.isMamtaOwned;});
      arr.sort(compareIncentiveThenRevenue_);
    }else{
      if(brType==="ARPITA")arr=arr.filter(function(x){return Boolean(x.isArpitaOwned);});
      else if(brType==="MAMTA")arr=arr.filter(function(x){return Boolean(x.isMamtaOwned);});
      arr.sort(comparePartnerCleanCollection_);
    }
    return arr;
  }

  function topWinnerForPeriod_(periods,pk,brType,canBo){
    var arr=filterRowsForScope_((periods&&periods[pk])||[],brType,canBo);
    if(!arr.length)return "\u2014";
    var t=arr[0];
    var sb=shortBranch_(t.branch);
    if(canBo&&(Number(t.incentiveRs)||0)>0){
      return sb+" ("+fmtInr_(t.incentiveRs)+" Inc)";
    }
    if(canBo&&(Number(t.amtRs)||0)>0){
      return sb+" ("+fmtInr_(t.amtRs)+")";
    }
    return sb;
  }

  function buildUnifiedRankingCardHtml_(perf,pk,pLabels,brType,oa){
    var canBo=Boolean(oa&&oa.canSeeBrandOwned);
    var periods=(perf&&perf.periods)||{};
    var raw=filterRowsForScope_(periods[pk]||[],brType,canBo);
    var periodTabs=buildThisMonthFirstTabsHtml_(pk,pLabels,"setPerfPeriod");

    /* PARTNER VIEW: Clean All-Samyak Branch Ranking — ZERO Brand-Owned filter/dropdown/benchmarks/incentives! */
    if(!canBo){
      var showPartnerGroupSel=Boolean(oa&&(oa.canSeeArpitaOwned||oa.canSeeMamtaOwned));
      var partnerScopeSel=showPartnerGroupSel?(
        '<select onchange="setPerfBranchScopeFilterV131(this.value)" style="padding:5px 10px;border-radius:8px;border:1px solid #cbd5e1;font-size:11.5px;font-weight:800;background:#f8fafc;color:#0f172a;">'
        +'<option value="ALL"'+(brType==="ALL"?" selected":"")+'>All Samyak Centers</option>'
        +(oa.canSeeArpitaOwned?'<option value="ARPITA"'+(brType==="ARPITA"?" selected":"")+'>My Group Centers</option>':"")
        +(oa.canSeeMamtaOwned?'<option value="MAMTA"'+(brType==="MAMTA"?" selected":"")+'>My Group Centers</option>':"")
        +'</select>'
      ):"";

      var maxAmtP=1,myRankP=[];
      raw.forEach(function(r,idx){
        var v=Number(r.amtRs||r._amt)||0;
        if(v>maxAmtP)maxAmtP=v;
        if(r.isMyBranch)myRankP.push("#"+(idx+1)+" "+shortBranch_(r.branch));
      });
      var showMoneyP=Boolean(perf&&perf.canSeeExactMoney);
      var rowsPartnerHtml=raw.length?raw.map(function(b,idx){
        var rk=idx+1;
        var sb=shortBranch_(b.branch);
        var rev=Number(b.amtRs||b._amt)||0;
        var pct=maxAmtP>1&&rev>0?Math.min(100,Math.max(5,Math.round((rev/maxAmtP)*100))):Math.min(100,Math.max(5,Number(b.scorePct)||10));
        var ac=Number(b.admCount)||0,dc=Number(b.dueCount)||0;
        var admTxt=ac+" Adm"+(dc>0?(' <span style="font-size:10.5px;color:#64748b;font-weight:600;">(+'+dc+' Due)</span>'):"");
        var myTag=b.isMyBranch?' <span style="font-size:10px;font-weight:900;background:#fde047;color:#713f12;padding:1px 6px;border-radius:999px;">\u2B50 Your Center</span>':"";
        var trBg=b.isMyBranch?"background:#fefce8;":"";
        return '<tr style="'+trBg+'">'
          +'<td style="font-weight:800;color:#0f172a;white-space:nowrap;"><span style="display:inline-block;width:32px;">'+renderMedal_(rk)+'</span>'+esc_(sb)+myTag+'</td>'
          +(showMoneyP?'<td style="text-align:right;font-weight:800;color:#0369a1;white-space:nowrap;">'+fmtInr_(rev)+'</td>':"")
          +'<td style="min-width:140px;"><div class="bar-track" style="height:9px;"><div class="bar-fill'+(rk<=3?" orange":"")+'" style="width:'+pct+'%;"></div></div></td>'
          +'<td style="text-align:right;font-weight:800;color:#1d4ed8;white-space:nowrap;">'+admTxt+'</td>'
          +'<td style="text-align:right;font-weight:700;color:#15803d;white-space:nowrap;">'+((b.recdPct!==undefined?b.recdPct:100)+"% Recd")+'</td>'
          +'</tr>';
      }).join(""):'<tr><td colspan="5" style="padding:18px;text-align:center;color:#64748b;">No collections recorded in this month yet.</td></tr>';

      var subP='All-India Samyak Center Standings'+(myRankP.length?(' &bull; <strong style="color:#b45309;">Your Standing: '+esc_(myRankP.join(", "))+'</strong>'):"");
      return '<div id="smykUnifiedBranchRankV268" class="perf-card" style="margin-bottom:14px;border-top:4px solid #1d4ed8;">'
        +'<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;margin-bottom:10px;">'
        +'<div><h3 style="margin:0;border:none;padding:0;">\uD83C\uDFC6 All-Branch Performance Ranking ('+raw.length+' Active Centers)</h3>'
        +'<div style="font-size:11.5px;color:#475569;margin-top:2px;">'+subP+'</div></div>'
        +(partnerScopeSel?('<div>'+partnerScopeSel+'</div>'):"")
        +'</div>'
        +periodTabs
        +'<div style="max-height:430px;overflow-y:auto;border:1px solid #e2e8f0;border-radius:10px;">'
        +'<table class="smyk268-tbl"><thead><tr>'
        +'<th>Rank &amp; Center</th>'
        +(showMoneyP?'<th style="text-align:right;">Total Collection</th>':"")
        +'<th>Collection Pace</th>'
        +'<th style="text-align:right;">Admissions</th>'
        +'<th style="text-align:right;">Fee Recd %</th>'
        +'</tr></thead><tbody>'+rowsPartnerHtml+'</tbody></table></div></div>';
    }

    /* BRAND-OWNED STAFF & HQ VIEW: Default 'BO' (Brand-Owned), Month-Sheet Benchmark, Incentive & Live Revenue */
    var totalInc=0,earnedCnt=0,totalRev=0,myStanding=[];
    raw.forEach(function(r,idx){
      var inc=Number(r.incentiveRs)||0;
      totalRev+=(Number(r.amtRs)||0);
      if(inc>0){totalInc+=inc;earnedCnt++;}
      if(r.isMyBranch)myStanding.push("#"+(idx+1)+" "+shortBranch_(r.branch));
    });

    var scopeSel='<select onchange="setPerfBranchScopeFilterV131(this.value)" style="padding:5px 10px;border-radius:8px;border:1.5px solid #93c5fd;font-size:11.5px;font-weight:800;background:#eff6ff;color:#1e3a8a;">'
      +'<option value="BO"'+(brType==="BO"?" selected":"")+'>Brand-Owned</option>'
      +'<option value="ALL"'+(brType==="ALL"?" selected":"")+'>All Samyak Branches</option>'
      +(oa.canSeeArpitaOwned?'<option value="ARPITA"'+(brType==="ARPITA"?" selected":"")+'>Arpita Owned</option>':"")
      +(oa.canSeeMamtaOwned?'<option value="MAMTA"'+(brType==="MAMTA"?" selected":"")+'>Mamta Owned</option>':"")
      +'<option value="PARTNER"'+(brType==="PARTNER"?" selected":"")+'>Other Partner Centers</option>'
      +'</select>';

    var founderBtn=isStrictFounderClient_()?(
      '<button type="button" class="smyk268-fbtn" onclick="window.openFounderBenchmarkPlannerV268()">\u2699\uFE0F Plan Benchmarks</button>'
    ):"";

    var bmkHdr=(pk==="today")?"Benchmark (Day)":(pk==="thisWeek"?"Benchmark (7d)":"Monthly Benchmark");
    var maxRev=1;
    raw.forEach(function(r){if((Number(r.amtRs)||0)>maxRev)maxRev=Number(r.amtRs)||1;});

    var rowsHtml=raw.length?raw.map(function(b,idx){
      var rk=idx+1;
      var sb=shortBranch_(b.branch);
      var bmk=Number(b.benchmarkRs)||0;
      var inc=Number(b.incentiveRs)||0;
      var rev=Number(b.amtRs)||0;
      var hasBmk=bmk>0;
      var earned=inc>0;
      var pct=hasBmk?Math.min(100,Math.max(0,Math.round((rev/bmk)*100))):Math.min(100,Math.max(4,Math.round((rev/maxRev)*100)));
      var ac=Number(b.admCount)||0,dc=Number(b.dueCount)||0;
      var admTxt=ac+" Adm"+(dc>0?(' <span style="font-size:10.5px;color:#64748b;font-weight:600;">(+'+dc+' Due)</span>'):"");
      var myTag=b.isMyBranch?' <span style="font-size:10px;font-weight:900;background:#fde047;color:#713f12;padding:1px 6px;border-radius:999px;">\u2B50 Your Branch</span>':"";
      var trBg=b.isMyBranch?"background:#fefce8;":(earned?"background:#f0fdf4;":"");
      return '<tr style="'+trBg+'">'
        +'<td style="font-weight:800;color:#0f172a;white-space:nowrap;"><span style="display:inline-block;width:32px;">'+renderMedal_(rk)+'</span>'+esc_(sb)+myTag+'</td>'
        +'<td style="text-align:right;font-weight:900;font-size:13px;color:'+(earned?"#15803d":"#64748b")+';white-space:nowrap;">'+(hasBmk?fmtInr_(inc):"\u2014")+'</td>'
        +'<td style="text-align:right;font-weight:700;color:#334155;white-space:nowrap;">'+(hasBmk?fmtInr_(bmk):"\u2014")+'</td>'
        +'<td style="text-align:right;font-weight:800;color:#0369a1;white-space:nowrap;">'+fmtInr_(rev)+'</td>'
        +'<td style="min-width:130px;"><div style="display:flex;align-items:center;gap:6px;"><div class="bar-track" style="flex:1;height:8px;"><div class="bar-fill '+(earned?"green":"orange")+'" style="width:'+Math.max(4,pct)+'%;"></div></div><span style="font-size:10.5px;font-weight:800;color:'+(earned?"#15803d":"#475569")+';min-width:34px;text-align:right;">'+(hasBmk?(pct+"%"):"")+'</span></div></td>'
        +'<td style="text-align:right;font-weight:800;color:#1d4ed8;white-space:nowrap;">'+admTxt+'</td>'
        +'</tr>';
    }).join(""):'<tr><td colspan="6" style="padding:18px;text-align:center;color:#64748b;">No fee collections recorded in this duration yet.</td></tr>';

    var subLine='Ranked by Sheet Incentive first, followed by Total Revenue till date &bull; <strong style="color:#0369a1;">Total Revenue: '+fmtInr_(totalRev)+'</strong>';
    if(earnedCnt>0)subLine+=' &bull; <strong style="color:#15803d;">Incentive Pool: '+fmtInr_(totalInc)+' ('+earnedCnt+' earned)</strong>';
    if(myStanding.length)subLine+=' &bull; <strong style="color:#b45309;">Your Standing: '+esc_(myStanding.join(", "))+'</strong>';

    return '<div id="smykUnifiedBranchRankV268" class="perf-card" style="margin-bottom:14px;border-top:4px solid #1d4ed8;">'
      +'<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;margin-bottom:10px;">'
      +'<div><h3 style="margin:0;border:none;padding:0;">\uD83C\uDFC6 Branch Incentive &amp; Revenue Ranking ('+raw.length+' Active Branches)</h3>'
      +'<div style="font-size:11.5px;color:#475569;margin-top:2px;">'+subLine+'</div></div>'
      +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">'+scopeSel+founderBtn+'</div>'
      +'</div>'
      +periodTabs
      +'<div style="max-height:430px;overflow-y:auto;border:1px solid #e2e8f0;border-radius:10px;">'
      +'<table class="smyk268-tbl"><thead><tr>'
      +'<th>Rank &amp; Branch</th>'
      +'<th style="text-align:right;">Branch Incentive</th>'
      +'<th style="text-align:right;">'+bmkHdr+'</th>'
      +'<th style="text-align:right;">Total Revenue</th>'
      +'<th>Benchmark Progress</th>'
      +'<th style="text-align:right;">Admissions</th>'
      +'</tr></thead><tbody>'+rowsHtml+'</tbody></table></div></div>';
  }

  function buildSheetIncentiveProjectionCardHtml_(perf){
    if(!viewerCanSeeBrandOwned_(perf))return "";
    var inc=perf&&perf.incentives;
    if(!inc||(!inc.currentMonth&&!inc.lastMonth))return "";
    var tabKey=(typeof state==="object"&&state&&state.perfIncTab==="lastMonth"&&inc.lastMonth)?"lastMonth":"currentMonth";
    var active=inc[tabKey]||inc.currentMonth||inc.lastMonth;
    if(!active||!Array.isArray(active.items)||!active.items.length)return "";

    var items=active.items.slice().sort(compareIncentiveThenRevenue_);
    var tabsHtml='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">'
      +(inc.currentMonth?'<button type="button" class="gen-stab'+(tabKey==="currentMonth"?" active":"")+'" onclick="setPerfIncTab(\'currentMonth\')">\uD83D\uDCC5 Current Month Projection ('+inc.currentMonth.items.length+')</button>':"")
      +(inc.lastMonth?'<button type="button" class="gen-stab'+(tabKey==="lastMonth"?" active":"")+'" onclick="setPerfIncTab(\'lastMonth\')">\u23EA Last Month Incentive ('+(inc.lastMonth.earnedBranches||0)+'/'+inc.lastMonth.items.length+' Earned)</button>':"")
      +'</div>';

    var cardsHtml=items.map(function(x,idx){
      var rk=idx+1;
      var sb=shortBranch_(x.canonicalBranch||x.branch);
      var bmk=Number(x.benchmark)||0;
      var incVal=Number(x.incentive)||0;
      var rev=Number(x.revenue||x.amtRs)||0;
      var adm=Number(x.admCount)||0;
      var earned=incVal>0;
      var pct=bmk>0?Math.min(100,Math.max(0,Math.round((rev/bmk)*100))):0;
      return '<div style="background:'+(earned?"#f0fdf4":"#f8fafc")+';border:1px solid '+(earned?"#86efac":"#e2e8f0")+';border-radius:10px;padding:10px 12px;">'
        +'<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">'
        +'<div style="font-weight:800;font-size:12.5px;color:#0f172a;display:flex;align-items:center;gap:5px;">'+renderMedal_(rk)+'<span>'+esc_(sb)+'</span></div>'
        +'<span style="font-weight:900;font-size:13px;color:'+(earned?"#15803d":"#64748b")+';">'+fmtInr_(incVal)+'</span>'
        +'</div>'
        +'<div style="display:flex;justify-content:space-between;font-size:11px;color:#475569;margin:4px 0 3px;font-weight:700;">'
        +'<span>Monthly Benchmark: '+fmtInr_(bmk)+'</span>'
        +'<span style="color:#0369a1;">'+pct+'%</span>'
        +'</div>'
        +'<div style="display:flex;justify-content:space-between;font-size:11px;color:#64748b;margin-bottom:6px;">'
        +'<span>Revenue Till Date: <strong style="color:#0f172a;">'+fmtInr_(rev)+'</strong></span>'
        +'<span>'+adm+' Adm</span>'
        +'</div>'
        +'<div class="bar-track" style="height:8px;"><div class="bar-fill '+(earned?"green":"orange")+'" style="width:'+Math.max(earned?10:3,pct)+'%;"></div></div>'
        +'</div>';
    }).join("");

    return '<div id="smykSheetIncentiveProjV268" class="perf-card" style="margin-bottom:14px;border-top:4px solid #15803d;">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">'
      +'<div><h3 style="margin:0;border:none;padding:0;">\uD83D\uDCB0 Brand-Owned Branch Incentive Projection</h3>'
      +'<div style="font-size:11.5px;color:#15803d;font-weight:700;margin-top:2px;">Total Incentive Pool: '+fmtInr_(active.totalIncentive||0)+' &bull; '+(active.earnedBranches||0)+' of '+items.length+' branches in incentive zone &bull; Ranked by Incentive then Revenue</div></div>'
      +'<span class="badge badge-ok">Brand-Owned Exclusive</span>'
      +'</div>'
      +tabsHtml
      +'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(245px,1fr));gap:10px;max-height:390px;overflow-y:auto;">'+cardsHtml+'</div>'
      +'</div>';
  }

  function buildFounderBannerHtml_(perf){
    if(!isStrictFounderClient_()||!perf||!perf.isFounderBenchmarkOwner)return "";
    var q=perf.founderQuickSummary||{};
    var warnTxt=(q.belowCostCount>0)
      ?(' &bull; <span style="color:#fca5a5;">'+q.belowCostCount+' branch(es) currently below Expense Floor in sheet</span>')
      :' &bull; <span style="color:#86efac;">All benchmarks above Expense Floor</span>';
    return '<div class="smyk268-fbar">'
      +'<div><div style="font-size:11px;font-weight:900;color:#fbbf24;letter-spacing:.04em;text-transform:uppercase;">\uD83D\uDD12 Private Benchmark Planner (Visible Only in Your Login)</div>'
      +'<div style="font-size:12.5px;font-weight:800;margin-top:2px;">Month Revenue (27 Branches): <span style="color:#38bdf8;">'+fmtInr_(q.decLive27||0)+'</span> &bull; Sheet Benchmark Total: <span style="color:#fde68a;">'+fmtInr_(q.decSheetBenchSum27||0)+'</span>'+warnTxt+'</div></div>'
      +'<button type="button" class="smyk268-fbtn" onclick="window.openFounderBenchmarkPlannerV268()">\u2699\uFE0F Review &amp; Finalise Benchmarks</button>'
      +'</div>';
  }

  function buildTop5KpisHtml_(perf,pk,pLabels,brType,canBo){
    var s=(perf&&perf.summary)||{};
    var periods=(perf&&perf.periods)||{};
    var topCur=topWinnerForPeriod_(periods,"currentMonth",brType,canBo);
    var topLast=topWinnerForPeriod_(periods,"lastMonth",brType,canBo);
    var topWeek=topWinnerForPeriod_(periods,"thisWeek",brType,canBo);
    var topDay=topWinnerForPeriod_(periods,"today",brType,canBo);
    var addCurArr=(perf.addedByRankings&&perf.addedByRankings.currentMonth&&(perf.addedByRankings.currentMonth.byMoney||perf.addedByRankings.currentMonth.byCount))||[];
    var topAddedCur=addCurArr.length?(addCurArr[0].name+" ("+addCurArr[0].count+" Adm)"):(s.topAddedCurMonth||s.topAddedWeek||s.topActiveUser||"\u2014");
    var scopeTag=(canBo&&brType==="BO")?" \u2022 Brand-Owned":"";
    return '<div class="perf-kpis" style="grid-template-columns:repeat(auto-fit,minmax(185px,1fr));">'
      +'<div class="perf-kpi blue" style="cursor:pointer;'+(pk==="currentMonth"?"outline:2px solid #2563eb;":"")+'" onclick="setPerfPeriod(\'currentMonth\')"><div class="lbl">\uD83D\uDCC5 #1 ('+esc_((pLabels.currentMonth||s.curMonthLabel||"This Month")+scopeTag)+')</div><div class="val" style="font-size:14.5px;">'+esc_(topCur)+'</div></div>'
      +'<div class="perf-kpi" style="cursor:pointer;'+(pk==="lastMonth"?"outline:2px solid #2563eb;":"")+'" onclick="setPerfPeriod(\'lastMonth\')"><div class="lbl">\uD83D\uDCC8 #1 ('+esc_((pLabels.lastMonth||s.lastMonthLabel||"Last Month")+scopeTag)+')</div><div class="val" style="font-size:14.5px;">'+esc_(topLast)+'</div></div>'
      +'<div class="perf-kpi" style="cursor:pointer;border-left-color:#0284c7;'+(pk==="thisWeek"?"outline:2px solid #0284c7;":"")+'" onclick="setPerfPeriod(\'thisWeek\')"><div class="lbl">\uD83D\uDCC6 #1 This Week (7d'+esc_(scopeTag)+')</div><div class="val" style="font-size:14.5px;">'+esc_(topWeek)+'</div></div>'
      +'<div class="perf-kpi orange" style="cursor:pointer;'+(pk==="today"?"outline:2px solid #d97706;":"")+'" onclick="setPerfPeriod(\'today\')"><div class="lbl">\uD83C\uDFC6 #1 Today'+esc_(scopeTag)+'</div><div class="val" style="font-size:14.5px;">'+esc_(topDay)+'</div></div>'
      +'<div class="perf-kpi green"><div class="lbl">\uD83C\uDF1F #1 Added By (This Month)</div><div class="val" style="font-size:14px;">'+esc_(topAddedCur)+'</div></div>'
      +'</div>';
  }

  function reorderPeriodButtonsInContainer_(root,pk,pLabels){
    if(!root)return;
    var btns=root.querySelectorAll("button[onclick*=\"setPerfPeriod(\"]");
    var groups=[];
    for(var i=0;i<btns.length;i++){
      var par=btns[i].parentElement;
      if(par&&groups.indexOf(par)===-1)groups.push(par);
    }
    var order=["currentMonth","lastMonth","thisWeek","today"];
    groups.forEach(function(par){
      var map={};
      var ch=par.querySelectorAll("button[onclick*=\"setPerfPeriod(\"]");
      for(var j=0;j<ch.length;j++){
        var oc=ch[j].getAttribute("onclick")||"";
        for(var k=0;k<order.length;k++){
          if(oc.indexOf("'"+order[k]+"'")!==-1)map[order[k]]=ch[j];
        }
      }
      order.forEach(function(key){
        if(map[key])par.appendChild(map[key]);
      });
    });
  }

  function enhancePerformanceDom_(perf){
    var wrap=document.getElementById("genericRichWrap");
    if(!wrap||!perf)return;
    syncViewerPerfDefaults_(perf);
    var canBo=viewerCanSeeBrandOwned_(perf);
    var pk=(typeof state==="object"&&state&&state.perfPeriod)?state.perfPeriod:"currentMonth";
    var brType=(typeof state==="object"&&state&&state.perfAllBrFilterV131)?state.perfAllBrFilterV131:(canBo?"BO":"ALL");
    if(!canBo&&(brType==="BO"||brType==="PARTNER"))brType="ALL";
    var pLabels=(perf.periods&&perf.periods.labels)||{};
    var oa=perf.ownershipAccess||(typeof state==="object"&&state&&state.ownershipAccess)||{};
    oa={
      canSeeBrandOwned:canBo,
      canSeeArpitaOwned:Boolean(oa.canSeeArpitaOwned),
      canSeeMamtaOwned:Boolean(oa.canSeeMamtaOwned)
    };

    var kpiGrid=wrap.querySelector(".perf-kpis");
    if(kpiGrid){
      kpiGrid.outerHTML=buildTop5KpisHtml_(perf,pk,pLabels,brType,canBo);
    }

    var cards=wrap.querySelectorAll(".perf-card");
    for(var i=0;i<cards.length;i++){
      var h3=cards[i].querySelector("h3");
      var titleTxt=h3?(h3.textContent||""):"";
      if(cards[i].id==="smykUnifiedBranchRankV268"||/All-Branch Performance Ranking|Branch Performance Ranking|Branch Incentive.*Ranking/i.test(titleTxt)){
        cards[i].outerHTML=buildUnifiedRankingCardHtml_(perf,pk,pLabels,brType,oa);
      }else if(cards[i].id==="smykSheetIncentiveProjV268"||cards[i].id==="smykProRataIncCard257"||/Brand-Owned Branch Incentive|Pro-Rata Benchmark/i.test(titleTxt)){
        if(!canBo){
          cards[i].outerHTML="";
        }else{
          var projHtml=buildSheetIncentiveProjectionCardHtml_(perf);
          if(projHtml)cards[i].outerHTML=projHtml;
        }
      }
    }

    reorderPeriodButtonsInContainer_(wrap,pk,pLabels);

    var rich=wrap.querySelector(".rich-inner");
    var fBan=buildFounderBannerHtml_(perf);
    if(rich&&fBan&&!rich.querySelector(".smyk268-fbar")){
      rich.insertAdjacentHTML("afterbegin",fBan);
    }
    scrubBrandLabelsForPartnerDom_(perf);
  }

  function installRenderHook_(){
    if(typeof window.renderPerformanceDash!=="function"||window.renderPerformanceDash.__smykBir289)return;
    var orig=window.renderPerformanceDash;
    var wrapped=function(perf){
      syncViewerPerfDefaults_(perf);
      if(typeof state==="object"&&state)state.lastPerfData=perf;
      var out=orig.apply(this,arguments);
      try{enhancePerformanceDom_(perf);}catch(_eDom){}
      return out;
    };
    wrapped.__smykBir289=true;
    wrapped.__smyk257Hooked=true;
    window.renderPerformanceDash=wrapped;

    if(!window.__smykSettersHookedV289){
      window.__smykSettersHookedV289=true;
      var origSetP=window.setPerfPeriod;
      window.setPerfPeriod=function(pk){
        if(typeof state==="object"&&state){state.perfPeriod=pk||"currentMonth";state.perfGamTab=state.perfPeriod;}
        if(typeof origSetP==="function"&&origSetP!==window.setPerfPeriod)return origSetP.apply(this,arguments);
        if(typeof state==="object"&&state&&state.lastPerfData&&typeof window.renderPerformanceDash==="function")return window.renderPerformanceDash(state.lastPerfData);
      };
      var origSetSc=window.setPerfBranchScopeFilterV131;
      window.setPerfBranchScopeFilterV131=function(val){
        var cleanVal=val;
        if(typeof state==="object"&&state){
          var canBoNow=viewerCanSeeBrandOwned_(state.lastPerfData);
          cleanVal=(!canBoNow&&(val==="BO"||val==="PARTNER"))?"ALL":(val||(canBoNow?"BO":"ALL"));
          state.perfAllBrFilterV131=cleanVal;
        }
        if(typeof origSetSc==="function"&&origSetSc!==window.setPerfBranchScopeFilterV131)return origSetSc.call(this,cleanVal);
        if(typeof state==="object"&&state&&state.lastPerfData&&typeof window.renderPerformanceDash==="function")return window.renderPerformanceDash(state.lastPerfData);
      };
      var origSetI=window.setPerfIncTab;
      window.setPerfIncTab=function(tk){
        if(typeof state==="object"&&state)state.perfIncTab=tk||"currentMonth";
        if(typeof origSetI==="function"&&origSetI!==window.setPerfIncTab)return origSetI.apply(this,arguments);
        if(typeof state==="object"&&state&&state.lastPerfData&&typeof window.renderPerformanceDash==="function")return window.renderPerformanceDash(state.lastPerfData);
      };
    }
    if(typeof state==="object"&&state&&state.lastPerfData){
      try{
        syncViewerPerfDefaults_(state.lastPerfData);
        enhancePerformanceDom_(state.lastPerfData);
      }catch(_eInit){}
    }
  }

  /* Founder-Only Benchmark Planner Modal */
  function ensurePlannerModal_(){
    var ex=document.getElementById("smykFounderPlannerModalV268");
    if(ex)return ex;
    var div=document.createElement("div");
    div.id="smykFounderPlannerModalV268";
    div.className="smyk268-modal-bg";
    div.innerHTML='<div class="smyk268-modal">'
      +'<div class="smyk268-mhdr"><div>'
      +'<div style="font-size:11px;font-weight:900;color:#fbbf24;text-transform:uppercase;">\uD83D\uDD12 Private Benchmark Planner (Visible Only in Your Login)</div>'
      +'<div style="font-size:16px;font-weight:900;">Month Benchmark &amp; Expense Floor Review</div>'
      +'<div style="font-size:11.5px;color:#cbd5e1;margin-top:2px;">Benchmarks stay equal to Last Month unless planned to increase, and cannot be saved below Actual Branch Expenses + % Common Expenses.</div>'
      +'</div>'
      +'<div style="display:flex;gap:8px;flex-wrap:wrap;">'
      +'<button type="button" onclick="window.saveFounderBenchmarkPlanV268(\'DRAFT\')" style="padding:7px 13px;border-radius:8px;border:1px solid #94a3b8;background:#1e293b;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">\uD83D\uDCBE Save Private Draft</button>'
      +'<button type="button" onclick="window.saveFounderBenchmarkPlanV268(\'PUBLISH\')" class="smyk268-fbtn">\u2705 Finalise &amp; Update Month Sheet</button>'
      +'<button type="button" onclick="document.getElementById(\'smykFounderPlannerModalV268\').style.display=\'none\'" style="padding:7px 12px;border-radius:8px;border:none;background:#dc2626;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">\u2715 Close</button>'
      +'</div></div>'
      +'<div id="smykFounderPlannerBodyV268" class="smyk268-mbody">Loading live data...</div></div>';
    document.body.appendChild(div);
    return div;
  }

  function ceilStep_(v,step){var s=step||5000;return Math.ceil((Number(v)||0)/s)*s;}
  window.applyFounderPresetV268=function(mode){
    var st=Number((document.getElementById("smyk268RoundStep")||{}).value||5000);
    PLANNER.rows.forEach(function(r){
      var flr=r.minAllowedBenchmark;
      if(mode==="SHEET_OR_FLOOR")r.draftBenchmark=Math.max(flr,r.sheetBenchmark);
      else if(mode==="LAST_MONTH_FLOOR")r.draftBenchmark=flr;
      else if(mode==="PLUS5")r.draftBenchmark=Math.max(flr,ceilStep_(flr*1.05,st));
      else if(mode==="PLUS10")r.draftBenchmark=Math.max(flr,ceilStep_(flr*1.10,st));
    });
    renderPlannerBody_();
  };
  window.onFounderBmkInputV268=function(idx,val){
    var r=PLANNER.rows[idx];
    if(!r)return;
    var v=Math.round(Number(String(val).replace(/[^0-9]/g,""))||0);
    if(v<r.minAllowedBenchmark){
      if(typeof showToast==="function")showToast(r.shortBranch+" cannot be set below "+fmtInr_(r.minAllowedBenchmark)+" (Last Month Benchmark & Expense Floor).","warning");
      r.draftBenchmark=r.minAllowedBenchmark;
    }else{
      r.draftBenchmark=v;
    }
    renderPlannerBody_();
  };

  function renderPlannerBody_(){
    var body=document.getElementById("smykFounderPlannerBodyV268");
    if(!body)return;
    var totCost=0,totDirect=0,totCommon=0,totSheetBmk=0,totDraftBmk=0,totRev=0;
    PLANNER.rows.forEach(function(r){
      totDirect+=r.directCost;totCommon+=r.commonCost;totCost+=r.totalCost;
      totSheetBmk+=r.sheetBenchmark;totDraftBmk+=r.draftBenchmark;totRev+=r.curRevenue;
    });
    var h='<div class="smyk268-kpis">'
      +'<div class="smyk268-kpi"><div style="font-size:10.5px;font-weight:800;color:#64748b;">BRANCH + COMMON EXPENSES</div><div style="font-size:17px;font-weight:900;color:#0f172a;margin-top:3px;">'+fmtInr_(totCost)+'</div><div style="font-size:11px;color:#64748b;">Branch '+fmtInr_(totDirect)+' + Common '+fmtInr_(totCommon)+'</div></div>'
      +'<div class="smyk268-kpi"><div style="font-size:10.5px;font-weight:800;color:#64748b;">CURRENT SHEET BENCHMARK TOTAL</div><div style="font-size:17px;font-weight:900;color:#334155;margin-top:3px;">'+fmtInr_(totSheetBmk)+'</div><div style="font-size:11px;color:#475569;">Live on portal right now</div></div>'
      +'<div class="smyk268-kpi"><div style="font-size:10.5px;font-weight:800;color:#64748b;">PLANNED NEW BENCHMARK TOTAL</div><div style="font-size:17px;font-weight:900;color:#15803d;margin-top:3px;">'+fmtInr_(totDraftBmk)+'</div><div style="font-size:11px;color:#15803d;font-weight:700;">Buffer over expenses: +'+fmtInr_(totDraftBmk-totCost)+'</div></div>'
      +'<div class="smyk268-kpi"><div style="font-size:10.5px;font-weight:800;color:#64748b;">REVENUE TILL DATE</div><div style="font-size:17px;font-weight:900;color:#0369a1;margin-top:3px;">'+fmtInr_(totRev)+'</div><div style="font-size:11px;color:#64748b;">'+esc_(PLANNER.curMonthLabel)+'</div></div>'
      +'</div>';

    h+='<div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;margin-bottom:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">'
      +'<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;"><span style="font-size:11.5px;font-weight:800;color:#334155;">Quick Presets:</span>'
      +'<button type="button" class="gen-stab" onclick="window.applyFounderPresetV268(\'LAST_MONTH_FLOOR\')">Keep Last Month (Protect Expense Floor)</button>'
      +'<button type="button" class="gen-stab" onclick="window.applyFounderPresetV268(\'PLUS5\')">Plan +5% Increase</button>'
      +'<button type="button" class="gen-stab" onclick="window.applyFounderPresetV268(\'PLUS10\')">Plan +10% Increase</button></div>'
      +'<div style="display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;"><span>Round step:</span><select id="smyk268RoundStep" style="padding:4px 8px;border-radius:6px;border:1px solid #cbd5e1;"><option value="5000">\u20B95,000</option><option value="10000">\u20B910,000</option><option value="25000">\u20B925,000</option></select></div></div>';

    h+='<div style="background:#fff;border:1px solid #cbd5e1;border-radius:10px;overflow-x:auto;"><table class="smyk268-tbl"><thead><tr>'
      +'<th># &amp; Branch</th>'
      +'<th style="text-align:right;">Branch Expenses</th>'
      +'<th style="text-align:right;">% Common Exp.</th>'
      +'<th style="text-align:right;">Total Cost</th>'
      +'<th style="text-align:right;">Last Month Bmk</th>'
      +'<th style="text-align:right;">Current Sheet Bmk</th>'
      +'<th style="text-align:right;background:#fee2e2;color:#991b1b;">Minimum Floor</th>'
      +'<th style="text-align:right;background:#fef3c7;">Planned Benchmark</th>'
      +'<th style="text-align:right;">Revenue Till Date</th>'
      +'<th style="text-align:right;">Sheet Incentive</th>'
      +'</tr></thead><tbody>';

    PLANNER.rows.forEach(function(r,idx){
      var sheetBelowFloor=r.sheetBenchmark<r.minAllowedBenchmark;
      h+='<tr>'
        +'<td style="font-weight:800;">'+(idx+1)+'. '+esc_(r.shortBranch)+(sheetBelowFloor?' <span style="font-size:10px;background:#fee2e2;color:#991b1b;padding:1px 5px;border-radius:4px;font-weight:800;">Below Cost Floor</span>':"")+'</td>'
        +'<td style="text-align:right;">'+fmtInr_(r.directCost)+'</td>'
        +'<td style="text-align:right;color:#64748b;">'+fmtInr_(r.commonCost)+'</td>'
        +'<td style="text-align:right;font-weight:800;">'+fmtInr_(r.totalCost)+'</td>'
        +'<td style="text-align:right;color:#475569;">'+fmtInr_(r.lastMonthBenchmark)+'</td>'
        +'<td style="text-align:right;font-weight:800;color:'+(sheetBelowFloor?"#dc2626":"#0f172a")+';">'+fmtInr_(r.sheetBenchmark)+'</td>'
        +'<td style="text-align:right;font-weight:800;background:#fff1f2;color:#991b1b;">'+fmtInr_(r.minAllowedBenchmark)+'</td>'
        +'<td style="text-align:right;background:#fffbeb;"><input type="number" min="'+r.minAllowedBenchmark+'" step="5000" class="smyk268-inp" value="'+r.draftBenchmark+'" onchange="window.onFounderBmkInputV268('+idx+',this.value)"></td>'
        +'<td style="text-align:right;font-weight:800;color:#0369a1;">'+fmtInr_(r.curRevenue)+'</td>'
        +'<td style="text-align:right;font-weight:900;color:'+(r.curSheetIncentive>0?"#15803d":"#64748b")+';">'+fmtInr_(r.curSheetIncentive)+'</td>'
        +'</tr>';
    });
    h+='</tbody></table></div>';
    body.innerHTML=h;
  }

  window.openFounderBenchmarkPlannerV268=function(){
    if(!isStrictFounderClient_())return;
    var m=ensurePlannerModal_();
    m.style.display="flex";
    var body=document.getElementById("smykFounderPlannerBodyV268");
    if(body)body.innerHTML='<div style="padding:30px;text-align:center;font-weight:800;color:#334155;">Loading live month-sheet benchmarks &amp; expense floors...</div>';
    callServerRpc_("getFounderBenchmarkPlannerV268",[state.creds,{}],function(res){
      if(!res||!res.ok){
        if(body)body.innerHTML='<div style="padding:20px;color:#dc2626;font-weight:800;">Restricted strictly to your Founder login.</div>';
        return;
      }
      PLANNER.rows=res.rows||[];
      PLANNER.curMonthLabel=res.curMonthLabel||"Current Month";
      PLANNER.lastMonthLabel=res.lastMonthLabel||"Last Month";
      renderPlannerBody_();
    });
  };

  window.saveFounderBenchmarkPlanV268=function(mode){
    if(!isStrictFounderClient_())return;
    var map={};
    PLANNER.rows.forEach(function(r){map[r.branch]=Math.max(r.minAllowedBenchmark,r.draftBenchmark);});
    callServerRpc_("saveFounderBenchmarkPlannerV268",[state.creds,{mode:mode,benchmarks:map}],function(res){
      if(res&&res.ok){
        if(typeof showToast==="function")showToast(res.message,"success");else alert(res.message);
        if(mode==="PUBLISH"&&typeof loadPerformanceHomeV7==="function")loadPerformanceHomeV7(true);
      }
    });
  };

  function bootTickV289_(){
    if(typeof document!=="undefined"&&document.hidden)return;
    installRenderHook_();
    if(typeof state==="object"&&state&&state.user){
      syncViewerPerfDefaults_(state.lastPerfData||null);
      scrubBrandLabelsForPartnerDom_(state.lastPerfData||null);
    }
  }
  bootTickV289_();
  setInterval(bootTickV289_,2600);
})();