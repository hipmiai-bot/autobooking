// ============================================================
// MAIN DATABASE OPERATION: READ BOOKINGS
// ============================================================
function getData(params) {
  try {
    const sheet = getOrCreateSheet('DataUtama');
    const values = sheet.getDataRange().getValues();
    if (values.length <= 1) return response(true, 'Data kosong', []);
    
    let rows = normalizeBookingRows(rowsToObjects(values));
    
    // Filter by user email jika ada parameter email
    if (params && params.email) {
      rows = rows.filter(r => r.Email === params.email);
    }

    rows.sort((a, b) => getBookingSortValue(b) - getBookingSortValue(a));
    
    return response(true, 'OK', cleanData(rows));
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}

function getBookingSortValue(row) {
  const timestampValue = parseBookingDateValue(row.Timestamp);
  if (timestampValue) return timestampValue;

  const idDigits = String(row.ID || '').replace(/\D/g, '');
  if (idDigits) return parseInt(idDigits, 10);

  const scheduleText = String(row.Tanggal_Main || '') + ' ' + String(row.Jam_Mulai || '00:00');
  return parseBookingDateValue(scheduleText) || 0;
}

function parseBookingDateValue(value) {
  if (!value) return 0;

  if (Object.prototype.toString.call(value) === '[object Date]' && !isNaN(value.getTime())) {
    return value.getTime();
  }

  const text = String(value).trim();
  const isoTime = Date.parse(text);
  if (!isNaN(isoTime)) return isoTime;

  const idMatch = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:,?\s+(\d{1,2})[.:](\d{2})(?::(\d{2}))?)?/);
  if (idMatch) {
    const day = parseInt(idMatch[1], 10);
    const month = parseInt(idMatch[2], 10) - 1;
    const year = parseInt(idMatch[3], 10);
    const hour = parseInt(idMatch[4] || '0', 10);
    const minute = parseInt(idMatch[5] || '0', 10);
    const second = parseInt(idMatch[6] || '0', 10);
    return new Date(year, month, day, hour, minute, second).getTime();
  }

  const ymdMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (ymdMatch) {
    const year = parseInt(ymdMatch[1], 10);
    const month = parseInt(ymdMatch[2], 10) - 1;
    const day = parseInt(ymdMatch[3], 10);
    const hour = parseInt(ymdMatch[4] || '0', 10);
    const minute = parseInt(ymdMatch[5] || '0', 10);
    const second = parseInt(ymdMatch[6] || '0', 10);
    return new Date(year, month, day, hour, minute, second).getTime();
  }

  return 0;
}

function getBooking(params) {
  return getData(params);
}

function normalizeBookingRows(rows) {
  return (rows || []).map(row => normalizeBookingRow(row));
}

function normalizeBookingRow(row) {
  if (!row) return row;
  row.Tanggal_Main = normalizeBookingDateValue(row.Tanggal_Main);
  row.Jam_Mulai = normalizeTimeValue(row.Jam_Mulai, '00:00');
  return row;
}

function normalizeBookingDateValue(value) {
  if (!value) return '';

  if (Object.prototype.toString.call(value) === '[object Date]' && !isNaN(value.getTime())) {
    return Utilities.formatDate(value, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }

  const text = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;

  const idMatch = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (idMatch) {
    return idMatch[3] + '-' + String(parseInt(idMatch[2], 10)).padStart(2, '0') + '-' + String(parseInt(idMatch[1], 10)).padStart(2, '0');
  }

  const parsed = new Date(text);
  if (!isNaN(parsed.getTime())) {
    return Utilities.formatDate(parsed, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }

  return text;
}

// ============================================================
// MAIN DATABASE OPERATION: CREATE RESERVASI
// ============================================================
function saveBooking(payload) {
  try {
    const sheet = getOrCreateSheet('DataUtama');
    
    payload.ID = payload.ID || generateId('BK-');
    payload.Tanggal_Main = normalizeBookingDateValue(payload.Tanggal_Main);
    payload.Jam_Mulai = normalizeTimeValue(payload.Jam_Mulai, '00:00');
    payload.Status = payload.Status || 'pending';
    payload.Status_Bayar = normalizePaymentStatus(payload.Status_Bayar);
    payload.Timestamp = payload.Timestamp || new Date().toLocaleString('id-ID');

    const overlappingBooking = findOverlappingBooking(payload);
    if (overlappingBooking) {
      return response(
        false,
        'Jadwal bentrok dengan booking ' + overlappingBooking.ID + ' pada ' + overlappingBooking.Jam_Mulai + ' selama ' + overlappingBooking.Durasi + ' jam.',
        { conflictingBookingId: overlappingBooking.ID }
      );
    }
    
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const newRow = headers.map(h => payload[h] !== undefined ? payload[h] : '');
    
    sheet.appendRow(newRow);
    writeAuditLog('CREATE_BOOKING', payload.Email, 'ID: ' + payload.ID);
    return response(true, 'Booking berhasil disimpan', null);
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}

// ============================================================
// MAIN DATABASE OPERATION: UPDATE BOOKING STATUS
// ============================================================
function updateBookingStatus(payload) {
  try {
    const sheet = getOrCreateSheet('DataUtama');
    const data = sheet.getDataRange().getValues();
    
    const idCol = data[0].indexOf('ID');
    const statusCol = data[0].indexOf('Status');
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][idCol] === payload.id) {
        sheet.getRange(i + 1, statusCol + 1).setValue(payload.status);
        writeAuditLog('UPDATE_STATUS', 'admin@system.com', `ID: ${payload.id} updated to ${payload.status}`);
        return response(true, 'Status diperbarui', null);
      }
    }
    
    return response(false, 'ID booking tidak ditemukan', null);
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}

function updateBookingPaymentStatus(payload) {
  try {
    const sheet = getOrCreateSheet('DataUtama');
    const data = sheet.getDataRange().getValues();

    const idCol = data[0].indexOf('ID');
    const paymentCol = data[0].indexOf('Status_Bayar');
    const statusCol = data[0].indexOf('Status');

    for (let i = 1; i < data.length; i++) {
      if (data[i][idCol] === payload.id) {
        const paymentStatus = normalizePaymentStatus(payload.status);
        sheet.getRange(i + 1, paymentCol + 1).setValue(paymentStatus);

        if (payload.bookingStatus && statusCol > -1) {
          sheet.getRange(i + 1, statusCol + 1).setValue(payload.bookingStatus);
        }

        writeAuditLog('UPDATE_PAYMENT_STATUS', payload.actor || 'admin@system.com', 'ID: ' + payload.id + ' payment updated to ' + paymentStatus);
        return response(true, 'Status pembayaran diperbarui', null);
      }
    }

    return response(false, 'ID booking tidak ditemukan', null);
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}
