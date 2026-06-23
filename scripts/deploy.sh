#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
COMMIT_MESSAGE="${1:-Update ArenaBook app}"

cd "$ROOT_DIR"

if ! command -v clasp >/dev/null 2>&1; then
  echo "Error: clasp belum terinstall. Jalankan: npm install -g @google/clasp"
  exit 1
fi

if [ ! -f ".clasp.json" ]; then
  echo "Error: .clasp.json tidak ditemukan. Hubungkan project dengan Script ID dulu."
  exit 1
fi

if [ ! -f "appsscript.json" ]; then
  echo "Error: appsscript.json tidak ditemukan. Manifest Apps Script wajib ada."
  exit 1
fi

echo "Mengupload ke Google Apps Script..."
clasp push -f

if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Mengecek perubahan Git..."
  git add -A

  if git diff --cached --quiet; then
    echo "Tidak ada perubahan baru untuk di-commit."
  else
    echo "Membuat commit: ${COMMIT_MESSAGE}"
    git commit -m "$COMMIT_MESSAGE"
  fi
else
  echo "Folder ini belum menjadi Git repository. Lewati commit Git."
fi

echo "Selesai. Google Apps Script sudah sinkron."
