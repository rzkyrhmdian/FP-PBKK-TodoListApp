# Frontend TodoFlow (Next.js)

Antarmuka web modern untuk **TodoFlow** yang dibangun dengan Next.js 16, React 19, TypeScript, dan Tailwind CSS v4, terintegrasi penuh dengan Backend NestJS.

## Fitur Utama

- **Autentikasi JWT**: Halaman Login & Register dengan validasi inline, auto-refresh access token saat `401`, serta logout terintegrasi ke `POST /auth/logout` dengan dialog konfirmasi.
- **Sticky Navbar & Navigasi Segmented Pill**: Perpindahan cepat antar halaman **Daftar Todo**, **Kalender**, **Cari User**, dan tombol CTA **+ Todo Baru**.
- **Dashboard Daftar Todo & Filter Ringkas**: 3 kartu statistik real-time dari `/users/me`, pencarian instan, filter visibilitas/prioritas/status/kategori/tanggal, paginasi, preview lampiran gambar, serta card konfirmasi hapus tugas.
- **Kalender & Deadline**: Tampilan kalender bulanan interaktif menggunakan query rentang tanggal (`startDate` & `endDate`), indikator titik prioritas & visibilitas, panel agenda harian, dan pintasan tambah tugas di tanggal terpilih.
- **Form Buat & Edit Tugas + Multer Dropzone**: Drag-and-drop / pilih gambar langsung ke `POST /upload` dengan penghapusan otomatis `DELETE /upload/:filename` jika lampiran dibatalkan.
- **Cari User & Modal Profil Publik**: Menampilkan pengguna aktif dari `/todos/public`, pencarian via `/users/search`, dan modal detail tugas publik (`/users/:id/todos`).

## Konfigurasi Environment

Salin `.env.example` menjadi `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Menjalankan Frontend

```bash
pnpm install
pnpm dev
```

Aplikasi berjalan di **`http://localhost:3001`** (terpisah dari port backend `3000`).

## Build Production

```bash
pnpm run build
pnpm start
```
