# Backend TodoFlow (NestJS)

REST API *Modular Monolith* untuk aplikasi manajemen tugas multi-client **TodoFlow** (Next.js Web & React Native Mobile), dilengkapi autentikasi JWT + refresh token rotation, dokumentasi Swagger (`/api/docs`), isolasi tugas pribadi vs feed publik, filter rentang tanggal kalender, upload gambar Multer dengan pembersihan *orphan files*, serta *cron scheduler* pengingat email.

## Tech Stack

- **Framework**: NestJS 11 + TypeScript
- **ORM & Database**: Prisma ORM + SQLite (`DATABASE_URL`)
- **Dokumentasi API**: OpenAPI / Swagger UI (`@nestjs/swagger`) di `/api/docs`
- **Autentikasi**: Passport JWT (Access Token 15m + Refresh Token Rotation 7d) & `bcryptjs`
- **File Upload**: Multer (khusus gambar `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, maks. 5 MB) + proteksi *path traversal* & cleanup otomatis
- **Scheduler & Mailer**: `@nestjs/schedule`, `@nestjs-modules/mailer` (Nodemailer + Handlebars) dengan `MAIL_MOCK` & fallback otomatis

## Struktur Modul (`src/`)

- `prisma/`: Singleton `@Global() PrismaModule` & `PrismaService` (`OnModuleInit` + `OnModuleDestroy`)
- `auth/`: Register, login, refresh token rotation, logout (JWT async config via `ConfigService`)
- `todos/`: CRUD tugas pribadi terisolasi, feed publik (`GET /todos/public`), filter rentang tanggal kalender (`startDate`/`endDate`), dan sorting dinamis
- `users/`: Profil & statistik akun (`GET /users/me`), update profil (`PATCH /users/me`), ganti password (`POST /users/change-password`), pencarian user, dan tugas publik user lain
- `upload/`: Upload gambar Multer, hapus file (`DELETE /upload/:filename`), statistik storage, dan pembersihan *orphan files*
- `scheduler/`: Cron reminder tiap jam (`0 * * * *`), pembersihan *orphan files* harian pukul `02:00 WIB`, serta endpoint trigger manual
- `mail/`: Pengiriman email pengingat dengan mode `MAIL_MOCK=true` untuk pengembangan lokal

## Konfigurasi Environment

Salin `.env.example` menjadi `.env`:

```env
PORT=3000
CORS_ORIGINS=http://localhost:3001,http://localhost:3000,http://localhost:8081,http://localhost:19006
DATABASE_URL="file:./dev.db"

JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key

MAIL_HOST=smtp.gmail.com
MAIL_PORT=465
MAIL_USER=your_email@gmail.com
MAIL_PASS=your_app_password
MAIL_FROM=your_email@gmail.com
MAIL_MOCK=true
```

## Instalasi & Menjalankan

```bash
pnpm install
npx prisma generate
npx prisma db push
pnpm run start:dev
```

- Server berjalan di `http://localhost:3000`
- Swagger UI tersedia di `http://localhost:3000/api/docs`

## Pengujian E2E

```bash
pnpm run test:e2e
```
