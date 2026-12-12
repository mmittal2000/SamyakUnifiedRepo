var SAMYAK_10777_CFG = {
  LEADS_SHEET_ID: '1gasrXB-jVQh3ycYuhGI3wC7tmK8q3XdV7j7aHMhTrSA',
  PHONE_NUMBER_ID: '888026681065382',
  TEMPLATE_NAME: 'samyak_franchise_inquiry_ack_v1',
  PORTAL_INGEST_URL: 'https://portal.samyakinfotech.com/api/v1047/whatsapp/meta-franchise-10777',
  WA_TOKEN: 'EAAQQR2ncfLgBTOUudsH8HedDYeQbtmFDGWIt2RMt7Xlj02sIHiawZCsbULefciEGoxcnnLB8ZAOvUq6HzEXWNUGryZBNe5lbVcrH4D2ahroFlmHPIC4zZBrV13B9aTfss50poBMYz3g6gw8JWzrWkoU3pEjgy6CLTqlzmzyEK68Wpu5leK9gPzgcfbDyrAZDZD'
};

function INSTALL_META_ADS_FRANCHISE_10777_LIVE_BRIDGE() {
  var ss = SpreadsheetApp.openById(SAMYAK_10777_CFG.LEADS_SHEET_ID);
  var sh = ss.getSheets()[0];
  var lastRow = sh.getLastRow();
  var props = PropertiesService.getScriptProperties();
  props.setProperty('META_FRANCHISE_10777_WATERMARK_ROW', String(lastRow));

  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'POLL_NEW_META_FRANCHISE_LEADS_10777') {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger('POLL_NEW_META_FRANCHISE_LEADS_10777')
    .timeBased()
    .everyMinutes(5)
    .create();

  Logger.log('LIVE! Watermark locked at Row ' + lastRow + '. Every new row (' + (lastRow + 1) + '+) will auto-receive 10777 WhatsApp + sync to Portal.');
}

function POLL_NEW_META_FRANCHISE_LEADS_10777() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return;
  try {
    var props = PropertiesService.getScriptProperties();
    var wm = parseInt(props.getProperty('META_FRANCHISE_10777_WATERMARK_ROW') || '1358', 10);
    var sentMap = JSON.parse(props.getProperty('META_FRANCHISE_10777_SENT_IDS') || '{}');

    var ss = SpreadsheetApp.openById(SAMYAK_10777_CFG.LEADS_SHEET_ID);
    var sh = ss.getSheets()[0];
    var lastRow = sh.getLastRow();
    if (lastRow <= wm) return;

    var headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    var idxId = headers.indexOf('id');
    var idxName = headers.indexOf('full name');
    var idxPhone = headers.indexOf('phone_number');
    var idxCity = headers.indexOf('city');
    var idxPrefCity = headers.indexOf('where_do_you_want_to_open_our_computer_training_institute?');
    var idxSpace = headers.indexOf('do_you_have_space_more_than_500_sq._ft_?');
    var idxEmail = headers.indexOf('email');
    var idxPlatform = headers.indexOf('platform');

    var numNew = lastRow - wm;
    var rows = sh.getRange(wm + 1, 1, numNew, sh.getLastColumn()).getValues();

    for (var r = 0; r < rows.length; r++) {
      var rowNum = wm + 1 + r;
      var row = rows[r];
      var rawId = String(idxId >= 0 ? row[idxId] : ('ROW-' + rowNum)).trim();
      if (!rawId || sentMap[rawId]) {
        props.setProperty('META_FRANCHISE_10777_WATERMARK_ROW', String(rowNum));
        continue;
      }

      var rawPhone = String(idxPhone >= 0 ? row[idxPhone] : '').replace(/\D+/g, '');
      if (rawPhone.length === 10) rawPhone = '91' + rawPhone;
      if (rawPhone.length < 11) {
        props.setProperty('META_FRANCHISE_10777_WATERMARK_ROW', String(rowNum));
        continue;
      }

      var fullName = String(idxName >= 0 ? row[idxName] : '').trim() || 'Partner Prospect';
      var cityVal = String((idxCity >= 0 && row[idxCity]) ? row[idxCity] : (idxPrefCity >= 0 ? row[idxPrefCity] : '')).trim();
      if (!cityVal || cityVal.toLowerCase() === 'yes' || cityVal.toLowerCase() === 'no') cityVal = 'India';
      var refCode = 'FR-2026-' + rowNum;

      var waPayload = {
        messaging_product: 'whatsapp',
        to: rawPhone,
        type: 'template',
        template: {
          name: SAMYAK_10777_CFG.TEMPLATE_NAME,
          language: { code: 'en' },
          components: [{
            type: 'body',
            parameters: [
              { type: 'text', text: fullName.substring(0, 60) },
              { type: 'text', text: cityVal.substring(0, 60) },
              { type: 'text', text: refCode }
            ]
          }]
        }
      };

      var waResp = UrlFetchApp.fetch('https://graph.facebook.com/v21.0/' + SAMYAK_10777_CFG.PHONE_NUMBER_ID + '/messages', {
        method: 'post',
        contentType: 'application/json',
        headers: { Authorization: 'Bearer ' + SAMYAK_10777_CFG.WA_TOKEN },
        payload: JSON.stringify(waPayload),
        muteHttpExceptions: true
      });

      Logger.log('Row ' + rowNum + ' (' + rawPhone + ') WA status ' + waResp.getResponseCode() + ': ' + waResp.getContentText());

      try {
        UrlFetchApp.fetch(SAMYAK_10777_CFG.PORTAL_INGEST_URL, {
          method: 'post',
          contentType: 'application/json',
          payload: JSON.stringify({
            source: 'META_LEAD_ADS_SHEET',
            lead_id: rawId,
            ref_code: refCode,
            full_name: fullName,
            phone: rawPhone,
            city: cityVal,
            has_500_sqft: idxSpace >= 0 ? String(row[idxSpace] || '') : '',
            email: idxEmail >= 0 ? String(row[idxEmail] || '') : '',
            platform: idxPlatform >= 0 ? String(row[idxPlatform] || '') : ''
          }),
          muteHttpExceptions: true
        });
      } catch (ignoreErr) {}

      sentMap[rawId] = new Date().toISOString();
      var keys = Object.keys(sentMap);
      if (keys.length > 400) delete sentMap[keys[0]];
      props.setProperty('META_FRANCHISE_10777_SENT_IDS', JSON.stringify(sentMap));
      props.setProperty('META_FRANCHISE_10777_WATERMARK_ROW', String(rowNum));
    }
  } finally {
    lock.releaseLock();
  }
}