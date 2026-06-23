// ============================================================
// VENUE PROFILE
// ============================================================
function getVenueProfile() {
  try {
    const sheet = getOrCreateSheet('VenueProfile');
    if (sheet.getLastRow() <= 1) {
      getDefaultVenueProfileRows().forEach(row => sheet.appendRow(row));
    }

    const rows = rowsToObjects(sheet.getDataRange().getValues());
    const profile = {};
    rows.forEach(row => {
      profile[row.Key] = row.Value;
    });

    return response(true, 'OK', profile);
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}

function saveVenueProfile(payload) {
  try {
    const sheet = getOrCreateSheet('VenueProfile');
    const keys = ['Nama_Venue', 'Deskripsi', 'Aturan', 'Fasilitas', 'Kebijakan'];
    const values = sheet.getDataRange().getValues();
    const rows = rowsToObjects(values);
    const existing = {};

    rows.forEach(row => {
      existing[row.Key] = row.Value;
    });

    keys.forEach(key => {
      existing[key] = payload && payload[key] !== undefined ? payload[key] : '';
    });

    sheet.clearContents();
    sheet.getRange(1, 1, 1, 2).setValues([['Key', 'Value']]);
    const nextRows = keys.map(key => [key, existing[key]]);
    sheet.getRange(2, 1, nextRows.length, 2).setValues(nextRows);
    sheet.getRange(1, 1, 1, 2).setFontWeight('bold').setBackground('#f3f4f6');

    writeAuditLog('UPDATE_VENUE_PROFILE', 'admin@system.com', 'Venue profile updated');
    return response(true, 'Profil venue diperbarui', existing);
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}
