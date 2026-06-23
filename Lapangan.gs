// ============================================================
// MAIN DATABASE OPERATION: READ LAPANGAN
// ============================================================
function getLapangan() {
  try {
    const sheet = getOrCreateSheet('Lapangan');
    const values = sheet.getDataRange().getValues();
    if (values.length <= 1) return response(true, 'Tidak ada data lapangan', []);
    
    const rows = rowsToObjects(values);
    
    return response(true, 'OK', cleanData(rows));
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}

function saveLapangan(payload) {
  try {
    const sheet = getOrCreateSheet('Lapangan');
    payload.ID_Lapangan = payload.ID_Lapangan || generateId('L');
    payload.Kapasitas = payload.Kapasitas || '-';

    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const newRow = headers.map(h => payload[h] !== undefined ? payload[h] : '');

    sheet.appendRow(newRow);
    writeAuditLog('CREATE_LAPANGAN', 'admin@system.com', 'ID: ' + payload.ID_Lapangan);
    return response(true, 'Lapangan berhasil ditambahkan', payload);
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}

function deleteLapangan(id) {
  try {
    const sheet = getOrCreateSheet('Lapangan');
    const data = sheet.getDataRange().getValues();
    const idCol = data[0].indexOf('ID_Lapangan');

    for (let i = data.length - 1; i >= 1; i--) {
      if (data[i][idCol] === id) {
        sheet.deleteRow(i + 1);
        writeAuditLog('DELETE_LAPANGAN', 'admin@system.com', 'ID: ' + id);
        return response(true, 'Lapangan berhasil dihapus', null);
      }
    }

    return response(false, 'ID lapangan tidak ditemukan', null);
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}
