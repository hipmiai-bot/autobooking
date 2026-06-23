# ArenaBook - Google Apps Script

Aplikasi booking lapangan olahraga berbasis Google Apps Script dan Google Spreadsheet.

## Struktur

- `Code.gs`: backend Apps Script, database Spreadsheet, login, booking, lapangan, tarif, audit log.
- `Index.html`: frontend web app admin dan user.
- `appsscript.json`: manifest Apps Script.
- `.clasp.json`: koneksi lokal ke project Google Apps Script.
- `scripts/deploy.sh`: upload otomatis memakai `clasp`.

## Script ID

Project ini sudah diarahkan ke Script ID:

```text
1mfUrretsIsAy_PHp5a1Cdgpu2TbWCg9YOd4yHJFu-TBlvkC_o6UVzFyC
```

## Upload ke Google Apps Script

Pastikan sudah login:

```bash
clasp login
```

Lalu upload:

```bash
clasp push -f
```

Atau pakai script:

```bash
./scripts/deploy.sh "Update ArenaBook"
```

## Setup Database

Setelah upload, buka editor Apps Script dan jalankan fungsi:

```text
setupDatabase
```

Fungsi ini akan membuat sheet yang dibutuhkan dan mengisi data awal.
