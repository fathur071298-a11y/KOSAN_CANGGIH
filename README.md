<p align="center">
  <img src="frontend/public/favicon.svg" alt="KosCanggih Logo" width="80" />
  <h1 align="center">KosCanggih</h1>
  <p align="center"><strong>Kelola Kost Jadi Canggih</strong></p>
  <p align="center">
    Platform SaaS Manajemen Properti Kost Terintegrasi — Kelola properti, kamar, penyewa, tagihan, dan laporan keuangan dalam satu dasbor.
  </p>
</p>

<p align="center">
  <a href="#fitur">Fitur</a> •
  <a href="#teknologi">Teknologi</a> •
  <a href="#tangkapan-layar">Tangkapan Layar</a> •
  <a href="#cara-instalasi">Instalasi</a> •
  <a href="#struktur-proyek">Struktur</a> •
  <a href="#dokumentasi">Dokumentasi</a>
</p>

---

## Tentang KosCanggih

**KosCanggih** adalah platform SaaS manajemen properti kost yang dirancang khusus untuk pemilik dan pengelola kost di Indonesia. Aplikasi ini menyediakan sistem terintegrasi untuk mengelola seluruh operasional bisnis kost — dari manajemen kamar, pencatatan penyewa, pembuatan kontrak digital, tagihan otomatis, hingga laporan keuangan real-time.

### Masalah yang Dipecahkan

| Masalah | Solusi KosCanggih |
|---------|-------------------|
| Pembukuan manual & rawan hilang | Database terpusat dengan backup otomatis |
| Kesulitan tracking pembayaran | Sistem tagihan & notifikasi otomatis |
| Proses sewa tidak terstandarisasi | Kontrak digital & riwayat tenant |
| Laporan keuangan tidak tersedia | Dashboard analitik real-time |
| Pemasaran terbatas | Portal pencarian kost & website otomatis |
| Pengelolaan multi-properti rumit | Manajemen multi-unit terpusat |

---

## Fitur

### Modul Autentikasi & Akun
- Registrasi & login multi-metode (email, Google OAuth, OTP WhatsApp)
- Manajemen profil & password
- Role & permission tim (Owner, Admin, Staff)
- Audit trail aktivitas

### Manajemen Properti
- CRUD properti dengan foto & fasilitas
- Map lokasi & aturan kost
- Statistik okupansi & revenue per properti
- Publikasi ke portal pencarian

### Manajemen Kamar
- Kelola kamar dengan tipe, harga, fasilitas
- Status kamar: Tersedia, Terisi, Maintenance, Booking
- Upload foto per kamar
- Import/export Excel

### Manajemen Penyewa
- Data lengkap penyewa dengan dokumen (KTP, KK)
- Riwayat kontrak & pembayaran per penyewa
- Blacklist & screening tenant
- Export data CSV/Excel/PDF

### Kontrak Digital
- Generate kontrak sewa digital
- Template klausul standar
- Tanda tangan digital via link/QR
- Notifikasi perpanjangan & expired
- Export PDF legal

### Tagihan & Pembayaran
- Generate tagihan otomatis bulanan
- Pembayaran via QRIS, Virtual Account, e-Wallet (Midtrans)
- Tracking status: Paid, Pending, Overdue
- Denda keterlambatan otomatis
- Riwayat pembayaran lengkap

### Laporan & Analitik
- Dashboard ringkasan bisnis real-time
- Grafik pendapatan tahunan
- Statistik okupansi kamar
- Laporan piutang & tunggakan
- Export laporan ke PDF/Excel

### Notifikasi & Integrasi
- Notifikasi WhatsApp & Email otomatis
- Pengingat tagihan & kontrak expired
- Notifikasi booking baru & pembayaran
- Integrasi smart lock TTLock (IoT)

---

## Teknologi

### Frontend
| Teknologi | Versi |
|-----------|-------|
| **React** | 18.x |
| **TypeScript** | 5.x |
| **Vite** | 5.x |
| **React Router** | 6.x |
| **Zustand** | 4.x |
| **TanStack React Query** | 5.x |
| **Tailwind CSS** | 3.x |
| **Shadcn/ui** | latest |
| **Recharts** | 2.x |
| **Framer Motion** | 12.x |
| **Axios** | 1.x |

### Backend
| Teknologi | Versi |
|-----------|-------|
| **NestJS** | 10.x |
| **TypeScript** | 5.x |
| **Prisma** | 5.x |
| **PostgreSQL** | 16 |
| **Redis** | 7 |
| **BullMQ** | 10.x |
| **Passport + JWT** | 10.x / 4.x |
| **Socket.IO** | 4.x |
| **Midtrans** | - |
| **Swagger** | 7.x |

### Infrastruktur
| Teknologi | Fungsi |
|-----------|--------|
| **Docker** | Containerization |
| **Nginx** | Reverse Proxy |
| **MinIO** | File Storage (S3-compatible) |
| **GitHub Actions** | CI/CD |

---

## Tangkapan Layar

### Halaman Landing

| Beranda | Fitur | Harga |
|:-------:|:-----:|:-----:|
| ![Beranda](screenshots/home.png) | ![Fitur](screenshots/features.png) | ![Harga](screenshots/pricing.png) |

| FAQ | Kontak | Blog |
|:---:|:------:|:----:|
| ![FAQ](screenshots/faq.png) | ![Kontak](screenshots/contact.png) | ![Blog](screenshots/blog.png) |

| Cari Kost | Login | Register |
|:---------:|:-----:|:--------:|
| ![Cari Kost](screenshots/search.png) | ![Login](screenshots/login.png) | ![Register](screenshots/register.png) |

### Dashboard

| Dashboard Utama | Properti | Kamar |
|:---------------:|:--------:|:-----:|
| ![Dashboard](screenshots/dashboard.png) | ![Properti](screenshots/properties.png) | ![Kamar](screenshots/rooms.png) |

| Penyewa | Booking | Kontrak |
|:-------:|:-------:|:-------:|
| ![Penyewa](screenshots/residents.png) | ![Booking](screenshots/bookings.png) | ![Kontrak](screenshots/contracts.png) |

| Tagihan | Pembayaran | Pengeluaran |
|:-------:|:----------:|:-----------:|
| ![Tagihan](screenshots/invoices.png) | ![Pembayaran](screenshots/payments.png) | ![Pengeluaran](screenshots/expenses.png) |

| Laporan | Notifikasi | Pengaturan |
|:-------:|:----------:|:----------:|
| ![Laporan](screenshots/reports.png) | ![Notifikasi](screenshots/notifications.png) | ![Pengaturan](screenshots/settings.png) |

| Langganan |
|:---------:|
| ![Langganan](screenshots/subscription.png) |

---

## Cara Instalasi

### Prasyarat

- Node.js 18+ & npm
- Docker & Docker Compose
- PostgreSQL 16 (atau via Docker)
- Redis 7 (atau via Docker)

### 1. Clone Repository

```bash
git clone https://github.com/fathur071298-a11y/KOSAN_CANGGIH.git
cd KOSAN_CANGGIH
```

### 2. Jalankan dengan Docker (Mudah)

```bash
docker compose up -d
```

Aplikasi akan berjalan di:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000/api/v1`
- Swagger Docs: `http://localhost:3000/api/v1/docs`
- Nginx: `http://localhost:80`

### 3. Atau Jalankan Manual

**Backend:**
```bash
cd backend
cp .env.example .env  # Atur konfigurasi database
npm install
npx prisma migrate dev
npm run start:dev
```

**Frontend:**
```bash
cd frontend
cp .env.example .env  # Atur API_URL
npm install
npm run dev
```

### 4. Variabel Environment

Berkas `.env.example` sudah tersedia di masing-masing folder (`backend/` dan `frontend/`). Salin ke `.env` dan sesuaikan konfigurasi:

```env
# Backend
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/kos_canggih
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
MIDTRANS_SERVER_KEY=your-midtrans-key
```

---

## Struktur Proyek

```
kos-canggih/
├── frontend/                 # React + Vite + TypeScript
│   ├── src/
│   │   ├── components/       # UI components (Shadcn/ui)
│   │   ├── pages/            # Halaman aplikasi
│   │   │   ├── landing/      # Landing pages (publik)
│   │   │   ├── auth/         # Login, Register, dll
│   │   │   └── dashboard/    # Dashboard (otentikasi)
│   │   ├── layouts/          # Layout wrapper
│   │   ├── hooks/            # Custom hooks
│   │   ├── stores/           # Zustand state management
│   │   ├── lib/              # Utility functions
│   │   └── types/            # TypeScript type definitions
│   └── ...
├── backend/                  # NestJS + Prisma + PostgreSQL
│   ├── src/
│   │   ├── modules/          # Modul bisnis
│   │   │   ├── auth/         # Autentikasi
│   │   │   ├── properties/   # Properti
│   │   │   ├── rooms/        # Kamar
│   │   │   ├── residents/    # Penyewa
│   │   │   ├── bookings/     # Booking
│   │   │   ├── contracts/    # Kontrak
│   │   │   ├── invoices/     # Tagihan
│   │   │   ├── payments/     # Pembayaran (Midtrans)
│   │   │   ├── expenses/     # Pengeluaran
│   │   │   ├── reports/      # Laporan
│   │   │   ├── notifications/# Notifikasi
│   │   │   ├── subscriptions/# Langganan
│   │   │   └── smart-lock/   # Integrasi IoT TTLock
│   │   ├── common/           # Shared (guards, decorators, prisma)
│   │   └── config/           # Konfigurasi aplikasi
│   └── ...
├── docker/                   # Nginx config, dll
├── docs/                     # Dokumentasi lengkap
├── screenshots/              # Tangkapan layar aplikasi
└── docker-compose.yml
```

---

## Dokumentasi

Dokumentasi lengkap tersedia di folder [`docs/`](docs/):

| Dokumen | Deskripsi |
|---------|-----------|
| [Analisis Bisnis](docs/01-analisis-bisnis.md) | Analisis pasar, revenue model, SWOT, strategi Go-to-Market |
| [Analisis Fitur](docs/02-analisis-fitur.md) | Fitur lengkap per modul dengan prioritas (P0-P2) |
| [User Flow](docs/03-user-flow.md) | Alur pengguna untuk Owner, Tenant, dan Super Admin |
| [Flowchart](docs/04-flowchart.md) | Diagram alur proses bisnis (booking, payment, dll) |
| [Use Case Diagram](docs/05-use-case-diagram.md) | Diagram use case & matrix akses |
| [ERD](docs/06-erd.md) | Entity Relationship Diagram (26 entitas) |
| [Struktur Database](docs/07-struktur-database.md) | Skema SQL lengkap, migrasi, & backup strategy |
| [Struktur Folder Backend](docs/08-struktur-folder-backend.md) | Arsitektur NestJS modular |
| [Struktur Folder Frontend](docs/09-struktur-folder-frontend.md) | Arsitektur React + Vite |
| [API Design](docs/10-api-design.md) | Dokumentasi endpoint API (~150 endpoint) & WebSocket |
| [UI Design System](docs/11-ui-design-system.md) | Design tokens, komponen, layout, aksesibilitas |

---

## Lisensi

&copy; 2026 PT. KosCanggih Teknologi Indonesia. All rights reserved.
