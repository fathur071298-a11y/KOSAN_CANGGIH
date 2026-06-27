# Use Case Diagram — SaaS Manajemen Kost

> **Dokumen**: 05-use-case-diagram.md  
> **Versi**: 1.0.0  
> **Status**: Final  

---

## 1. Identifikasi Aktor

| Kode | Aktor | Deskripsi | Tujuan Utama |
|------|-------|-----------|-------------|
| ACT-01 | **Pemilik Kost (Owner)** | Individu/perusahaan yang memiliki properti kost | Mengelola seluruh operasional kost, memaksimalkan profit |
| ACT-02 | **Pengelola (Admin)** | Karyawan yang ditunjuk owner untuk operasional harian | Membantu tugas administratif, menerima pembayaran |
| ACT-03 | **Staff Lapangan** | Karyawan lapangan dengan akses terbatas | Update status kamar, kebersihan, maintenance |
| ACT-04 | **Penyewa (Tenant)** | Penghuni kost yang telah check-in | Lihat tagihan, bayar sewa, lihat kontrak |
| ACT-05 | **Calon Penyewa** | Pencari kost yang belum check-in | Cari kost, booking kamar |
| ACT-06 | **Super Admin** | Admin platform dari pihak KosCanggih | Kelola platform, monitoring, support |
| ACT-07 | **Sistem Pembayaran** | Gateway eksternal (Midtrans/Xendit) | Proses transaksi online |
| ACT-08 | **Sistem Notifikasi** | WhatsApp/Email/Push Gateway | Kirim notifikasi ke user |

---

## 2. Hierarki Aktor & Hak Akses

```mermaid
graph TB
    subgraph "Super Admin"
        SA[Super Admin]
    end
    
    subgraph "Owner Level"
        O[Owner / Pemilik Kos]
    end
    
    subgraph "Staff Level"
        A[Admin / Pengelola]
        S[Staff Lapangan]
    end
    
    subgraph "Tenant Level"
        T[Penyewa / Tenant]
        CT[Calon Penyewa]
    end
    
    subgraph "External System"
        PG[Sistem Pembayaran]
        NG[Sistem Notifikasi]
    end
    
    SA -->|Manage All Platform| O
    O -->|Assign & Manage| A
    O -->|Assign & Manage| S
    A -->|Daily Operations| T
    S -->|Service| T
    CT -->|Booking| O
    CT -->|Booking| A
    
    PG -.->|Process Payment| T
    NG -.->|Send Notification| T
    NG -.->|Send Notification| O
```

### 2.1 Matriks Hak Akses per Fitur

| Fitur | Super Admin | Owner | Admin | Staff | Tenant | Calon Tenant |
|-------|------------|-------|-------|-------|--------|--------------|
| Manage Platform | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| CRUD Properti | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| CRUD Kamar | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| View Kamar | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ubah Status Kamar | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ |
| CRUD Tenant | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| View Data Sendiri | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ |
| CRUD Kontrak | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| TTD Kontrak | ❌ | ✅ | ❌ | ❌ | ✅ | ❌ |
| Generate Tagihan | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Catat Pembayaran | ❌ | ✅ | ✅ | ❌ | ✅ | ❌ |
| Laporan Keuangan | ✅ (Global) | ✅ | ✅ | ❌ | ❌ | ❌ |
| Booking Kamar | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ |
| Subscription Mgmt | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Support Ticket | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| Audit Log | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Konfigurasi Sistem | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

---

## 3. Daftar Use Case Lengkap

### 3.1 Use Case Autentikasi

| ID | UC-01 |
|----|-------|
| **Nama** | Registrasi Akun Baru |
| **Aktor** | Owner, Admin, Tenant, Calon Tenant |
| **Tujuan** | Membuat akun baru di platform |
| **Prekondisi** | Belum memiliki akun |
| **Postkondisi** | Akun baru terdaftar, email/telepon terverifikasi |
| **Skenario Normal** | 1. User membuka halaman registrasi<br>2. Mengisi form (nama, email, no HP, password)<br>3. Sistem mengirim OTP ke email/WA<br>4. User memasukkan OTP<br>5. Sistem verifikasi OTP<br>6. Akun aktif, redirect ke dashboard |
| **Skenario Alternatif** | 3a. OTP tidak masuk → klik "Kirim Ulang"<br>5a. OTP salah → input ulang (max 3x)<br>5b. OTP expired → request OTP baru |
| **Exceptional** | 2a. Email sudah terdaftar → "Email sudah digunakan"<br>2b. No HP sudah terdaftar → "No HP sudah digunakan" |

| ID | UC-02 |
|----|-------|
| **Nama** | Login ke Sistem |
| **Aktor** | Owner, Admin, Staff, Tenant, Super Admin |
| **Tujuan** | Masuk ke akun untuk mengakses fitur |
| **Prekondisi** | Memiliki akun terdaftar |
| **Postkondisi** | Session dibuat, user masuk ke dashboard |
| **Skenario Normal** | 1. Input email & password<br>2. Sistem validasi kredensial<br>3. Sistem generate JWT token<br>4. Redirect ke dashboard sesuai role |
| **Alternatif** | 1a. Login dengan Google OAuth<br>1b. Login dengan OTP WhatsApp<br>1c. Login dengan magic link email |
| **Exceptional** | 2a. Email tidak ditemukan<br>2b. Password salah >5x → akun terkunci 30 menit<br>2c. Akun suspended → notifikasi ke Super Admin |

### 3.2 Use Case Manajemen Properti

| ID | UC-03 |
|----|-------|
| **Nama** | Kelola Data Properti |
| **Aktor** | Owner, Admin |
| **Tujuan** | CRUD data properti kost |
| **Prekondisi** | User sudah login, subscription aktif, properti < max |
| **Postkondisi** | Data properti tersimpan/diubah/dihapus |
| **Skenario Normal** | 1. Buka menu "Properti Saya"<br>2. Lihat daftar properti<br>3. Klik "Tambah Properti"<br>4. Isi form: nama, alamat, tipe, fasilitas, aturan<br>5. Upload foto (max 15)<br>6. Klik "Simpan"<br>7. Properti tersimpan di database |
| **Exceptional** | 3a. Batas properti per paket tercapai → "Upgrade paket untuk menambah properti" |

### 3.3 Use Case Manajemen Kamar

| ID | UC-04 |
|----|-------|
| **Nama** | Kelola Data Kamar |
| **Aktor** | Owner, Admin |
| **Tujuan** | Mengelola kamar dalam suatu properti |
| **Prekondisi** | Properti sudah ada, kamar < max limit |
| **Postkondisi** | Data kamar tersimpan/diubah/dihapus |
| **Skenario Normal** | 1. Pilih properti<br>2. Buka tab "Kamar"<br>3. Klik "Tambah Kamar" atau "Import Excel"<br>4. Input nomor kamar, lantai, tipe, harga<br>5. Set status awal: TERSEDIA<br>6. Upload foto per kamar (opsional)<br>7. Simpan |
| **Skenario Alternatif** | 3a. Import massal via Excel → download template → isi → upload → validasi |
| **Exceptional** | 4a. Nomor kamar sudah ada dalam properti yang sama → "Nomor kamar sudah digunakan" |

| ID | UC-05 |
|----|-------|
| **Nama** | Ubah Status Kamar |
| **Aktor** | Owner, Admin, Staff |
| **Tujuan** | Mengupdate status ketersediaan kamar |
| **Prekondisi** | Kamar sudah terdaftar |
| **Postkondisi** | Status kamar berubah, notifikasi jika ada waiting list |
| **Skenario Normal** | 1. Pilih kamar dari grid/daftar<br>2. Klik dropdown status<br>3. Pilih: TERSEDIA / TERISI / MAINTENANCE<br>4. Konfirmasi<br>5. Status berubah |
| **Skenario Alternatif** | 3a. Ubah ke TERISI → sistem minta pilih tenant<br>3b. Ubah ke TERSEDIA → sistem minta konfirmasi checkout |

### 3.4 Use Case Manajemen Penyewa

| ID | UC-06 |
|----|-------|
| **Nama** | Registrasi Penyewa Baru |
| **Aktor** | Owner, Admin |
| **Tujuan** | Mendaftarkan penyewa baru ke sistem |
| **Prekondisi** | Kamar tersedia, kontrak akan dibuat |
| **Postkondisi** | Data penyewa tersimpan, kamar terisi |
| **Skenario Normal** | 1. Buka menu "Penyewa"<br>2. Klik "Tambah Penyewa"<br>3. Pilih sumber: Booking Masuk atau Input Manual<br>4. Isi data pribadi, kontak, upload KTP<br>5. Pilih kamar & properti<br>6. Tentukan tanggal masuk<br>7. Klik "Simpan & Lanjut Kontrak" |
| **Skenario Alternatif** | 3a. Dari Booking → data sudah terisi sebagian, tinggal lengkapi |

| ID | UC-07 |
|----|-------|
| **Nama** | Blacklist Penyewa |
| **Aktor** | Owner |
| **Tujuan** | Menandai penyewa bermasalah |
| **Prekondisi** | Penyewa sudah checkout |
| **Postkondisi** | Penyewa masuk daftar hitam |
| **Skenario Normal** | 1. Buka data penyewa<br>2. Klik "Blacklist"<br>3. Pilih alasan (rusak properti, menunggak, melanggar aturan)<br>4. Tambahkan catatan<br>5. Konfirmasi → penyewa di-blacklist |

### 3.5 Use Case Kontrak Sewa

| ID | UC-08 |
|----|-------|
| **Nama** | Buat Kontrak Sewa Baru |
| **Aktor** | Owner, Admin |
| **Tujuan** | Membuat perjanjian sewa digital |
| **Prekondisi** | Penyewa sudah diinput, kamar ditentukan |
| **Postkondisi** | Kontrak aktif, PDF tergenerate |
| **Skenario Normal** | 1. Buka "Kontrak Baru"<br>2. Pilih template kontrak<br>3. Isi detail: periode, biaya, klausul<br>4. Preview & setujui<br>5. Owner TTD digital<br>6. Kirim link TTD ke tenant via WA<br>7. Tenant TTD digital<br>8. Kontrak aktif, PDF dikirim |
| **Alternatif** | 6a. Tenant tidak punya HP → TTD manual, upload scan ke sistem |

| ID | UC-09 |
|----|-------|
| **Nama** | Perpanjang Kontrak |
| **Aktor** | Owner, Admin, Tenant |
| **Tujuan** | Memperpanjang kontrak yang akan habis |
| **Prekondisi** | Kontrak aktif akan berakhir dalam 30 hari |
| **Postkondisi** | Kontrak baru aktif (atau tenant checkout) |
| **Skenario Normal** | 1. H-30 sistem kirim notifikasi ke kedua pihak<br>2. Owner & tenant sepakat perpanjang<br>3. Buat kontrak baru dengan data existing<br>4. Sesuaikan harga (jika ada kenaikan)<br>5. TTD ulang seperti kontrak baru |

### 3.6 Use Case Pembayaran & Tagihan

| ID | UC-10 |
|----|-------|
| **Nama** | Generate Tagihan Bulanan |
| **Aktor** | Sistem (Otomatis) |
| **Tujuan** | Membuat tagihan bulanan untuk semua tenant aktif |
| **Prekondisi** | Ada tenant dengan kontrak AKTIF |
| **Postkondisi** | Invoice tergenerate, notifikasi terkirim |
| **Skenario Normal** | 1. Cron job tiap tanggal 25 pukul 00:00<br>2. Query semua kontrak AKTIF<br>3. Hitung biaya per tenant (sewa + listrik + air + service)<br>4. Generate invoice dengan nomor unik<br>5. Set status UNPAID, due date tgl 10<br>6. Kirim notifikasi ke tenant |
| **Exceptional** | 3a. Ada denda dari bulan sebelumnya → include dalam invoice |

| ID | UC-11 |
|----|-------|
| **Nama** | Catat Pembayaran Masuk |
| **Aktor** | Owner, Admin, Tenant |
| **Tujuan** | Mencatat pembayaran sewa dari tenant |
| **Prekondisi** | Tagihan sudah tergenerate |
| **Postkondisi** | Status tagihan update, laporan keuangan bertambah |
| **Skenario Normal** | 1. Buka daftar tagihan<br>2. Cari tagihan tenant<br>3. Input nominal bayar (bisa partial)<br>4. Pilih metode bayar (tunai/transfer/gateway)<br>5. Upload bukti bayar (jika manual)<br>6. Konfirmasi → status jadi LUNAS/PARTIAL<br>7. Kirim tanda terima ke tenant |
| **Alternatif** | 4a. Bayar via gateway → sistem auto confirm, tidak perlu upload |

| ID | UC-12 |
|----|-------|
| **Nama** | Lihat Laporan Keuangan |
| **Aktor** | Owner, Admin |
| **Tujuan** | Melihat dan menganalisis performa keuangan |
| **Prekondisi** | Ada data pembayaran dan tagihan |
| **Postkondisi** | Laporan ditampilkan sesuai filter |
| **Skenario Normal** | 1. Buka menu "Laporan"<br>2. Pilih jenis laporan (bulanan/tahunan/piutang)<br>3. Filter properti & periode<br>4. Sistem generate data<br>5. Tampilkan grafik & tabel<br>6. Export ke PDF/Excel jika perlu |

### 3.7 Use Case Booking

| ID | UC-13 |
|----|-------|
| **Nama** | Booking Kamar Online |
| **Aktor** | Calon Tenant |
| **Tujuan** | Memesan kamar kost secara online |
| **Prekondisi** | Kamar tersedia |
| **Postkondisi** | Booking tercatat, owner mendapat notifikasi |
| **Skenario Normal** | 1. Buka portal publik KosCanggih<br>2. Cari kost berdasarkan kota & filter<br>3. Lihat detail properti & kamar<br>4. Pilih kamar → klik "Booking Sekarang"<br>5. Isi data diri & tanggal masuk<br>6. Kirim permintaan booking<br>7. Tunggu konfirmasi owner (max 24 jam) |

| ID | UC-14 |
|----|-------|
| **Nama** | Konfirmasi Booking |
| **Aktor** | Owner, Admin |
| **Tujuan** | Menyetujui atau menolak permintaan booking |
| **Prekondisi** | Booking masuk dengan status PENDING |
| **Postkondisi** | Booking status berubah, calon tenant dapat notif |
| **Skenario Normal** | 1. Dapat notifikasi booking baru<br>2. Lihat detail calon tenant<br>3. Jika setuju → minta DP<br>4. Jika tidak → beri alasan penolakan |
| **Exceptional** | 3a. Tidak respon >24 jam → sistem auto tolak |

### 3.8 Use Case Subscription

| ID | UC-15 |
|----|-------|
| **Nama** | Manajemen Subscription Owner |
| **Aktor** | Owner |
| **Tujuan** | Mengelola langganan platform |
| **Prekondisi** | Sudah registrasi |
| **Postkondisi** | Paket subscription berubah/terbayar |
| **Skenario Normal** | 1. Buka menu "Subscription"<br>2. Lihat paket saat ini & sisa masa aktif<br>3. Upgrade/downgrade atau bayar tagihan<br>4. Ikuti alur pembayaran |

### 3.9 Use Case Super Admin

| ID | UC-16 |
|----|-------|
| **Nama** | Manajemen Owner (Super Admin) |
| **Aktor** | Super Admin |
| **Tujuan** | Mengelola akun owner di platform |
| **Prekondisi** | Login sebagai Super Admin |
| **Postkondisi** | Status akun owner berubah |
| **Skenario Normal** | 1. Buka menu "Owner Management"<br>2. Cari owner via search/filter<br>3. Lihat detail (data, sub, aktivitas)<br>4. Aksi: aktivasi/suspend/ubah paket/hapus<br>5. Konfirmasi aksi |

| ID | UC-17 |
|----|-------|
| **Nama** | Kelola Support Ticket |
| **Aktor** | Super Admin, Owner, Admin, Tenant |
| **Tujuan** | Melaporkan masalah atau membantu user |
| **Prekondisi** | User memiliki masalah |
| **Postkondisi** | Tiket terselesaikan |
| **Skenario Normal** | 1. User buka "Bantuan" → buat tiket baru<br>2. Isi subjek, deskripsi, prioritas<br>3. Tiket masuk ke queue Super Admin<br>4. Super Admin merespon sesuai prioritas<br>5. Tiket selesai → user rating |

---

## 4. Use Case Diagram Overview

```mermaid
graph TB
    subgraph "Sistem Manajemen Kost"
        UC1[Registrasi Akun]
        UC2[Login]
        UC3[Kelola Properti]
        UC4[Kelola Kamar]
        UC5[Ubah Status Kamar]
        UC6[Registrasi Penyewa]
        UC7[Blacklist]
        UC8[Buat Kontrak]
        UC9[Perpanjang Kontrak]
        UC10[Generate Tagihan]
        UC11[Catat Pembayaran]
        UC12[Laporan Keuangan]
        UC13[Booking Kamar]
        UC14[Konfirmasi Booking]
        UC15[Subscription]
        UC16[Manajemen Owner]
        UC17[Support Ticket]
        UC18[TTD Digital]
        UC19[Monitoring Platform]
        UC20[Konfigurasi Sistem]
    end
    
    Owner --> UC1
    Owner --> UC2
    Owner --> UC3
    Owner --> UC4
    Owner --> UC5
    Owner --> UC6
    Owner --> UC7
    Owner --> UC8
    Owner --> UC9
    Owner --> UC11
    Owner --> UC12
    Owner --> UC14
    Owner --> UC15
    
    Admin --> UC2
    Admin --> UC3
    Admin --> UC4
    Admin --> UC5
    Admin --> UC6
    Admin --> UC8
    Admin --> UC9
    Admin --> UC11
    Admin --> UC14
    
    Staff --> UC2
    Staff --> UC5
    
    Tenant --> UC2
    Tenant --> UC9
    Tenant --> UC11
    Tenant --> UC18
    Tenant --> UC17
    
    CalonTenant[Calon Tenant] --> UC13
    
    SuperAdmin[Super Admin] --> UC2
    SuperAdmin --> UC16
    SuperAdmin --> UC17
    SuperAdmin --> UC19
    SuperAdmin --> UC20
    SuperAdmin --> UC12
    
    Sistem[Sistem Otomatis] --> UC10
```

---

> **Dokumen ini bersifat rahasia dan milik PT. KosCanggih Teknologi Indonesia.**  
> *Tidak untuk disebarluaskan tanpa izin tertulis.*
