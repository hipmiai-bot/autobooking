// ============================================================
// SELF-HEALING DATABASE ENGINE (AUTOMATIC & ROBUST)
// ============================================================
function getOrCreateSheet(sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);
  const conf = SHEET_CONFIG.find(c => c.name === sheetName);
  
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.appendRow(conf.headers);
    sheet.getRange(1, 1, 1, conf.headers.length)
         .setFontWeight('bold')
         .setBackground('#f3f4f6');
  } else if (conf) {
    ensureSheetHeaders(sheet, conf.headers);
  }
  return sheet;
}

function ensureSheetHeaders(sheet, expectedHeaders) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(expectedHeaders);
    return;
  }

  const currentHeaders = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0];
  expectedHeaders.forEach(header => {
    if (currentHeaders.indexOf(header) === -1) {
      sheet.getRange(1, sheet.getLastColumn() + 1).setValue(header);
    }
  });

  sheet.getRange(1, 1, 1, sheet.getLastColumn())
       .setFontWeight('bold')
       .setBackground('#f3f4f6');
}

// ============================================================
// HELPER & SECURITY ENGINES
// ============================================================
function cleanData(data) {
  return JSON.parse(JSON.stringify(data));
}

function response(success, message, data) {
  return cleanData({ success: success, message: message, data: data });
}

function generateId(prefix) {
  return prefix + new Date().getTime().toString().slice(-6) + Math.floor(Math.random() * 10);
}

function rowsToObjects(values) {
  if (values.length <= 1) return [];

  const headers = values[0];
  return values.slice(1).filter(row => row.some(cell => cell !== '')).map(row => {
    const obj = {};
    headers.forEach((h, i) => obj[h] = row[i]);
    return obj;
  });
}

function timeToHour(timeText) {
  if (!timeText) return 0;
  return parseInt(normalizeTimeValue(timeText, '00:00').split(':')[0], 10);
}

function normalizeTimeValue(value, fallback) {
  fallback = fallback || '00:00';
  if (!value) return fallback;

  if (Object.prototype.toString.call(value) === '[object Date]' && !isNaN(value.getTime())) {
    return formatDateAsTime(value, fallback);
  }

  const text = String(value).trim();
  const match = text.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (match) {
    const hour = parseInt(match[1], 10);
    const minute = parseInt(match[2], 10);
    if (hour === 24) return '24:00';
    if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
      return String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0');
    }
  }

  const parsed = new Date(text);
  if (!isNaN(parsed.getTime())) {
    return formatDateAsTime(parsed, fallback);
  }

  return fallback;
}

function formatDateAsTime(date, fallback) {
  if (!date || isNaN(date.getTime())) return fallback || '00:00';
  let hour = parseInt(Utilities.formatDate(date, Session.getScriptTimeZone(), 'H'), 10);
  let minute = parseInt(Utilities.formatDate(date, Session.getScriptTimeZone(), 'm'), 10);
  const second = parseInt(Utilities.formatDate(date, Session.getScriptTimeZone(), 's'), 10);
  if (minute < 5 && second < 30) minute = 0;
  return String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0');
}

function writeAuditLog(action, email, detail) {
  try {
    const sheet = getOrCreateSheet('AuditLog');
    sheet.appendRow([
      new Date().toLocaleString('id-ID'),
      email,
      action,
      detail
    ]);
  } catch(e) {
    console.error('Audit log error:', e.message);
  }
}
