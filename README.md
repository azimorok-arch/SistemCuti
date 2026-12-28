# Sistem Pengajuan Cuti ESEMKA (3 Level Approval)

Aplikasi pengajuan, persetujuan, dan monitoring cuti karyawan berbasis **Google Apps Script (Backend)** dan **Static Web Frontend (Custom Domain / GitHub Pages / Cloudflare Pages / Netlify)**.

## Arsitektur

```text
Custom Domain / Hosting (frontend/)
   │  HTTP POST (Content-Type: text/plain, bebas CORS preflight)
   ▼
Google Apps Script Web App (Code.gs)
   │
   ├── Google Sheets (Database, Daftar_Karyawan, Template)
   ├── Google Drive (Arsip PDF Form Cuti)
   ├── MailApp (Email Approval 3 Level, Penolakan & Reminder)
   └── GOWA WhatsApp Gateway (Notifikasi Rekap Harian & Bot Command)
```

## Struktur File

- `Code.gs` — Backend Google Apps Script (RPC API, alur approval 3 level, generator PDF + QR, email notifikasi, trigger harian, dan webhook WhatsApp GOWA).
- `frontend/index.html` — Portal karyawan untuk login email, pengajuan cuti baru, dan melihat riwayat + tracker 3 level.
- `frontend/approval.html` — Halaman konfirmasi persetujuan/penolakan untuk **Supervisor**, **Atasan**, dan **HRD**.
- `frontend/dashboard.html` — Dashboard HRD dengan ringkasan statistik, tabel filter/pencarian, dan kalender cuti bulanan.
- `frontend/api.js` — Helper komunikasi RPC antara frontend dan Google Apps Script.
- `frontend/config.js` — Konfigurasi `API_URL` (Web App `/exec` Apps Script) dan `API_TOKEN` opsional.

## Fitur Utama

1. **Approval 3 Level**: `Supervisor` → `Atasan` *(otomatis skip jika pengaju memiliki supervisor = email Atasan)* → `HRD (Final)`.
2. **Validasi Kuota Cuti Otomatis**: Memeriksa sisa cuti karyawan saat pengajuan dan memotong saldo cuti saat final approval HRD.
3. **Arsip PDF & QR Code**: Otomatis membuat PDF dari sheet `Template` dengan QR validasi tiap level, menyimpan ke Google Drive, dan mengirim lampiran PDF ke email karyawan.
4. **Email Notifikasi & Reminder**: Mengirim email approval berjenjang, email alasan penolakan, serta reminder otomatis untuk pengajuan pending lebih dari 2 hari.
5. **Integrasi WhatsApp (GOWA)**:
   - Rekap otomatis karyawan cuti setiap hari pukul 07:30 WIB.
   - Perintah bot WA: `!menu`, `!cutihariini`, `!cutibesok`, `!cutitanggal`, `!cutibulanini`, `!cekcuti`, `!sisacuti`, `!riwayatcuti`, `!pending`, `!statistik`, `!ping`.
