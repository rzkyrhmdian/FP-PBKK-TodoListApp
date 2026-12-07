# TodoFlow — Multi-Client Task Management Platform

**TodoFlow** adalah aplikasi manajemen tugas *multi-client* (**Next.js Web** & **React Native Mobile**) yang didukung oleh **Modular Monolith NestJS REST API** dengan Prisma ORM, SQLite, autentikasi JWT (*access + refresh token rotation*), dokumentasi interaktif OpenAPI/Swagger, penyimpanan lampiran gambar Multer dengan proteksi *orphan file*, serta *cron scheduler* pengingat email otomatis.

---

## Fitur Utama

- **Autentikasi JWT Aman**: Register, login, *refresh token rotation* otomatis saat `401`, logout yang mencabut token di server, serta manajemen profil (`/users/me`) dan ganti password (`/users/change-password`).
- **Manajemen Tugas Pribadi Terisolasi**: CRUD tugas lengkap (prioritas, kategori, tenggat waktu, status selesai, visibilitas publik/pribadi), pencarian & filter multi-parameter, serta paginasi.
- **Kalender & Tenggat Waktu**: Query rentang tanggal (`startDate` & `endDate`) dan pengurutan kronologis (`sortBy=dueDate&sortOrder=asc`) pada Web maupun Mobile.
- **Feed Komunitas & Profil Publik**: Pemisahan tegas antara tugas pribadi (`GET /todos`) dan feed publik komunitas (`GET /todos/public`), dilengkapi pencarian pengguna (`/users/search`) dan modal/halaman profil publik (`/users/:id/todos`).
- **Upload Lampiran Gambar Multer (Zero Storage Leakage)**: Pembatasan format gambar (`.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, maks. 5 MB), proteksi *path traversal*, penghapusan otomatis saat lampiran diganti/dihapus, serta *daily cron* pembersihan *orphan files* pukul `02:00 WIB`.
- **Email Reminder Scheduler**: Cron tiap jam (`0 * * * *`) untuk tugas jatuh tempo ≤ 24 jam dengan pelacakan status `reminderSent`, dukungan `MAIL_MOCK=true` untuk pengembangan lokal, dan endpoint trigger manual.
- **Multi-Client Experience**:
  - **Web (Next.js)**: Sticky navbar, segmented navigation, 3 kartu metrik, kalender interaktif, drag-and-drop upload, modal profil publik, toast notifikasi, serta dialog konfirmasi hapus & logout.
  - **Mobile (React Native + Expo)**: Dukungan **Light & Dark Mode**, bottom tab pill, FAB `+`, kalender bulanan, feed jelajahi pengguna, edit profil & ubah password in-app, serta pengaturan host server dinamis (Emulator/LAN Wi-Fi).

---

## Tech Stack

| Layer | Teknologi Utama |
| :--- | :--- |
| **Backend (`backend-multer`)** | NestJS 11, TypeScript, Prisma ORM, SQLite, Passport JWT, bcryptjs, Multer, `@nestjs/swagger`, `@nestjs/schedule`, Nodemailer + Handlebars, Jest + Supertest |
| **Web Frontend (`frontend`)** | Next.js 16, React 19, TypeScript, Tailwind CSS v4, Lucide React |
| **Mobile App (`Mobile-TodoListApp`)** | React Native 0.76, Expo 52, TypeScript, React Navigation, AsyncStorage, Expo Image Picker, Lucide React Native |

---

## Struktur Repositori

```text
FP-PBKK-TodoListApp/
├── backend-multer/        # NestJS REST API, Prisma SQLite, Swagger, Multer, Scheduler
├── frontend/              # Next.js Web App (berjalan di port 3001)
├── Mobile-TodoListApp/    # React Native (Expo) Mobile App
└── Docs/                  # Aset dokumentasi & laporan proyek
```

---

## Cara Menjalankan Secara Lokal

### Prasyarat
- **Node.js** 18+
- **pnpm**
- **Expo Go** (opsional, untuk testing di HP fisik) atau **Android Emulator**

### 1. Backend (NestJS — Port `3000`)

```bash
cd backend-multer
pnpm install
cp .env.example .env
npx prisma generate
npx prisma db push
pnpm run start:dev
```

- API berjalan di: `http://localhost:3000`
- **Swagger API Docs**: `http://localhost:3000/api/docs`
- Health check: `GET http://localhost:3000/health`

### 2. Web Frontend (Next.js — Port `3001`)

```bash
cd frontend
pnpm install
cp .env.example .env.local
pnpm dev
```

- Web App berjalan di: `http://localhost:3001` (terhubung ke `NEXT_PUBLIC_API_URL=http://localhost:3000`)

### 3. Mobile App (React Native / Expo)

```bash
cd Mobile-TodoListApp
pnpm install
cp .env.example .env
pnpm start
```

- **Android Emulator**: Default otomatis mengarah ke `http://10.0.2.2:3000`.
- **HP Fisik (Wi-Fi LAN)**: Atur `EXPO_PUBLIC_API_URL=http://<IP_LAPTOP>:3000` atau ubah langsung di menu **Backend Server** pada layar Login / Profil.
- **Web Preview**: Tekan `w` di terminal Expo (atau jalankan `npx expo start --web`).

---

## Ringkasan Endpoint API

Dokumentasi lengkap interaktif beserta skema DTO tersedia di `http://localhost:3000/api/docs`.

| Modul | Method & Endpoint | Keterangan |
| :--- | :--- | :--- |
| **Health** | `GET /health` | Cek status kesehatan layanan backend |
| **Auth** | `POST /auth/register`, `/login`, `/refresh`, `/logout` | Registrasi, login JWT, rotasi refresh token, dan logout |
| **Todos** | `POST /todos`, `GET /todos`, `GET /todos/:id`, `PATCH /todos/:id`, `DELETE /todos/:id` | CRUD tugas pribadi (filter, rentang tanggal `startDate`/`endDate`, `sortBy`, `sortOrder`, paginasi) |
| **Todos** | `GET /todos/public` | Feed tugas publik komunitas dari seluruh pengguna |
| **Users** | `GET /users/me`, `PATCH /users/me`, `POST /users/change-password` | Profil akun + statistik tugas, edit profil, dan ganti kata sandi |
| **Users** | `GET /users/search?search=...`, `GET /users/:id/todos` | Pencarian pengguna dan daftar tugas publik milik pengguna lain |
| **Upload** | `POST /upload`, `DELETE /upload/:filename`, `GET /upload/stats`, `POST /upload/cleanup` | Upload gambar Multer, hapus berkas, statistik storage, dan cleanup *orphan files* |
| **Scheduler** | `GET /scheduler/status`, `POST /scheduler/trigger-reminders`, `POST /scheduler/trigger-cleanup` | Status cron job dan pemicu manual reminder/cleanup |

---

## Pengujian End-to-End (E2E)

```bash
cd backend-multer
pnpm run test:e2e
```

Suite pengujian Jest + Supertest mencakup **46 skenario** (Auth & Refresh Rotation, CRUD & Isolasi Todo, Feed Publik, Filter Kalender, Upload Multer, Profil `/users/me`, dan Reminder Scheduler).

---

## Dokumentasi Per Sub-Proyek

- Backend: [backend-multer/README.md](./backend-multer/README.md)
- Frontend Web: [frontend/README.md](./frontend/README.md)
- Mobile App: [Mobile-TodoListApp/README.md](./Mobile-TodoListApp/README.md)
