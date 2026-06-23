// ============================================================
// CONFIG & INITIALIZATION
// ============================================================
const APP_NAME = "ArenaBook";

const SHEET_CONFIG = [
  { name: 'DataUtama', headers: ['ID', 'Email', 'Nama_Pemesan', 'Nama_Lapangan', 'Tanggal_Main', 'Jam_Mulai', 'Durasi', 'Total_Harga', 'Metode_Pembayaran', 'Status_Bayar', 'Keperluan', 'Catatan', 'Status', 'Timestamp'] },
  { name: 'Lapangan',  headers: ['ID_Lapangan', 'Nama_Lapangan', 'Jenis', 'Kapasitas', 'Harga'] },
  { name: 'Tarif',     headers: ['Jenis', 'Slot', 'WeekdayPrice', 'WeekendPrice'] },
  { name: 'Operasional', headers: ['Jenis', 'Jam_Buka', 'Jam_Tutup'] },
  { name: 'VenueProfile', headers: ['Key', 'Value'] },
  { name: 'Config',    headers: ['Email', 'Password', 'Status', 'Role'] },
  { name: 'AuditLog',  headers: ['Timestamp', 'Email', 'Action', 'Detail'] }
];

function setupDatabase() {
  SHEET_CONFIG.forEach(conf => {
    getOrCreateSheet(conf.name);
  });
  
  // Seed lapangan default jika masih kosong
  const lapSheet = getOrCreateSheet('Lapangan');
  if (lapSheet.getLastRow() <= 1) {
    lapSheet.appendRow(['L01', 'Lapangan Futsal Srikandi', 'Futsal', '10-12 Orang', 150000]);
    lapSheet.appendRow(['L02', 'Lapangan Futsal Dewata (Sintetis)', 'Futsal', '10-12 Orang', 180000]);
    lapSheet.appendRow(['L03', 'Lapangan Badminton Rajawali VIP', 'Badminton', '4-6 Orang', 80000]);
    lapSheet.appendRow(['L04', 'Lapangan Basket Merdeka', 'Basket', '10-15 Orang', 120000]);
    lapSheet.appendRow(['L05', 'Arena Padel Nusantara', 'Padel', '2-4 Orang', 250000]);
    lapSheet.appendRow(['L06', 'Mini Soccer Garuda Field', 'Mini Soccer', '12-16 Orang', 400000]);
  }

  // Seed Tarif default jika masih kosong (per jam, sesuai UI)
  const tarifSheet = getOrCreateSheet('Tarif');
  if (tarifSheet.getLastRow() <= 1) {
    getDefaultTarifRows().forEach(row => tarifSheet.appendRow(row));
  }

  const opSheet = getOrCreateSheet('Operasional');
  if (opSheet.getLastRow() <= 1) {
    getDefaultOperatingRows().forEach(row => opSheet.appendRow(row));
  }

  const venueSheet = getOrCreateSheet('VenueProfile');
  if (venueSheet.getLastRow() <= 1) {
    getDefaultVenueProfileRows().forEach(row => venueSheet.appendRow(row));
  }
  
  // Seed akun default jika masih kosong
  const confSheet = getOrCreateSheet('Config');
  if (confSheet.getLastRow() <= 1) {
    confSheet.appendRow(['admin@demo.com', 'admin123', 'Aktif', 'Admin']);
    confSheet.appendRow(['user@demo.com', 'user123', 'Aktif', 'User']);
  }
  
  writeAuditLog('SYSTEM_SETUP', 'system@arenabook.com', 'Database initialized successfully');
}

function getDefaultTarifRows() {
  const hours = [
    '07:00 - 08:00', '08:00 - 09:00', '09:00 - 10:00', '10:00 - 11:00', '11:00 - 12:00',
    '12:00 - 13:00', '13:00 - 14:00', '14:00 - 15:00', '15:00 - 16:00',
    '16:00 - 17:00', '17:00 - 18:00', '18:00 - 19:00', '19:00 - 20:00',
    '20:00 - 21:00', '21:00 - 22:00', '22:00 - 23:00', '23:00 - 24:00'
  ];
  const sports = ['Futsal', 'Badminton', 'Basket', 'Tenis', 'Padel', 'Mini Soccer'];
  const rows = [];

  sports.forEach(sport => {
    hours.forEach(slot => {
      const startHour = parseInt(slot.split(':')[0], 10);
      let weekdayPrice = 350000;
      let weekendPrice = 450000;

      if (sport === 'Futsal') {
        if (startHour >= 7 && startHour < 12) { weekdayPrice = 350000; weekendPrice = 450000; }
        else if (startHour >= 12 && startHour < 16) { weekdayPrice = 550000; weekendPrice = 650000; }
        else if (startHour >= 16 && startHour < 18) { weekdayPrice = 750000; weekendPrice = 800000; }
        else { weekdayPrice = 750000; weekendPrice = 850000; }
      } else if (sport === 'Badminton') {
        if (startHour >= 7 && startHour < 12) { weekdayPrice = 50000; weekendPrice = 70000; }
        else if (startHour >= 12 && startHour < 16) { weekdayPrice = 60000; weekendPrice = 80000; }
        else if (startHour >= 16 && startHour < 18) { weekdayPrice = 80000; weekendPrice = 100000; }
        else { weekdayPrice = 90000; weekendPrice = 120000; }
      } else if (sport === 'Basket') {
        if (startHour >= 7 && startHour < 12) { weekdayPrice = 200000; weekendPrice = 250000; }
        else if (startHour >= 12 && startHour < 16) { weekdayPrice = 250000; weekendPrice = 300000; }
        else if (startHour >= 16 && startHour < 18) { weekdayPrice = 300000; weekendPrice = 350000; }
        else { weekdayPrice = 350000; weekendPrice = 400000; }
      } else if (sport === 'Tenis') {
        if (startHour >= 7 && startHour < 12) { weekdayPrice = 100000; weekendPrice = 130000; }
        else if (startHour >= 12 && startHour < 16) { weekdayPrice = 120000; weekendPrice = 150000; }
        else if (startHour >= 16 && startHour < 18) { weekdayPrice = 150000; weekendPrice = 180000; }
        else { weekdayPrice = 180000; weekendPrice = 220000; }
      } else if (sport === 'Padel') {
        if (startHour >= 7 && startHour < 12) { weekdayPrice = 200000; weekendPrice = 250000; }
        else if (startHour >= 12 && startHour < 16) { weekdayPrice = 230000; weekendPrice = 280000; }
        else if (startHour >= 16 && startHour < 18) { weekdayPrice = 260000; weekendPrice = 320000; }
        else { weekdayPrice = 300000; weekendPrice = 350000; }
      } else {
        if (startHour >= 7 && startHour < 12) { weekdayPrice = 350000; weekendPrice = 450000; }
        else if (startHour >= 12 && startHour < 16) { weekdayPrice = 400000; weekendPrice = 500000; }
        else if (startHour >= 16 && startHour < 18) { weekdayPrice = 500000; weekendPrice = 600000; }
        else { weekdayPrice = 600000; weekendPrice = 750000; }
      }

      rows.push([sport, slot, weekdayPrice, weekendPrice]);
    });
  });

  return rows;
}

function getDefaultOperatingRows() {
  return [
    ['Futsal', '07:00', '24:00'],
    ['Badminton', '07:00', '24:00'],
    ['Basket', '07:00', '24:00'],
    ['Tenis', '07:00', '24:00'],
    ['Padel', '07:00', '24:00'],
    ['Mini Soccer', '07:00', '24:00']
  ];
}

function getDefaultVenueProfileRows() {
  return [
    ['Nama_Venue', 'Lapanganku Sport Center'],
    ['Deskripsi', 'Venue olahraga terpadu untuk futsal, badminton, basket, tenis, padel, dan mini soccer dengan fasilitas nyaman untuk komunitas dan latihan rutin.'],
    ['Aturan', 'Datang 15 menit sebelum jadwal, Gunakan perlengkapan olahraga yang aman, Jaga kebersihan area venue, Dilarang merokok di area lapangan'],
    ['Fasilitas', 'Parkir, Toilet, Musholla, Kantin, Wifi'],
    ['Kebijakan', 'Booking aktif setelah dikonfirmasi admin, Pembatalan mengikuti kebijakan venue, Keterlambatan dihitung dari jam mulai, Overtime mengikuti ketersediaan slot berikutnya']
  ];
}
