# Analisis Fitur — SaaS Manajemen Kost

> **Dokumen**: 02-analisis-fitur.md  
> **Versi**: 1.0.0  
> **Status**: Final  

---

## 1. Daftar Fitur Lengkap per Modul

### 1.1 Modul Autentikasi & Manajemen Akun (AUTH)

| Kode | Fitur | Deskripsi | Prioritas |
|------|-------|-----------|-----------|
| AUTH-01 | Registrasi Owner | Pendaftaran akun dengan email & nomor HP | P0 |
| AUTH-02 | Login Multi-Metode | Login via email/password, Google OAuth, OTP WhatsApp | P0 |
| AUTH-03 | Lupa Password | Reset password via email atau OTP telepon | P0 |
| AUTH-04 | Manajemen Profil | Edit foto profil, nama, kontak, password | P0 |
| AUTH-05 | Manajemen Role & Tim | Invite/remove anggota tim (admin, staff) | P1 |
| AUTH-06 | Permission Settings | Atur akses fitur per role (CRUD) | P1 |
| AUTH-07 | Audit Trail Aktivitas | Catat semua aksi penting pengguna | P1 |
| AUTH-08 | Two-Factor Auth | Google Authenticator atau SMS OTP | P2 |
| AUTH-09 | Session Management | Lihat & logout session aktif | P1 |
| AUTH-10 | Impersonate User | Super Admin bisa login sebagai owner lain | P2 |

### 1.2 Modul Manajemen Properti (PROP)

| Kode | Fitur | Deskripsi | Prioritas |
|------|-------|-----------|-----------|
| PROP-01 | Tambah Properti | Input data properti (nama, alamat, tipe, dll) | P0 |
| PROP-02 | Edit Properti | Update informasi properti kapan saja | P0 |
| PROP-03 | Upload Foto Properti | Galeri foto properti (max 15 foto) | P0 |
| PROP-04 | Fasilitas Properti | Atur fasilitas umum (AC, WiFi, Parkir, Dapur, dll) | P0 |
| PROP-05 | Aturan Kos | Input & edit peraturan kost per properti | P0 |
| PROP-06 | Soft Delete Properti | Hapus properti tanpa kehilangan data | P0 |
| PROP-07 | Map Lokasi | Pin lokasi properti di Google Maps | P1 |
| PROP-08 | Publikasi ke Portal | Toggle tampilkan properti di portal publik | P1 |
| PROP-09 | Statistik Properti | Okupansi, revenue, performa per properti | P1 |

### 1.3 Modul Manajemen Kamar (ROOM)

| Kode | Fitur | Deskripsi | Prioritas |
|------|-------|-----------|-----------|
| ROOM-01 | Tambah Kamar | Input nomor, lantai, tipe, harga kamar | P0 |
| ROOM-02 | Edit Kamar | Update detail kamar individual | P0 |
| ROOM-03 | Tipe Kamar | Kategorisasi: Standar, VIP, Premium, Ekonomi | P0 |
| ROOM-04 | Status Kamar | Tersedia / Terisi / Maintenance / Booking | P0 |
| ROOM-05 | Foto Kamar | Upload & atur foto per kamar | P0 |
| ROOM-06 | Harga Dinamis | Harga berbeda untuk sewa bulanan/tahunan | P1 |
| ROOM-07 | Denah Visual | Grid/denah kamar per lantai drag-and-drop | P2 |
| ROOM-08 | Import Massal | Import data kamar via Excel/CSV | P1 |
| ROOM-09 | Export Excel | Download daftar kamar dalam Excel | P1 |
| ROOM-10 | Fasilitas Kamar | Atur fasilitas spesifik per kamar | P1 |

### 1.4 Modul Manajemen Penyewa/Tenant (TNT)

| Kode | Fitur | Deskripsi | Prioritas |
|------|-------|-----------|-----------|
| TNT-01 | Tambah Penyewa Baru | Input data lengkap penyewa | P0 |
| TNT-02 | Edit Data Penyewa | Update data personal & kontak | P0 |
| TNT-03 | Upload Dokumen | Scan KTP, KK, kontrak, dokumen lain | P0 |
| TNT-04 | Pencarian & Filter | Cari berdasarkan nama, kamar, status, periode | P0 |
| TNT-05 | Riwayat Penyewa | Semua histori: kontrak, pembayaran, keluhan | P1 |
| TNT-06 | Export Data | Download data penyewa dalam CSV/Excel/PDF | P1 |
| TNT-07 | Blacklist | Tandai penyewa bermasalah (non-aktif) | P1 |
| TNT-08 | Portal Login Tenant | Akses untuk tenant lihat tagihan & kontrak | P1 |

### 1.5 Modul Kontrak (KTR)

| Kode | Fitur | Deskripsi | Prioritas |
|------|-------|-----------|-----------|
| KTR-01 | Buat Kontrak Baru | Generate kontrak sewa digital | P0 |
| KTR-02 | Template Kontrak | Simpan & pilih klausul standar | P0 |
| KTR-03 | Tanda Tangan Digital | Tenant tanda tangan via link/QR | P1 |
| KTR-04 | Perpanjang Kontrak | Perpanjang dengan data existing atau harga baru | P1 |
| KTR-05 | Download PDF | Export kontrak ke PDF legal | P0 |
| KTR-06 | Notifikasi Expired | Reminder H-30, H-14, H-7, H-1 | P0 |
| KTR-07 | Riwayat Kontrak | Histori semua kontrak per tenant | P1 |
| KTR-08 | Early Termination | Hentikan kontrak sebelum masa berlaku | P1 |

### 1.6 Modul Tagihan & Pembayaran (PAY)

| Kode | Fitur | Deskripsi | Prioritas |
|------|-------|-----------|-----------|
| PAY-01 | Generate Tagihan Otomatis | Tagihan bulanan auto generate tiap tanggal 25 | P0 |
| PAY-02 | Tagihan Manual | Buat tagihan khusus (denda, service tambahan) | P0 |
| PAY-03 | Catat Pembayaran | Input pembayaran masuk (tunai/transfer) | P0 |
| PAY-04 | Riwayat Pembayaran | Histori semua transaksi per tenant | P0 |
| PAY-05 | Status Tagihan | UNPAID / PAID / OVERDUE / PARTIAL | P0 |
| PAY-06 | Bukti Transfer | Upload & verifikasi bukti bayar | P0 |
| PAY-07 | Payment Gateway | Integrasi Midtrans/Xendit (QRIS, VA, e-Wallet) | P1 |
| PAY-08 | Notifikasi Tagihan | Reminder otomatis via WA & email | P0 |
| PAY-09 | Denda Keterlambatan | Hitung denda % per hari otomatis | P1 |
| PAY-10 | Laporan Keuangan | Pemasukan, piutang, grafik tren | P1 |
| PAY-11 | Export Laporan | PDF / Excel / CSV / Google Sheets | P1 |
| PAY-12 | Pajak PPh Final | Hitung PPh final 10% dari sewa | P2 |
| PAY-13 | Deposit Management | Catat, potong, refund deposit | P1 |

### 1.7 Modul Booking & Pemesanan (BOK)

| Kode | Fitur | Deskripsi | Prioritas |
|------|-------|-----------|-----------|
| BOK-01 | Cari Kost Publik | Portal pencarian kost untuk calon penyewa | P1 |
| BOK-02 | Cek Ketersediaan | Lihat kamar tersedia secara real-time | P1 |
| BOK-03 | Form Booking | Isi data calon penyewa untuk booking | P1 |
| BOK-04 | Konfirmasi Booking | Owner setujui/tolak booking | P1 |
| BOK-05 | DP Booking | Minta uang muka untuk konfirmasi booking | P1 |
| BOK-06 | Waiting List | Antrean jika kamar belum tersedia | P2 |
| BOK-07 | Riwayat Booking | Histori semua pemesanan | P2 |

### 1.8 Modul Laporan & Analitik (LAP)

| Kode | Fitur | Deskripsi | Prioritas |
|------|-------|-----------|-----------|
| LAP-01 | Dashboard Owner | Ringkasan visual: revenue, piutang, okupansi | P0 |
| LAP-02 | Laporan Bulanan | Pemasukan & pengeluaran per bulan | P1 |
| LAP-03 | Laporan Okupansi | Tingkat hunian per properti & per periode | P1 |
| LAP-04 | Laporan Piutang | Daftar penyewa menunggak dengan jumlah | P1 |
| LAP-05 | Laporan Pajak | Rekap tahunan siap SPT PPh final | P2 |
| LAP-06 | Grafik & Chart | Visual data: bar, line, pie chart | P1 |
| LAP-07 | Properti Ranking | Performa properti (okupansi, revenue) | P2 |

### 1.9 Modul Subscription & Billing Platform (SUB)

| Kode | Fitur | Deskripsi | Prioritas |
|------|-------|-----------|-----------|
| SUB-01 | Pilih Paket | Pilih tier subscription (Starter/Pro/Enterprise) | P0 |
| SUB-02 | Trial 14 Hari | Masa percobaan gratis tanpa kartu kredit | P0 |
| SUB-03 | Bayar Subscription | Pembayaran via transfer / gateway | P0 |
| SUB-04 | Upgrade Paket | Upgrade kapan saja (prorata) | P1 |
| SUB-05 | Downgrade Paket | Turun paket (efektif bulan depan) | P1 |
| SUB-06 | Limit Enforcement | Blok fitur jika melebihi batas paket | P0 |
| SUB-07 | Notifikasi Tagihan Sub | Reminder pembayaran subscription H-7 | P0 |
| SUB-08 | Riwayat Subscription | Histori perubahan paket & pembayaran | P1 |
| SUB-09 | Kupon/Promo | Input & validasi kode promo | P2 |
| SUB-10 | Invoice Subscription | Download invoice subscription PDF | P1 |

### 1.10 Modul Notifikasi & Komunikasi (NOT)

| Kode | Fitur | Deskripsi | Prioritas |
|------|-------|-----------|-----------|
| NOT-01 | In-App Notification | Notifikasi di dalam aplikasi (bell icon) | P0 |
| NOT-02 | WhatsApp Gateway | Kirim pesan via WA API | P0 |
| NOT-03 | Email Notification | Kirim email via SMTP/SES | P0 |
| NOT-04 | Push Notification | Browser push notification | P1 |
| NOT-05 | Template Pesan | Simpan template notifikasi standar | P1 |
| NOT-06 | Broadcast | Kirim pesan massal ke semua tenant | P1 |
| NOT-07 | Log Komunikasi | Histori semua notifikasi terkirim | P1 |

### 1.11 Modul Super Admin (SAD)

| Kode | Fitur | Deskripsi | Prioritas |
|------|-------|-----------|-----------|
| SAD-01 | Dashboard Super Admin | Overview seluruh platform: owner, revenue, server | P0 |
| SAD-02 | Manajemen Owner | CRUD owner, aktivasi/suspend akun | P0 |
| SAD-03 | Manajemen Subscription | Atur paket, harga, kupon, trial | P0 |
| SAD-04 | Monitoring Server | CPU, memory, disk, error rate | P1 |
| SAD-05 | Global Reports | Laporan seluruh platform (aggregate) | P1 |
| SAD-06 | System Configuration | Konfigurasi global (gateway, template, dll) | P1 |
| SAD-07 | Audit Log | Log aktivitas semua user di platform | P1 |
| SAD-08 | Support Ticket Management | Tiket support dari owner | P1 |
| SAD-09 | Announcement | Kirim pengumuman ke semua owner | P2 |

---

## 2. Prioritas Matrix (P0–P4)

### 2.1 Definition

| Level | Definisi | Timeline |
|-------|----------|----------|
| **P0** | Critical — gagal operasi tanpa fitur ini | MVP (Rilis 1) |
| **P1** | High — penting untuk V1 lengkap | Rilis 2 (H+30) |
| **P2** | Medium — enhancement untuk produktivitas | Rilis 3 (H+60) |
| **P3** | Low — nice to have | Rilis 4 (H+90) |
| **P4** | Future — perlu riset lebih lanjut | Roadmap V2 |

### 2.2 Effort vs Impact Matrix

```mermaid
quadrantChart
    title Priority Matrix — Effort vs Impact
    x-axis Low Effort --> High Effort
    y-axis Low Impact --> High Impact
    quadrant-1 "Quick Wins (Do First)"
    quadrant-2 "Major Projects (Plan)"
    quadrant-3 "Low Priority (Drop)"
    quadrant-4 "Thankless (Avoid)"
    "Register Login": [0.15, 0.85]
    "Manajemen Kamar": [0.2, 0.85]
    "Manajemen Tenant": [0.25, 0.8]
    "Tagihan Otomatis": [0.35, 0.9]
    "Catat Pembayaran": [0.3, 0.85]
    "Kontrak Digital": [0.4, 0.75]
    "Dashboard": [0.3, 0.8]
    "Payment Gateway": [0.6, 0.9]
    "Notif WA": [0.45, 0.7]
    "Laporan Keuangan": [0.5, 0.7]
    "Portal Cari Kost": [0.65, 0.55]
    "Multi-User": [0.3, 0.6]
    "Denah Visual": [0.8, 0.35]
    "TTD Digital": [0.7, 0.6]
    "API Integration": [0.85, 0.5]
    "AI Harga": [0.95, 0.3]
```

### 2.3 MVP Fitur (P0 — Wajib untuk Rilis Pertama)

| No | Fitur | Modul | Estimasi Waktu |
|----|-------|-------|---------------|
| 1 | Registrasi & Login | AUTH | 3 hari |
| 2 | Manajemen Profil | AUTH | 1 hari |
| 3 | Subscription + Trial | SUB | 5 hari |
| 4 | Tambah & Edit Properti | PROP | 3 hari |
| 5 | Upload Foto Properti | PROP | 2 hari |
| 6 | Tambah & Edit Kamar | ROOM | 3 hari |
| 7 | Status Kamar | ROOM | 1 hari |
| 8 | Tipe Kamar + Harga | ROOM | 2 hari |
| 9 | Tambah & Edit Penyewa | TNT | 3 hari |
| 10 | Upload Dokumen Tenant | TNT | 2 hari |
| 11 | Buat Kontrak + PDF | KTR | 5 hari |
| 12 | Template Kontrak | KTR | 2 hari |
| 13 | Generate Tagihan Otomatis | PAY | 4 hari |
| 14 | Catat Pembayaran | PAY | 3 hari |
| 15 | Status Tagihan (Lunas/Tunggak) | PAY | 2 hari |
| 16 | Dashboard Owner | LAP | 4 hari |
| 17 | In-App Notification | NOT | 3 hari |
| 18 | Notifikasi WA/Email | NOT | 4 hari |
| 19 | Manajemen Tim (1 admin) | AUTH | 3 hari |
| 20 | Limit Enforcement | SUB | 2 hari |
| **Total Estimasi MVP** | | | **~55 hari kerja** |

---

## 3. Matriks Ketergantungan Antar Modul

```mermaid
graph LR
    A[AUTH] --> B[SUB]
    A --> C[PROP]
    C --> D[ROOM]
    D --> E[TNT]
    D --> G[BOK]
    E --> F[KTR]
    E --> H[PAY]
    F --> H
    H --> I[LAP]
    A --> J[NOT]
    E --> J
    H --> J
    B --> K[SADMIN]
    A --> K
    C --> K
```

### 3.1 Dependency Rules

| Modul | Bergantung Pada | Dibutuhkan Oleh |
|-------|----------------|-----------------|
| AUTH | — | Semua modul |
| SUB | AUTH | PROP (limit check) |
| PROP | AUTH, SUB | ROOM, LAP, BOK |
| ROOM | PROP | TNT, KTR, BOK, LAP |
| TNT | ROOM | KTR, PAY |
| KTR | TNT, ROOM | PAY, LAP |
| PAY | TNT, INVOICE | LAP |
| BOK | ROOM | TNT (konversi) |
| LAP | Semua di atas | — |
| NOT | AUTH, TNT, PAY | — |
| SADMIN | AUTH semua modul | — |

---

## 4. Spesifikasi Non-Fungsional

| Aspek | Spesifikasi |
|-------|-------------|
| **Waktu Respons API** | < 500ms (p95) untuk read, < 2s untuk write |
| **Concurrent Users** | Mendukung 1.000+ concurrent users |
| **Database Size** | Siap untuk 1 juta+ record |
| **Availability** | 99,9% uptime (max 8 jam downtime/tahun) |
| **Data Backup** | Backup otomatis setiap 6 jam |
| **Bandwidth** | Optimasi gambar, lazy loading |
| **Security** | Enkripsi AES-256 at rest, TLS 1.3 in transit |
| **Audit** | Semua operasi CRUD tercatat |
| **GDPR/Privacy** | Sesuai UU PDP Indonesia |
| **Offline** | PWA dengan service worker cache |
| **Mobile** | Responsive design, mobile-first |

---

> **Dokumen ini bersifat rahasia dan milik PT. KosCanggih Teknologi Indonesia.**  
> *Tidak untuk disebarluaskan tanpa izin tertulis.*
