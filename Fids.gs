function getFidsSchedule(params) {
  try {
    const targetDate = params && params.date ? params.date : Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    const bookingRes = getData({ role: 'Admin' });
    if (!bookingRes.success) return bookingRes;

    const rows = (bookingRes.data || [])
      .filter(row => normalizeBookingDateValue(row.Tanggal_Main) === targetDate)
      .map(row => {
        row.Tanggal_Main = normalizeBookingDateValue(row.Tanggal_Main);
        row.Jam_Mulai = normalizeTimeValue(row.Jam_Mulai, '00:00');
        row.Fids_Status = normalizeFidsStatus(row.Status);
        return row;
      })
      .sort((a, b) => timeToHour(a.Jam_Mulai) - timeToHour(b.Jam_Mulai));

    return response(true, 'OK', rows);
  } catch(e) {
    return response(false, 'Gagal: ' + e.message, null);
  }
}
