# ArenaBook Project Context

ArenaBook adalah aplikasi booking lapangan olahraga dengan pola seperti project Auto Certify:

- Google Apps Script sebagai backend.
- Google Spreadsheet sebagai database.
- `HtmlService` untuk web app frontend.
- `clasp` untuk upload otomatis dari folder lokal.

## Data Sheet

- `DataUtama`: transaksi booking.
- `Lapangan`: master lapangan.
- `Tarif`: tarif per jenis olahraga dan slot jam.
- `Config`: akun login.
- `AuditLog`: catatan aktivitas sistem.

## Akun Demo

- Admin: `admin@demo.com` / `admin123`
- User: `user@demo.com` / `user123`

## Catatan Pengembangan

Frontend memanggil backend melalui helper `callBackend()`.
Nama fungsi backend harus sama persis dengan string yang dipakai di `Index.html`.
