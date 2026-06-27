# User Flow — SaaS Manajemen Kost

> **Dokumen**: 03-user-flow.md  
> **Versi**: 1.0.0  
> **Status**: Final  

---

## 1. Owner Flow (Pemilik/Pengelola Kost)

### 1.1 Registrasi & Onboarding

```mermaid
flowchart TD
    A[Mulai] --> B[Buka KosCanggih.com]
    B --> C[Klik \"Daftar Sekarang\"]
    C --> D[Isi Form Registrasi\nNama, Email, No. HP, Password]
    D --> E[Verifikasi OTP via WA/Email]
    E --> F{OTP Valid?}
    F -->|Ya| G[Pilih Paket Subscription\nStarter / Professional / Enterprise]
    F -->|Tidak| H[Resend OTP]
    H --> E
    G --> I[Pilih Trial 14 Hari atau Langganan]
    I --> J[Isi Data Bisnis\nNama Bisnis, Alamat, Tipe Kost]
    J --> K[Tutorial Onboarding 3 Langkah]
    K --> L[Langkah 1: Tambah Properti]
    L --> M[Langkah 2: Tambah Kamar]
    M --> N[Langkah 3: Daftarkan Penyewa]
    N --> O[Selesai — Masuk Dashboard]
    O --> P[Dashboard Owner]
```

**Deskripsi:**
1. Owner membuka website atau aplikasi KosCanggih
2. Klik "Daftar Sekarang" dan mengisi data diri
3. Sistem mengirim OTP ke WhatsApp/Email untuk verifikasi
4. Setelah verifikasi, owner memilih paket subscription (atau trial)
5. Sistem akan menampilkan tutorial onboarding interaktif
6. Owner menyelesaikan 3 langkah awal: tambah properti → tambah kamar → daftar penyewa
7. Selesai, masuk ke dashboard utama

### 1.2 Alur Tambah Properti

```mermaid
flowchart TD
    A[Dashboard Owner] --> B[Menu Properti Saya]
    B --> C[Klik \"+ Tambah Properti Baru\"]
    C --> D[Form Data Properti]
    
    D --> E[Nama Properti]
    D --> F[Alamat Lengkap\nProvinsi, Kota, Kecamatan, Detail]
    D --> G[Pilih Tipe Kost\nPria / Wanita / Campur]
    D --> H[Jumlah Lantai & Kamar per Lantai]
    D --> I[Fasilitas Tersedia\n✓ WiFi ✓ AC ✓ Parkir ✓ Dapur ✓ CCTV]
    D --> J[Upload Foto Properti\nMax 15 foto, format JPG/PNG]
    D --> K[Aturan Kost\nJam malam, tamu, larangan merokok, dll]
    
    K --> L[Klik \"Simpan Properti\"]
    L --> M[Properti Tersimpan]
    M --> N{Ingin tambah kamar?}
    N -->|Ya| O[Alur Tambah Kamar]
    N -->|Tidak| P[Kembali ke Dashboard]
    
    O --> Q[Input Jumlah Kamar & Detail]
    Q --> R[Kembali ke Daftar Properti]
    R --> S[Properti Siap Dikelola]
```

### 1.3 Alur Tambah Kamar

```mermaid
flowchart TD
    A[Pilih Properti] --> B[Menu Kamar]
    B --> C[Klik \"+ Tambah Kamar\"]
    C --> D[Pilih metode input]
    D --> E[Tambah Satu per Satu]
    D --> F[Import via Excel/CSV]
    
    E --> G[Form Detail Kamar]
    G --> H[Nomor Kamar]
    G --> I[Lantai ke-]
    G --> J[Tipe Kamar\nStandar / VIP / Premium]
    G --> K[Harga Sewa per Bulan]
    G --> L[Biaya Tambahan\nListrik, Air, Deposit, Service]
    G --> M[Ukuran Kamar (m²)]
    G --> N[Upload Foto Kamar]
    N --> O[Klik \"Simpan\"]
    
    F --> P[Download Template Excel]
    P --> Q[Isi Data Kamar di Excel]
    Q --> R[Upload File Excel]
    R --> S[Validasi Data]
    S --> T{Data Valid?}
    T -->|Ya| U[Import Massal Berhasil]
    T -->|Tidak| V[Tampilkan Error Baris per Baris]
    V --> Q
    
    O --> W[Kamar Berhasil Ditambahkan]
    U --> W
    
    W --> X[Default Status: TERSEDIA]
    X --> Y[Lihat di Grid/Daftar Kamar]
```

### 1.4 Alur Registrasi Penyewa Baru

```mermaid
flowchart TD
    A[Dashboard Owner] --> B[Menu Penyewa]
    B --> C[Klik \"+ Tambah Penyewa\"]
    C --> D{Pilih Sumber}
    
    D -->|Booking Masuk| E[Pilih dari Daftar Booking\nData sudah terisi sebagian]
    D -->|Input Manual| F[Form Kosong]
    
    E --> G[Review & Lengkapi Data]
    F --> G
    
    G --> H[Data Pribadi\nNama, NIK, TTL, Gender]
    G --> I[Kontak\nNo. HP, Email, Kontak Darurat]
    G --> J[Dokumen\nUpload Scan KTP]
    G --> K[Pilih Kamar\nDropdown kamar tersedia]
    G --> L[Pilih Tanggal Masuk]
    
    L --> M[Klik \"Simpan & Lanjut ke Kontrak\"]
    M --> N[Alur Buat Kontrak]
```

### 1.5 Alur Buat Kontrak Sewa

```mermaid
flowchart TD
    A[Data Penyewa Tersimpan] --> B[Menu Kontrak Baru]
    B --> C[Pilih Template Kontrak]
    
    C --> D[Template 1: Kontrak Standar 12 Bulan]
    C --> E[Template 2: Kontrak 6 Bulan]
    C --> F[Template 3: Kontrak Bebas + Aturan Kustom]
    
    D --> G[Preview & Edit Draft Kontrak]
    E --> G
    F --> G
    
    G --> H[Isi Detail Kontrak]
    H --> I[Nomor Kontrak (Auto)]
    H --> J[Periode Sewa\nTgl Mulai — Tgl Selesai]
    H --> K[Biaya\nSewa, Deposit, Layanan, Listrik, Air]
    H --> L[Aturan & Klausul\nEdit jika diperlukan]
    
    L --> M[Generate PDF Draft]
    M --> N[Owner Review & Setujui]
    N --> O[TTD Owner via PIN/Password]
    O --> P[Kirim Link TTD ke Tenant]
    
    P --> Q[Tenant Terima Link via WA]
    Q --> R[Tenant Buka Halaman TTD]
    R --> S[Tenant Baca Kontrak]
    S --> T{Setuju?}
    T -->|Ya| U[Tenant TTD Digital\nvia QR Code / Klik TTD]
    T -->|Tidak| V[Tenant Minta Revisi]
    V --> W[Owner Edit Kontrak]
    W --> G
    
    U --> X[Sistem Verifikasi]
    X --> Y[Kontrak AKTIF]
    Y --> Z[Generate PDF Final + Kirim ke Kedua Pihak]
    Z --> AA[Kamar Status: TERISI]
    AA --> AB[Siap Generate Tagihan Bulanan]
```

### 1.6 Alur Tagihan & Pembayaran

```mermaid
flowchart TD
    A[Setiap Tgl 25] --> B[Sistem Generate Tagihan\nBulan Berikutnya]
    
    B --> C[Ambil Data:\n- Semua kontrak AKTIF\n- Harga sewa per kontrak\n- Denda outstanding]
    
    C --> D[Buat Invoice Baru]\nStatus: UNPAID
    
    D --> E[Kirim Notifikasi ke Tenant]\nChannel: WA, Email, In-App
    
    E --> F[Tenant Menerima Notifikasi]
    F --> G{Pilih Metode Bayar}
    
    G -->|Tunai / Transfer Manual| H[Tenant Bayar ke Owner]
    H --> I[Owner Input di Sistem]
    I --> J[Upload Bukti Transfer]
    J --> K[Owner Verifikasi & Konfirmasi]
    
    G -->|QRIS / VA / e-Wallet| L[Tenant Klik \"Bayar Sekarang\"]
    L --> M[Redirect ke Payment Gateway]
    M --> N{Pembayaran Sukses?}
    N -->|Ya| O[Sistem Auto Update Status: LUNAS]
    N -->|Tidak| P[Tenant CobaLagi / Ganti Metode]
    P --> G
    
    K --> O
    O --> Q[Kirim Notifikasi Lunas]
    Q --> R[Update Dashboard Keuangan\nPemasukan Bertambah]
    
    %% Alur jika belum bayar
    E --> S[H+1: Status OVERDUE]
    S --> T[Hitung Denda\n0.5% per hari keterlambatan]
    T --> U[Update Invoice + Denda]
    U --> V[Kirim Reminder Otomatis\nHari ke-1, 3, 7, 14, 21]
    V --> W{Melebihi H+30?}
    W -->|Ya| X[Laporan ke Owner untuk Tindakan]
    W -->|Tidak| G
```

### 1.7 Alur Subscription Owner

```mermaid
flowchart TD
    A[Dashboard Owner] --> B[Menu Subscription / Akun Saya]
    
    B --> C[Tampilkan:\n- Paket saat ini\n- Status (Aktif/Trial/Expired)\n- Tanggal jatuh tempo\n- Pemakaian kamar (x/50)]
    
    C --> D{Pilih Aksi}
    
    D -->|Upgrade Paket| E[Pilih Paket Baru]
    D -->|Bayar Tagihan| F[Invoice Subscription Tersedia]
    D -->|Trial Mau Habis| G[Pilih Paket Berbayar]
    
    E --> H[Hitung Prorata\nSisa hari paket lama]
    H --> I[Pembayaran Tambahan]
    I --> J[Paket Baru Langsung Aktif]
    
    F --> K[Pilih Metode Bayar]
    G --> K
    K --> L[Bayar]
    L --> M{Berhasil?}
    M -->|Ya| N[Subscription Aktif 1 Bulan Lagi]
    M -->|Tidak| O[Gagal — Coba Lagi]
    O --> K
    
    N --> P{Melebihi Batas Paket?}
    P -->|Kamar > Limit| Q[Notifikasi: Upgrade untuk tambah kamar]
    P -->|Properti > Limit| Q
    P -->|Aman| R[Operasi Normal]
    
    Q --> S[Dashboard Tetap Aktif\nFitur tambah terblokir]
    S --> D
```

### 1.8 Alur Laporan & Analitik

```mermaid
flowchart TD
    A[Dashboard Owner] --> B[Menu Laporan]
    
    B --> C{Pilih Laporan}
    
    C --> D[Keuangan Bulanan]
    C --> E[Okupansi Properti]
    C --> F[Piutang & Tunggakan]
    C --> G[Laporan Pajak Tahunan]
    
    D --> H[Pilih Bulan & Tahun]
    E --> H
    F --> I[Filter: per Properti / per Bulan]
    G --> J[Pilih Tahun Pajak]
    
    H --> K[Generate Laporan]
    I --> K
    J --> K
    
    K --> L[Tampilkan:\n- Total Pemasukan\n- Total Piutang\n- Denda Terkumpul\n- Grafik Tren]
    
    L --> M{Pilih Aksi}
    M -->|Export PDF| N[Download Laporan PDF\nSiap Cetak & Laporkan]
    M -->|Export Excel| O[Download File Excel\nBisa diedit lagi]
    M -->|Print| P[Print Preview → Cetak]
    M -->|Lihat Detail| Q[Buka Detail per Item]
    
    Q --> R[Lihat Transaksi per Tenant]
```

---

## 2. Tenant Flow (Penyewa)

### 2.1 Alur Cari Kost & Booking

```mermaid
flowchart TD
    A[Calon Penyewa] --> B[Buka Portal KosCanggih\natau Aplikasi Mobile]
    
    B --> C[Halaman Pencarian]
    C --> D[Input:\n- Kota / Daerah\n- Budget Maksimal\n- Tipe Kost (Pria/Wanita/Campur)]
    
    D --> E[Lihat Daftar Properti Tersedia]
    E --> F[Filter & Sortir:\n- Harga Terendah\n- Fasilitas (AC, WiFi, Parkir)\n- Jarak dari Lokasi Saya]
    
    F --> G[Klik Properti untuk Detail]
    G --> H[Lihat:\n- Galeri Foto\n- Fasilitas\n- Aturan Kos\n- Daftar Kamar Tersedia + Harga]
    
    H --> I[Pilih Kamar yang Diinginkan]
    I --> J[Klik \"Booking Sekarang\"]
    
    J --> K[Isi Data Diri:\nNama, No HP, Email]
    K --> L[Tentukan:\nTanggal Masuk, Durasi Sewa]
    L --> M[Klik \"Kirim Permintaan Booking\"]
    
    M --> N[Notifikasi: \"Permintaan Anda Telah Dikirim\"]]
    N --> O[Tunggu Konfirmasi Owner\n(Maks 1×24 Jam)]
    
    O --> P{Owner Merespon?}
    P -->|Disetujui| Q[Dapat Notifikasi: Booking Disetujui]
    P -->|Ditolak| R[Dapat Notifikasi + Alasan]
    P -->|Tidak Direspon >24 Jam| S[Auto Dibatalkan]
    
    Q --> T[Diminta Bayar DP / Booking Fee\n(Rp 100.000 — Rp 500.000)]
    T --> U{Bayar DP?}
    U -->|Ya| V[Bayar via Transfer / Gateway]
    U -->|Tidak| W[Booking Batal Otomatis]
    
    V --> X[Booking Terkonfirmasi]
    X --> Y[Dapat Informasi Check-in:\nAlamat, Kontak Owner, Petunjuk]
    
    R --> Z[Cari Kost Lain]
    S --> Z
    
    Y --> AA[Siap Check-in]
```

### 2.2 Alur Check-in

```mermaid
flowchart TD
    A[Booking Terkonfirmasi] --> B[Hari Check-in Tiba]
    
    B --> C[Datang ke Alamat Kost]
    C --> D[Temui Owner / Pengelola]
    
    D --> E[Verifikasi Identitas:\nKTP Asli vs Data di Sistem]
    E --> F{Data Cocok?}
    F -->|Ya| G[Lanjut Proses]
    F -->|Tidak| H[Diskusikan dengan Owner]
    
    G --> I[Baca & Tanda Tangan Kontrak\nDigital atau Cetak]
    I --> J[Bayar:\n- Sewa Bulan Pertama\n- Deposit (1-3 bulan sewa)\n- Biaya Administrasi]
    
    J --> K[Serah Terima Kamar:\n- Kunci / Kartu Akses\n- Cek Kondisi Kamar\n- Cek Meteran Listrik & Air]
    
    K --> L[Check-in Selesai]
    L --> M[Status: PENYEWA AKTIF]
    M --> N[Mulai Nikmati Kost]
```

### 2.3 Alur Portal Tenant (Aplikasi / Web)

```mermaid
flowchart TD
    A[Tenant Terdaftar] --> B[Login ke Portal Tenant]\nEmail + Password / OTP
    
    B --> C[Dashboard Tenant]
    
    C --> D[Menu Utama:]
    
    D --> E[Tagihan Saya]
    D --> F[Kontrak Saya]
    D --> G[Data Pribadi]
    D --> H[Keluhan / Laporan]
    D --> I[Pesan ke Owner]
    
    E --> J[Lihat Daftar Tagihan\n- Bulan Ini: Rp xxx\n- Status: Lunas/Tunggak\n- Jatuh Tempo: tgl xx]
    J --> K[Klik Tagihan → Detail]
    K --> L[Detail Tagihan:\n- Period: Jan 2026\n- Sewa: Rp 500.000\n- Listrik: Rp 75.000\n- Air: Rp 25.000\n- Total: Rp 600.000]
    L --> M[Klik \"Bayar Sekarang\"]
    
    M --> N[Pilih Metode:\n✓ QRIS\n✓ Virtual Account\n✓ Transfer Manual\n✓ e-Wallet]
    N --> O[Konfirmasi Pembayaran]
    O --> P{Metode?}
    P -->|Gateway| Q[Redirect Bayar]
    P -->|Manual| R[Upload Bukti Transfer]
    Q --> S[Tunggu Konfirmasi Otomatis]
    R --> T[Tunggu Verifikasi Owner]
    S --> U[Tagihan Lunas ✅]
    T --> U
    
    F --> V[Lihat Kontrak Aktif]
    V --> W[Download PDF Kontrak]
    V --> X[Detail: Periode, Biaya, Aturan]
    
    G --> Y[Edit Profil, Ganti Password]
    
    H --> Z[Buat Tiket Keluhan:\n- AC Rusak\n- Bocor\n- Listrik Mati]
    Z --> AA[Upload Foto + Deskripsi]
    AA --> AB[Owner Akan Merespon]
```

### 2.4 Alur Perpanjangan & Checkout

```mermaid
flowchart TD
    A[Kontrak Aktif] --> B[Sistem Deteksi\nKontrak akan berakhir H-30]
    
    B --> C[Notifikasi ke Tenant & Owner:\n\"Kontrak Anda akan berakhir\"]
    
    C --> D{Tenant memilih?}
    
    D -->|Perpanjang| E[Hubungi Owner via Aplikasi]
    D -->|Pindah / Berhenti| F[Informasikan ke Owner\nMin H-14 sebelum checkout]
    
    E --> G[Negosiasi:\n- Harga baru?\n- Durasi baru?]
    G --> H[Setuju?]
    H -->|Ya| I[Buat Kontrak Baru / Perpanjangan]
    I --> J[TTD Ulang Digital]
    J --> K[Kontrak Diperpanjang ✅]
    
    H -->|Tidak| L[Tenant Akan Checkout]
    
    F --> M[Tentukan Tanggal Checkout]
    M --> N[Notifikasi ke Owner:\n\"Tenant akan checkout\"]
    
    N --> O[Hari Checkout]
    O --> P[Serah Terima Kamar:\n- Owner cek kondisi kamar\n- Cek meteran listrik & air akhir\n- Cek inventaris kamar]
    
    P --> Q[Hitung Biaya Akhir:\n- Sisa tagihan (jika ada)\n- Denda kerusakan (jika ada)\n- Kelebihan pemakaian listrik/air]
    
    Q --> R[Potong Deposit:\nTotal Deposit - Biaya Akhir]
    R --> S[Sisa Deposit Dikembalikan\nke Tenant (transfer/tunai)]
    
    S --> T[Kontrak Berakhir ✅]
    T --> U[Status Tenant: CHECKED_OUT]
    U --> V[Kamar Status: TERSEDIA\nSiap untuk penyewa baru]
    
    K --> W[Kembali ke Hidup Normal\ndi Kost]
```

---

## 3. Super Admin Flow

### 3.1 Dashboard & Monitoring Platform

```mermaid
flowchart TD
    A[Login Super Admin] --> B[Dashboard Super Admin]
    
    B --> C[Ringkasan Platform:\n- Total Owner: 500\n- Total Properti: 1.200\n- Total Kamar: 8.500\n- MRR: Rp 49,5 Juta\n- Churn Rate: 4.2%]
    
    C --> D[Monitoring Real-time:\n- Server Health (CPU, RAM, Disk)\n- API Response Time\n- Error Rate (5xx, 4xx)\n- Queue Worker Status]
    
    D --> E{Ada Anomali?}
    E -->|Ya| F[Alert: Notifikasi ke Tim]
    E -->|Tidak| G[Semua Normal]
    
    F --> H[Buka Log Error / Monitoring]
    H --> I[Analisa Root Cause]
    I --> J[Handle Issue]
    J --> K[Close Alert]
    
    G --> L[Refresh Otomatis tiap 30 detik]
    L --> C
```

### 3.2 Manajemen Owner & Subscription

```mermaid
flowchart TD
    A[Dashboard Super Admin] --> B[Menu: Owner Management]
    
    B --> C[Table: Semua Owner]\nSearch, Filter (Paket, Status), Sort
    
    C --> D[Pilih Owner]
    D --> E[Detail Owner:\n- Data Owner\n- Subscription: Paket, Status, Jatuh Tempo\n- Jumlah Properti & Kamar\n- Riwayat Pembayaran\n- Riwayat Login & Aktivitas]
    
    E --> F{Aksi Super Admin}
    
    F --> G[Aktivasi Akun\n(Owner baru perlu diaktivasi)]
    F --> H[Suspend Akun\n(Akun dibekukan sementara)]
    F --> I[Ubah Paket\n(Force upgrade/downgrade)]
    F --> J[Impersonate\n(Masuk sebagai owner tersebut)]
    F --> K[Beri Diskon / Kupon]
    F --> L[Hapus Akun]\n(Soft delete, data diarsip)
    
    G --> M[Owner Dapat Notif: Akun Aktif]
    H --> N[Owner Dapat Notif: Akun Ditangguhkan]
    I --> O[Paket Berubah + Notif]
    
    M --> P[Kembali ke Daftar Owner]
    N --> P
    O --> P
```

### 3.3 Alur Support Ticket

```mermaid
flowchart TD
    A[Dashboard Super Admin] --> B[Menu: Support Tickets]
    
    B --> C[Queue Tiket Masuk]\nUrut berdasarkan prioritas
    
    C --> D{Filter Tiket}
    
    D -->|Urgent| E[Tiket dengan prioritas HIGH/URGENT\nResponse dalam < 1 jam]
    D -->|Normal| F[Tiket MEDIUM/NORMAL\nResponse dalam < 4 jam]
    D -->|Low| G[Tiket LOW\nResponse dalam < 24 jam]
    
    E --> H[Ambil Tiket → Assign ke Saya]
    F --> H
    G --> H
    
    H --> I[Lihat Detail Tiket:\n- Owner: Bpk. Budi\n- Subjek: Pembayaran Gagal\n- Deskripsi: ...]
    
    I --> J[Cek Data Owner:\n- Subscription status\n- Riwayat pembayaran\n- Aktivitas terkini]
    
    J --> K[Diagnosa Masalah]
    K --> L[Berikan Solusi via Balasan Tiket]
    
    L --> M{Tiket Selesai?}
    M -->|Ya| N[Ubah Status → RESOLVED]
    M -->|Tidak| O[Follow Up: Tanya Info Tambahan]
    O --> I
    
    N --> P[Owner Dapat Notif: Tiket Selesai]
    P --> Q[Rating Support dari Owner]
    Q --> R[Tiket Ditutup ✅]
```

### 3.4 Alur Konfigurasi Sistem

```mermaid
flowchart TD
    A[Dashboard Super Admin] --> B[Menu: System Config]
    
    B --> C[Pengaturan Umum:\n- Nama Platform\n- Logo & Favicon\n- Mata Uang (Rp)\n- Zona Waktu (Asia/Jakarta)\n- Bahasa Default (id)]
    
    B --> D[Payment Gateway:\n- Midtrans: Server Key, Client Key\n- Xendit: API Key, Callback URL\n- Biaya Transaksi Default]
    
    B --> E[Notifikasi:\n- WA Gateway: API Key, Nomor Pengirim\n- Email: SMTP Config\n- Template Pesan (WA & Email)]
    
    B --> F[Template Dokumen:\n- Template Kontrak Sewa\n- Template Invoice\n- Template Tanda Terima]
    
    B --> G[Paket Subscription:\n- Harga per Tier\n- Batas Kamar, Properti, User\n- Masa Trial (hari)]
    
    B --> H[Security:\n- Rate Limit per User\n- Max Login Attempt\n- Session Timeout\n- IP Whitelist (untuk Enterprise)]
    
    H --> I[Simpan Konfigurasi]
    C --> I
    D --> I
    E --> I
    F --> I
    G --> I
    
    I --> J[Konfigurasi Tersimpan ✅]
    J --> K[Efektif: Langsung / 5 Menit Lagi]
```

---

## 4. Alur Lintas Modul (Cross-Cutting)

### 4.1 Alur Notifikasi Terintegrasi

```mermaid
flowchart LR
    Trigger[Event Trigger] --> Q[Queue Notifikasi]
    
    Trigger --- T1[Tagihan Baru Generate]
    Trigger --- T2[Pembayaran Masuk]
    Trigger --- T3[Kontrak Akan Expired]
    Trigger --- T4[Booking Baru Masuk]
    Trigger --- T5[Limit Kamar Mencapai 80%]
    Trigger --- T6[Subscription Akan Jatuh Tempo]
    
    Q --> P1[Proses: Check Channel Preferensi]
    P1 --> S1{Channel Tersedia?}
    
    S1 -->|In-App| N1[Push Notification ke User]
    S1 -->|WhatsApp| N2[Kirim via WA API]
    S1 -->|Email| N3[Kirim via SES/SMTP]
    
    N1 --> L[Log Notification:\nStatus, Timestamp, Response]
    N2 --> L
    N3 --> L
    
    L --> F{Sukses?}
    F -->|Ya| DONE[✅ Done]
    F -->|Tidak| RETRY[Retry 3x dengan Exponential Backoff]
    RETRY -->|Masih Gagal| FALLBACK[Fallback ke Channel Lain]
```

---

> **Dokumen ini bersifat rahasia dan milik PT. KosCanggih Teknologi Indonesia.**  
> *Tidak untuk disebarluaskan tanpa izin tertulis.*
