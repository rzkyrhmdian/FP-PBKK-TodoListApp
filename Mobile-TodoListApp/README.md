# TodoFlow Mobile - React Native (Expo)

Aplikasi mobile manajemen tugas cerdas (**TodoFlow**) yang dimigrasikan dari platform web ke mobile menggunakan **React Native & Expo**, dirancang sesuai spesifikasi UI FigCraft dan terhubung langsung ke backend **NestJS + Multer + Prisma + SQLite**.

Proyek ini merupakan bagian dari tugas mata kuliah **Pemrograman Perangkat Bergerak (PPB)**.

---

## Profil Mahasiswa
- **Nama**: Moh. Rizky Rahmadian Makkani
- **NRP**: 5025231035
- **Departemen**: Teknik Informatika - Institut Teknologi Sepuluh Nopember (ITS)

---

## Fitur Utama & Kesesuaian Layar (FigCraft UI)

Aplikasi dibangun dengan presisi tinggi mengacu pada rancangan antarmuka FigCraft:

1. **Layar Masuk / Login (`01_Login.png`)**
   - Header logo dengan ikon checklist ungu dan tipografi modern.
   - Form kredensial email/username & kata sandi dengan ikon `Mail`, `Lock`, dan toggle *show/hide password*.
   - Checkbox *Ingat Saya*, navigasi *Lupa Kata Sandi*, dan tombol *Daftar di sini*.
   - Integrasi autentikasi JWT (`POST /auth/login`) dan simpan sesi via `@react-native-async-storage/async-storage`.
   - Tombol konfigurasi Host Server untuk fleksibilitas testing di berbagai environment.

2. **Dashboard / Beranda Tugas (`02_Dashboard.png`)**
   - Avatar pengguna aktif dengan status online badge dan sapaan personal (*"Halo, Budi!"*).
   - Kartu statistik aktivitas (*Total Tugas*, *Tertunda*, *Selesai*).
   - Kolom pencarian tugas instan (*search query*) dan tombol filter prioritas.
   - Kategori chips dinamis (*Semua*, *Kuliah*, *PBKK*, *Pribadi*).
   - Daftar tugas interaktif: checklist selesai, badge prioritas warna (*Tinggi*, *Sedang*, *Rendah*), badge kategori, badge visibilitas (*Publik / Pribadi*), indikator tanggal due date & lampiran foto.
   - Floating Action Button (FAB `+`) untuk membuat tugas baru.

3. **Kalender & Tenggat Waktu (`03_Calendar.png`)**
   - Tampilan kalender bulanan interaktif dengan navigasi bulan dan tombol *Hari Ini*.
   - Penanda titik warna (*event dots*) pada tanggal yang memiliki deadline tugas sesuai tingkat prioritas.
   - Daftar agenda harian pada tanggal yang dipilih.
   - Badge pengingat otomatis: *🔔 Reminder Email Scheduler aktif (H-1)*.

4. **Form Tambah / Edit Tugas (`04_CreateTask.png`)**
   - Input judul tugas dan deskripsi detail multi-line.
   - Pemilih kategori tugas dengan opsi `+ Baru` untuk menambah kategori kustom langsung.
   - Pemilih tingkat prioritas: *Rendah*, *Sedang*, dan *Tinggi*.
   - Pemilih tenggat waktu (*Due Date*) dengan format tanggal & jam WIB.
   - **Upload Lampiran Gambar (Multer)**: Terintegrasi dengan `expo-image-picker` untuk mengambil foto dari galeri HP dan mengunggahnya secara langsung via endpoint `POST /upload` (multipart/form-data). Menampilkan preview thumbnail dan tombol hapus lampiran.
   - Switch toggle: *Tugas Publik (Bisa dilihat pengguna lain)*.

5. **Jelajahi Pengguna & Teman (`05_ExploreUsers.png`)**
   - Pencarian teman kuliah berdasarkan nama atau `@username`.
   - Kartu horizontal *Pengguna Terpopuler* menampilkan avatar, nama, dan jumlah tugas publik.
   - Feed *Tugas Publik Terbaru* dari mahasiswa lain dengan info pembuat tugas, kategori, dan deadline.
   - Layar detail profil mahasiswa lain (`UserDetailScreen`) untuk melihat seluruh daftar tugas publik mereka.

6. **Profil Pengguna & Pengaturan (`06_UserProfile.png`)**
   - Kartu identitas mahasiswa ITS: avatar, nama lengkap, handle, instansi, dan email kampus.
   - Grid statistik 2x2: *Total Tugas Dibuat*, *% Selesai*, *Tugas Sedang Aktif*, dan *Tugas Dibagikan Publik*.
   - Pengaturan fitur: Toggle *Pengingat Email Harian*, Menu *Keamanan & Kata Sandi*, Pengaturan *Tema Aplikasi*, dan Pengaturan *Host Server Backend*.
   - Tombol *Keluar dari Akun (Logout)* yang membersihkan access & refresh token.

---

## Struktur Folder Proyek

```text
Mobile-TodoListApp/
├── assets/                  # Logo ITS, icon, splash, adaptive-icon
├── src/
│   ├── api/
│   │   └── apiClient.ts     # Client HTTP fetch dengan JWT interceptor & auto-refresh token
│   ├── components/
│   │   ├── StatCard.tsx     # Komponen kartu metrik statistik
│   │   └── TaskCard.tsx     # Komponen kartu item tugas interaktif
│   ├── constants/
│   │   ├── config.ts        # Konfigurasi URL backend & switch host dinamis
│   │   └── theme.ts         # Palet warna, tipografi, dan bayangan (FigCraft Theme)
│   ├── context/
│   │   └── AuthContext.tsx  # React Context untuk status login dan profil user
│   ├── navigation/
│   │   └── AppNavigator.tsx # Navigasi React Navigation (Bottom Tabs + Native Stack)
│   ├── screens/
│   │   ├── LoginScreen.tsx       # 01_Login
│   │   ├── RegisterScreen.tsx    # Register Akun Baru
│   │   ├── DashboardScreen.tsx   # 02_Dashboard
│   │   ├── CalendarScreen.tsx    # 03_Calendar
│   │   ├── CreateTaskScreen.tsx  # 04_CreateTask
│   │   ├── ExploreScreen.tsx     # 05_ExploreUsers
│   │   ├── UserDetailScreen.tsx  # Detail Tugas Teman
│   │   └── ProfileScreen.tsx     # 06_UserProfile
│   ├── types/
│   │   └── index.ts         # TypeScript interface: User, Todo, API Response
│   └── utils/
│       └── date.ts          # Format tanggal dan jam bahasa Indonesia
├── App.tsx                  # Root Application Component
├── app.json                 # Konfigurasi Expo & App Manifest
├── index.ts                 # Expo Entry Point
├── package.json             # Dependensi proyek
└── tsconfig.json            # Konfigurasi TypeScript
```

---

## Cara Menjalankan Aplikasi Mobile

### 1. Prasyarat
- Node.js versi 18+
- pnpm / npm
- Aplikasi **Expo Go** di HP Android/iOS (jika menggunakan HP fisik), atau Android Emulator / iOS Simulator.

### 2. Jalankan Backend (NestJS)
Pastikan backend di folder `FP-PBKK-TodoListApp/backend-multer` sudah berjalan:
```bash
cd ../backend-multer
pnpm run start:dev
```
Backend akan berjalan di port `3000`.

### 3. Konfigurasi Alamat Server Backend pada HP
- **Jika menggunakan Android Emulator**: Default host adalah `http://10.0.2.2:3000`.
- **Jika menggunakan HP Fisik (Expo Go via Wi-Fi)**:
  1. Cek IP lokal komputer Anda menggunakan `ipconfig` (misal: `192.168.1.15`).
  2. Buka aplikasi TodoFlow Mobile, ketuk opsi **Backend Server** di bawah layar Login atau menu **Host Server Backend** di layar Profil.
  3. Masukkan `http://192.168.1.15:3000` dan simpan.

### 4. Jalankan Aplikasi Mobile
Masuk ke folder `Mobile-TodoListApp` lalu jalankan Metro Bundler:
```bash
cd FP-PBKK-TodoListApp/Mobile-TodoListApp
pnpm start
```
Atau:
```bash
npx expo start
```

- Tekan `a` untuk membuka di **Android Emulator**.
- Scan **QR Code** menggunakan kamera HP (iOS) atau aplikasi **Expo Go** (Android) untuk membuka langsung di ponsel Anda.
- Tekan `w` untuk membuka versi **Web**.

