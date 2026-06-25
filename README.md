# Forheim Society Party — Sistem Ticketing & Check-in Villa Party

Aplikasi full-stack untuk mengelola pendaftaran tamu, pengiriman barcode/QR unik via Email & WhatsApp,
serta scan check-in real-time lewat kamera web.

## Tech Stack

- **Frontend:** React + Vite + TailwindCSS, `html5-qrcode` untuk scanner kamera
- **Backend:** Node.js + Express
- **Database:** SQLite via Prisma ORM (zero-config lokal; ganti `DATABASE_URL` ke Postgres/MySQL untuk produksi — schema sudah Prisma-compatible)
- **Auth:** JWT (httpOnly cookie) + bcrypt
- **QR/Barcode:** library `qrcode`
- **Email:** Nodemailer (SMTP — kompatibel dengan Gmail, Mailtrap, SendGrid SMTP, Resend SMTP, dll)
- **WhatsApp:** layer abstraksi `whatsappService.js` — tinggal ganti `WA_PROVIDER` di `.env` (Fonnte/Wablas/Watzap/Twilio/Meta Cloud API)

## Struktur Folder

```
server/   -> Express API (routes, middleware, services, prisma schema)
client/   -> React + Vite frontend (customer & admin portal)
```

## Setup & Menjalankan

### 1. Install dependencies

```bash
npm run setup
# atau manual:
cd server && npm install
cd ../client && npm install
```

> Catatan: instalasi `@prisma/client`/`prisma` mengunduh binary engine dari internet.
> Jika gagal di jaringan terbatas, jalankan ulang `npm install` di jaringan yang tidak membatasi akses ke `binaries.prisma.sh`.

### 2. Konfigurasi environment

```bash
cp server/.env.example server/.env
```

Isi variabel berikut di `server/.env`:

| Variabel | Keterangan |
|---|---|
| `DATABASE_URL` | Default SQLite `file:./dev.db`. Ganti ke `postgresql://...` untuk produksi |
| `JWT_SECRET` | String acak panjang untuk signing JWT |
| `SMTP_HOST/PORT/USER/PASS`, `MAIL_FROM` | Kredensial SMTP untuk kirim email tiket |
| `WA_PROVIDER` | `fonnte` \| `wablas` \| `watzap` \| `twilio` \| `meta` \| `none` |
| `WA_API_TOKEN` / `WA_API_URL` | Kredensial gateway WA (Fonnte/Wablas/Watzap) |
| `TWILIO_*` | Jika `WA_PROVIDER=twilio` |
| `META_WA_*` | Jika `WA_PROVIDER=meta` (WhatsApp Business Cloud API resmi) |
| `SEED_ADMIN_EMAIL/PASSWORD/NAME` | Akun admin pertama yang dibuat saat seeding |

### 3. Migrasi database & seed data demo

```bash
cd server
npx prisma migrate dev --name init
npm run seed
```

Seed akan membuat:
- **Admin:** email sesuai `SEED_ADMIN_EMAIL` (default `admin@forheimsociety.com`) / password `SEED_ADMIN_PASSWORD` (default `ChangeMe123!`)
- **Customer demo:** `tamu@demo.com` / `Customer123!`
- 1 event published + 1 event finished sebagai contoh
- 1 pendaftaran demo dengan barcode

### 4. Jalankan aplikasi

```bash
# Terminal 1
npm run dev:server   # http://localhost:4000

# Terminal 2
npm run dev:client   # http://localhost:5173
```

Buka `http://localhost:5173` untuk sisi customer, dan `http://localhost:5173/admin/login` untuk sisi admin.

## Mengganti Provider Email/WhatsApp

- **Email:** semua logika ada di `server/src/services/emailService.js` — cukup ubah kredensial SMTP di `.env` (SendGrid/Resend/Mailtrap pun pakai SMTP standar, tidak perlu ubah kode).
- **WhatsApp:** semua logika ada di `server/src/services/whatsappService.js` dengan `switch` per provider. Set `WA_PROVIDER` di `.env` ke provider yang dipakai dan isi token/URL-nya — tidak perlu ubah kode di route lain karena dipanggil lewat satu fungsi `sendTicketWhatsapp()`.

## Catatan Keamanan & Fungsional

- Password di-hash dengan bcrypt; token barcode dibuat dari `crypto.randomBytes` (tidak bisa ditebak/berurutan).
- JWT disimpan di httpOnly cookie + middleware RBAC (`requireAuth`, `requireRole`) memisahkan akses admin vs customer di setiap endpoint.
- Rate limiting diterapkan pada endpoint login (`express-rate-limit`).
- Satu barcode = satu registrasi = satu check-in (constraint unique di `Checkin.registrationId`), mencegah anti pass-back.
- Timestamp check-in memakai waktu server nyata (`new Date()`/`DateTime @default(now())`), disimpan UTC, ditampilkan dalam zona `Asia/Jakarta` (WIB) di seluruh UI.
- Endpoint scan mendukung kamera web (`html5-qrcode`) maupun input manual sebagai fallback.

## Halaman Utama

**Customer:** `/`, `/events/:id`, `/register-account`, `/login`, `/register`, `/register/success`, `/customer/dashboard`, `/customer/profile`

**Admin:** `/admin/login`, `/admin/dashboard`, `/admin/events`, `/admin/registrations`, `/admin/scan`, `/admin/checkins`
