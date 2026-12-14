/**
 * Connie's Beauty_Gh – online storage for the admission form.
 * Paste this whole file into a Google Apps Script project (see SETUP.md).
 */
var CEO_EMAIL = 'ekuadarkwaa1@gmail.com';   // gets an email for every new application
var PIN = 'CHANGE_ME_TO_A_PRIVATE_PIN';       // choose a private PIN before deployment
var SHEET_NAME = 'Submissions';
var HEADERS = ['formno', 'submittedAt', 'updatedAt', 'status', 'name', 'dob', 'address', 'mobile', 'tel',
               'email', 'shift', 'courses', 'duration', 'emName', 'emRel', 'emAddress', 'emTel'];

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function pinIsValid_(candidate) {
  return PIN !== 'CHANGE_ME_TO_A_PRIVATE_PIN' && String(candidate || '') === PIN;
}

function findRow_(sh, formno) {
  var last = sh.getLastRow();
  if (last < 2) return -1;
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(formno)) return i + 2;
  }
  return -1;
}

/* Dashboard reads the list (needs the PIN). */
function doGet(e) {
  if (!pinIsValid_((e.parameter && e.parameter.pin) || '')) return out_({ ok: false, error: 'unauthorized' });
  var sh = sheet_();
  var last = sh.getLastRow();
  var items = [];
  if (last >= 2) {
    var rows = sh.getRange(2, 1, last - 1, HEADERS.length).getValues();
    rows.forEach(function (r) {
      var o = {};
      HEADERS.forEach(function (h, i) { o[h] = r[i] === null ? '' : String(r[i]); });
      o.courses = o.courses ? o.courses.split(' | ') : [];
      items.push(o);
    });
  }
  return out_({ ok: true, items: items });
}

/* The form saves applications here; the dashboard changes status / deletes (needs the PIN). */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents);
    var sh = sheet_();

    if (d.action === 'save') {
      var r = d.record || {};
      if (!r.formno) return out_({ ok: false, error: 'missing form number' });
      var now = new Date().toISOString();
      var row = findRow_(sh, r.formno);
      var isNew = row < 0;
      var existing = isNew ? null : sh.getRange(row, 1, 1, HEADERS.length).getValues()[0];
      var rec = {
        formno: r.formno,
        submittedAt: isNew ? (r.submittedAt || now) : existing[1],
        updatedAt: now,
        status: isNew ? 'Pending' : existing[3],
        name: r.name, dob: r.dob, address: r.address, mobile: r.mobile, tel: r.tel, email: r.email,
        shift: r.shift, courses: (r.courses || []).join(' | '), duration: r.duration,
        emName: r.emName, emRel: r.emRel, emAddress: r.emAddress, emTel: r.emTel
      };
      var arr = HEADERS.map(function (h) { return rec[h] == null ? '' : String(rec[h]); });
      if (isNew) row = sh.getLastRow() + 1;
      var range = sh.getRange(row, 1, 1, HEADERS.length);
      range.setNumberFormat('@');          // keep phone numbers like 0551... as text
      range.setValues([arr]);

      if (isNew && CEO_EMAIL) {
        try {
          MailApp.sendEmail(CEO_EMAIL,
            'New admission form submitted - ' + (r.name || r.formno),
            'A new application has been submitted at Connie\'s Beauty_Gh.\n\n' +
            'Form No: ' + r.formno + '\n' +
            'Name: ' + (r.name || '-') + '\n' +
            'Mobile: ' + (r.mobile || '-') + '\n' +
            'Course(s): ' + (rec.courses || '-') + '\n' +
            'Shift: ' + (r.shift || '-') + '\n' +
            'Duration: ' + (r.duration || '-') + '\n\n' +
            'Open the dashboard to view it and mark it as signed.');
        } catch (mailErr) { /* ignore email problems so the save still succeeds */ }
      }
      return out_({ ok: true });
    }

    // everything below needs the PIN
    if (!pinIsValid_(d.pin || '')) return out_({ ok: false, error: 'unauthorized' });
    var target = findRow_(sh, d.formno);
    if (target < 0) return out_({ ok: false, error: 'not found' });

    if (d.action === 'status') {
      var sr = sh.getRange(target, 3, 1, 2); // updatedAt, status
      sr.setNumberFormat('@');
      sr.setValues([[new Date().toISOString(), String(d.status || 'Pending')]]);
      return out_({ ok: true });
    }
    if (d.action === 'delete') {
      sh.deleteRow(target);
      return out_({ ok: true });
    }
    return out_({ ok: false, error: 'unknown action' });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
