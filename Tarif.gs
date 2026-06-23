// ============================================================
// RESTORASI FITUR: READ TARIF (MANAJEMEN TARIF DINAMIS)
// ============================================================
function getTarif() {
  try {
    const sheet = getOrCreateSheet('Tarif');
    const values = sheet.getDataRange().getValues();
    if (values.length <= 1) return response(true, 'Tidak ada data tarif', []);
    
    const rows = rowsToObjects(values);
    
    return response(true, 'OK', cleanData(rows));
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}

function getTarifRules() {
  return getTarif();
}

function getOperatingHours() {
  try {
    const sheet = getOrCreateSheet('Operasional');
    const values = sheet.getDataRange().getValues();

    if (values.length <= 1) {
      getDefaultOperatingRows().forEach(row => sheet.appendRow(row));
      return response(true, 'OK', normalizeOperatingRows(rowsToObjects(sheet.getDataRange().getValues())));
    }

    return response(true, 'OK', normalizeOperatingRows(rowsToObjects(values)));
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}

function normalizeOperatingRows(rows) {
  return (rows || []).map(row => {
    row.Jam_Buka = normalizeTimeValue(row.Jam_Buka, '07:00');
    row.Jam_Tutup = normalizeTimeValue(row.Jam_Tutup, '24:00');
    return row;
  });
}

function saveOperatingHours(payload) {
  try {
    if (!payload || !payload.Jenis || !payload.Jam_Buka || !payload.Jam_Tutup) {
      return response(false, 'Data jam operasional tidak lengkap', null);
    }

    payload.Jam_Buka = normalizeTimeValue(payload.Jam_Buka, '07:00');
    payload.Jam_Tutup = normalizeTimeValue(payload.Jam_Tutup, '24:00');

    const openHour = timeToHour(payload.Jam_Buka);
    const closeHour = timeToHour(payload.Jam_Tutup);
    if (openHour >= closeHour) {
      return response(false, 'Jam buka harus lebih awal dari jam tutup', null);
    }

    const sheet = getOrCreateSheet('Operasional');
    const data = sheet.getDataRange().getValues();
    const jenisCol = data[0].indexOf('Jenis');
    const openCol = data[0].indexOf('Jam_Buka');
    const closeCol = data[0].indexOf('Jam_Tutup');

    for (let i = 1; i < data.length; i++) {
      if (data[i][jenisCol] === payload.Jenis) {
        sheet.getRange(i + 1, openCol + 1).setValue(payload.Jam_Buka);
        sheet.getRange(i + 1, closeCol + 1).setValue(payload.Jam_Tutup);
        writeAuditLog('UPDATE_OPERASIONAL', 'admin@system.com', payload.Jenis + ': ' + payload.Jam_Buka + '-' + payload.Jam_Tutup);
        return response(true, 'Jam operasional diperbarui', null);
      }
    }

    sheet.appendRow([payload.Jenis, payload.Jam_Buka, payload.Jam_Tutup]);
    writeAuditLog('CREATE_OPERASIONAL', 'admin@system.com', payload.Jenis + ': ' + payload.Jam_Buka + '-' + payload.Jam_Tutup);
    return response(true, 'Jam operasional disimpan', null);
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}

function saveTarifRules(payload) {
  try {
    if (!Array.isArray(payload) || payload.length === 0) {
      return response(false, 'Data tarif kosong', null);
    }

    const sheet = getOrCreateSheet('Tarif');
    const values = sheet.getDataRange().getValues();
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const selectedJenis = payload[0].Jenis;
    const currentRows = rowsToObjects(values).filter(row => row.Jenis !== selectedJenis);
    const mergedRows = currentRows.concat(payload);

    sheet.clearContents();
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    if (mergedRows.length > 0) {
      const nextValues = mergedRows.map(row => headers.map(h => row[h] !== undefined ? row[h] : ''));
      sheet.getRange(2, 1, nextValues.length, headers.length).setValues(nextValues);
    }

    sheet.getRange(1, 1, 1, headers.length)
         .setFontWeight('bold')
         .setBackground('#f3f4f6');

    writeAuditLog('UPDATE_TARIF', 'admin@system.com', 'Jenis: ' + selectedJenis);
    return response(true, 'Aturan tarif diperbarui', null);
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}
