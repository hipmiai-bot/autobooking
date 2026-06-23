function normalizeFidsStatus(status) {
  const value = String(status || '').trim().toLowerCase();
  if (value === 'approved' || value === 'disetujui' || value === 'menunggu konfirmasi' || value === 'menunggu') return 'Menunggu';
  if (value === 'playing' || value === 'bermain') return 'Bermain';
  if (value === 'done' || value === 'selesai') return 'Selesai';
  if (value === 'rejected' || value === 'ditolak') return 'Ditolak';
  if (value === 'cancelled' || value === 'canceled' || value === 'batal') return 'Dibatalkan';
  return 'Pending';
}

function isBlockingBookingStatus(status) {
  const normalized = normalizeFidsStatus(status);
  return normalized === 'Pending' || normalized === 'Menunggu' || normalized === 'Bermain';
}

function normalizePaymentStatus(status) {
  const value = String(status || '').trim().toUpperCase();
  if (value === 'PAID' || value === 'VERIFIED' || value === 'REFUNDED') return value;
  return 'UNPAID';
}

function getBookingInterval(booking) {
  const start = timeToHour(booking.Jam_Mulai);
  const duration = parseInt(booking.Durasi, 10) || 1;
  return { start: start, end: start + duration };
}

function intervalsOverlap(a, b) {
  return a.start < b.end && b.start < a.end;
}

function findOverlappingBooking(payload) {
  const sheet = getOrCreateSheet('DataUtama');
  const rows = rowsToObjects(sheet.getDataRange().getValues());
  const requested = getBookingInterval(payload);

  return rows.map(row => normalizeBookingRow(row)).find(row => {
    if (row.ID && payload.ID && row.ID === payload.ID) return false;
    if (row.Tanggal_Main !== payload.Tanggal_Main) return false;
    if (row.Nama_Lapangan !== payload.Nama_Lapangan) return false;
    if (!isBlockingBookingStatus(row.Status)) return false;

    return intervalsOverlap(requested, getBookingInterval(row));
  });
}
