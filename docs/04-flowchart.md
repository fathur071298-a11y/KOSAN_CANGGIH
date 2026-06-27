# Flowchart Proses Bisnis — SaaS Manajemen Kost

> **Dokumen**: 04-flowchart.md  
> **Versi**: 1.0.0  
> **Status**: Final  

---

## 1. Proses Booking

### 1.1 Diagram Alir Booking

```mermaid
flowchart TD
    START([Mulai - Calon Penyewa]) --> PORTAL[Buka Portal KosCanggih]
    PORTAL --> SEARCH[Cari Kost:\nKota, Budget, Fasilitas]
    SEARCH --> LIST[Lihat Daftar Properti]
    LIST --> DETAIL[Lihat Detail Properti & Kamar]
    DETAIL --> AVAIL{Cek Ketersediaan}
    AVAIL -->|Tersedia| BOOK[Klik Booking]
    AVAIL -->|Tidak Tersedia| SEARCH
    
    BOOK --> FORM[Form Data:\nNama, No.HP, Email, Tgl Masuk]
    FORM --> SUBMIT[Kirim Permintaan Booking]
    SUBMIT --> SAVE[Sistem Simpan:\nStatus = MENUNGGU_KONFIRMASI]
    SAVE --> NOTIF_OWNER[Notifikasi ke Owner:\nWA + Email + In-App]
    
    NOTIF_OWNER --> REVIEW{Owner Review\n(24 Jam)}
    
    REVIEW -->|Setujui| APPROVED[Status: DISETUJUI]
    REVIEW -->|Tolak| REJECTED[Status: DITOLAK]
    REVIEW -->|No Response >24 Jam| AUTO_CANCEL[Status: BATAL (Auto)]
    
    APPROVED --> DP_REQ[Owner Minta DP\nBooking Fee Rp xxx]
    DP_REQ --> DP{Calon Bayar DP?}
    
    REJECTED --> NOTIF_REJECT[Notif: "Maaf, kamar tidak tersedia"]
    AUTO_CANCEL --> NOTIF_AUTO[Notif: "Booking expired"]
    
    NOTIF_REJECT --> END_SEARCH[Cari Kost Lain]
    NOTIF_AUTO --> END_SEARCH
    END_SEARCH --> SEARCH
    
    DP -->|Ya| DP_PAID[Status: DP LUNAS]
    DP -->|Tidak >24 Jam| DP_EXPIRED[Status: BATAL]
    DP_EXPIRED --> NOTIF_CANCEL[Notif: "Booking dibatalkan"]
    NOTIF_CANCEL --> END_SEARCH
    
    DP_PAID --> CONFIRMED[Status: TERKONFIRMASI]
    CONFIRMED --> WAIT_CHECKIN[Menunggu Check-in]
    
    WAIT_CHECKIN --> CHECKIN{Hari Check-in Tiba?}
    CHECKIN -->|Ya| CI[Proses Check-in:\nVerifikasi KTP, TTD Kontrak, Bayar]
    CHECKIN -->|Tidak| WAIT_CHECKIN
    
    CI --> ACTIVE[Status: PENYEWA AKTIF ✅]
    
    WAIT_CHECKIN --> CANCEL{Dibatalkan Sebelum Check-in?}
    CANCEL -->|Ya| REFUND[Hitung Refund DP]
    REFUND --> REFUND_DONE[DP Dikembalikan (dipotong admin)]
    REFUND_DONE --> END([Selesai])
    
    ACTIVE --> END
```

### 1.2 State Machine Booking

```
MENUNGGU_KONFIRMASI ──┬── DISETUJUI ──┬── TERKONFIRMASI ──┬── CHECK_IN ──→ AKTIF
                       │               │                    │
                       │               │                    └── BATAL ──→ REFUND
                       │               │
                       │               └── DP_EXPIRED ──→ BATAL
                       │
                       ├── DITOLAK ──→ SELESAI
                       │
                       └── BATAL (Auto 24 jam) ──→ SELESAI
```

### 1.3 Timing & SLA Booking

| Langkah | Durasi Maksimal | Catatan |
|---------|-----------------|---------|
| Owner review permintaan | 24 jam | Auto-batal jika tidak direspon |
| Calon bayar DP | 24 jam setelah disetujui | Auto-batal jika tidak bayar |
| Check-in setelah konfirmasi | 7 hari | Booking hangus jika tidak check-in |
| Refund DP | 3×24 jam setelah batal | Dipotong admin 10% |

---

## 2. Proses Pembayaran & Tagihan

### 2.1 Diagram Alir Pembayaran

```mermaid
flowchart TD
    START([Mulai - Siklus Tagihan]) --> AUTO["Sistem Otomatis\nTiap Tanggal 25"]
    
    AUTO --> RETRIEVE[Ambil Semua Kontrak AKTIF]
    RETRIEVE --> CALC[Hitung per Tenant:\n- Sewa (fix)\n- Listrik (variabel / fixed)\n- Air (variabel / fixed)\n- Service fee\n- Denda outstanding]
    
    CALC --> GEN[Generate Invoice Baru:\nNomor Unik, Jatuh Tempo tgl 10]
    GEN --> STATUS[Status: UNPAID]
    STATUS --> SEND[Kirim Notifikasi ke Tenant:\nWA + Email + In-App]
    
    SEND --> PAY{Metode Pembayaran}
    
    %% Manual Payment
    PAY -->|Manual\n(Tunai / Transfer)| MANUAL_BAYAR[Tenant Bayar ke Owner]
    MANUAL_BAYAR --> OWNER_INPUT[Owner Input di Sistem:\nNominal, Metode, Tanggal]
    OWNER_INPUT --> UPLOAD[Upload Bukti Bayar\nFoto Transfer / Kuitansi]
    UPLOAD --> VERIFY{Owner Verifikasi}
    
    %% Auto Payment Gateway
    PAY -->|Gateway\n(QRIS / VA / e-Wallet)| GATEWAY[Tenant Klik \"Bayar Sekarang\"]
    GATEWAY --> REDIRECT[Redirect ke Halaman Payment Gateway]
    REDIRECT --> PROCESS[Proses Pembayaran]
    PROCESS --> SUCCESS{Sukses?}
    SUCCESS -->|Ya| AUTO_CONFIRM[Sistem Auto Konfirmasi]
    SUCCESS -->|Tidak| FAIL[Notif: Pembayaran Gagal]
    FAIL --> PAY
    
    VERIFY -->|Valid| CONFIRM[Status: LUNAS]
    VERIFY -->|Tidak Valid| REJECT[Status: DITOLAK]
    REJECT --> OWNER_INPUT
    
    CONFIRM --> UPDATE_DASH[Update Dashboard Keuangan:\nPemasukan +xxx]
    AUTO_CONFIRM --> UPDATE_DASH
    
    UPDATE_DASH --> NOTIF_TENANT[Kirim Notifikasi ke Tenant:\n"Pembayaran Anda Telah Diterima ✅"]
    NOTIF_TENANT --> SEND_RECEIPT[Generate & Kirim Tanda Terima Pembayaran]
    SEND_RECEIPT --> DONE([Selesai - Lunas ✅])
    
    %% Overdue Flow
    SEND --> OVERDUE_CHECK{Belum Dibayar > Jatuh Tempo?}
    OVERDUE_CHECK -->|Ya| OVERDUE_STATUS[Status: OVERDUE]
    OVERDUE_STATUS --> PENALTY[Hitung Denda:\n0.5% per hari x Total Tagihan]
    PENALTY --> UPDATE_INV[Update Invoice:\nTotal Baru = Tagihan + Denda]
    UPDATE_INV --> REMINDER[Kirim Reminder:\nHari 1, 3, 7, 14, 21]
    
    REMINDER --> IS_PAID{Dibayar?}
    IS_PAID -->|Ya| CONFIRM
    IS_PAID -->|Tidak >30 Hari| ESCALATION[Eskalasi ke Owner:\nDisarankan tindakan lanjutan]
    ESCALATION --> MANUAL_HANDLE[Owner Handle Manual]
    MANUAL_HANDLE --> DONE_OVERDUE([Selesai])
```

### 2.2 Struktur Invoice

```
┌─────────────────────────────────────────────┐
│            INVOICE KOS CANGGIH               │
│                                              │
│  No. Invoice  : INV-2026-01-00123            │
│  Tanggal      : 25 Januari 2026              │
│  Jatuh Tempo  : 10 Februari 2026             │
│                                              │
│  Kepada:                                      │
│  Budi Santoso                                 │
│  Kamar 201 - Kost Mawar Indah                │
│                                              │
│  ┌──────────────────────────────────────┐    │
│  │ Item                  Jumlah   Total │    │
│  ├──────────────────────────────────────┤    │
│  │ Sewa Kamar Feb 2026  1 x Rp500.000  │    │
│  │ Listrik (meterai)    1 x Rp100.000  │    │
│  │ Air (meterai)        1 x Rp 50.000  │    │
│  │ Service Fee          1 x Rp 25.000  │    │
│  ├──────────────────────────────────────┤    │
│  │ SUBTOTAL                  Rp675.000  │    │
│  │ Denda                     Rp   -     │    │
│  │ T O T A L                Rp675.000  │    │
│  └──────────────────────────────────────┘    │
│                                              │
│  Status: BELUM DIBAYAR                       │
│                                              │
│  Metode Pembayaran:                          │
│  • QRIS (Scan QR)                            │
│  • Virtual Account (BCA 1234567890)          │
│  • Transfer Manual ke Rek BCA 1234567 a/n    │
│                                              │
│  KosCanggih - Solusi Manajemen Kost Modern   │
└─────────────────────────────────────────────┘
```

### 2.3 Denda Keterlambatan

| Hari Terlambat | Denda per Hari | Akumulasi (dari total) | Tindakan Sistem |
|---------------|----------------|----------------------|-----------------|
| H+1 — H+7 | 0,5% | 0,5% — 3,5% | Reminder harian |
| H+8 — H+14 | 0,5% | 4% — 7% | Reminder + notifikasi owner |
| H+15 — H+30 | 1% | 8% — 14,5% | Reminder + teguran |
| H+30+ | - | - | Disarankan tindakan hukum |

---

## 3. Proses Kontrak

### 3.1 Diagram Alir Kontrak

```mermaid
flowchart TD
    START([Mulai]) --> TYPE{Pilih Tipe Kontrak}
    
    TYPE -->|Kontrak Baru| NEW[Tambah Penyewa Baru + Kontrak]
    TYPE -->|Perpanjangan| RENEW[Kontrak Lama Akan Habis\nH-30 Notifikasi]
    
    NEW --> CREATE[Form Kontrak Baru]
    RENEW --> NEGO{Negosiasi Harga?}
    NEGO -->|Ya| ADJUST[Sesuaikan Harga & Klausul]
    NEGO -->|Tidak| USE_OLD[Gunakan Data Lama]
    ADJUST --> CREATE
    USE_OLD --> CREATE
    
    CREATE --> TEMPLATE[Pilih Template / Buat Baru]
    TEMPLATE --> SET_DETAIL[Isi Detail Kontrak:]
    
    SET_DETAIL --> PARTY1[Pihak 1: Owner / Pengelola]
    SET_DETAIL --> PARTY2[Pihak 2: Penyewa]
    SET_DETAIL --> OBJECT[Objek: Properti, Kamar, Lantai]
    SET_DETAIL --> PERIOD[Periode: Tgl Mulai - Tgl Selesai]
    SET_DETAIL --> COST[Biaya: Sewa, Deposit, Fee, Listrik, Air]
    SET_DETAIL --> TERMS[Klausul: Aturan, Denda, Sanksi]
    
    TERMS --> DRAFT[Generate Draft PDF]
    DRAFT --> REVIEW_OWNER[Owner Review]
    REVIEW_OWNER --> OK{OK?}
    OK -->|Ya| SIGN_OWNER[Owner TTD Digital\nvia PIN / Password]
    OK -->|Tidak| REVISE[Edit Kontrak]
    REVISE --> DRAFT
    
    SIGN_OWNER --> SIGN_LINK[Generate Link TTD\nKirim ke Tenant via WA]
    SIGN_LINK --> TENANT_OPEN[Tenant Buka Link]
    TENANT_OPEN --> TENANT_READ[Baca Kontrak di HP/Web]
    TENANT_READ --> TENANT_AGREE{Setuju?}
    
    TENANT_AGREE -->|Setuju| TENANT_SIGN[Tenant TTD Digital\nvia QR Code / Klik TTD]
    TENANT_AGREE -->|Tidak| TENANT_REVISE[Minta Revisi ke Owner]
    TENANT_REVISE --> REVISE
    
    TENANT_SIGN --> VERIFY[Sistem Verifikasi TTD\nTimestamp, IP, Device]
    VERIFY --> ACTIVE[Status: KONTRAK_AKTIF]
    
    ACTIVE --> FINAL_PDF[Generate PDF Final]
    FINAL_PDF --> SEND_BOTH[Kirim PDF ke:\nOwner (WA/Email)\nTenant (WA/Email)]
    SEND_BOTH --> UPDATE_ROOM[Update Kamar:\nStatus = TERISI]
    UPDATE_ROOM --> READY_TAGIHAN[Siap Generate Tagihan\nBulan Depan]
    READY_TAGIHAN --> DONE([Selesai ✅])
```

### 3.2 State Machine Kontrak

```
DRAFT ──→ MENUNGGU_TTD_OWNER ──→ MENUNGGU_TTD_TENANT ──→ AKTIF ──┬── EXPIRED (Otomatis)
                                                                    │
                                                                    ├── DIPERBARUI (Perpanjang)
                                                                    │
                                                                    └── DIHENTIKAN (Early Termination)
```

### 3.3 Template Klausul Kontrak

| Klausul | Default | Dapat Diedit |
|---------|---------|-------------|
| Identitas para pihak | Isi dari data master | Ya |
| Objek sewa | Nama kamar, properti | Ya |
| Jangka waktu | 12 bulan | Ya |
| Biaya sewa | Per bulan × durasi | Ya |
| Deposit | 3 bulan sewa | Ya |
| Biaya listrik | Sesuai meteran | Ya |
| Biaya air | Sesuai meteran | Ya |
| Hak & kewajiban penyewa | Template standar | Ya |
| Hak & kewajiban pemilik | Template standar | Ya |
| Sanksi keterlambatan | 0,5%/hari | Ya |
| Pengakhiran sepihak | Pemberitahuan H-30 | Ya |
| Force majeure | Standar hukum | Ya |

---

## 4. Proses Subscription

### 4.1 Diagram Alir Subscription

```mermaid
flowchart TD
    START([Mulai - Owner Baru]) --> REGIS[Registrasi Akun]
    REGIS --> VERIF[Verifikasi Email/Telepon]
    
    VERIF --> PLAN{Pilih Paket}
    
    PLAN -->|Starter| S1[Rp 49.000/bulan\n50 Kamar, 3 Properti\n1 User]
    PLAN -->|Professional| P1[Rp 149.000/bulan\n500 Kamar, 15 Properti\n5 User]
    PLAN -->|Enterprise| E1[Rp 499.000/bulan\nUnlimited, Unlimited\nUnlimited User]
    
    S1 --> DURATION{Pilih Durasi}
    P1 --> DURATION
    E1 --> DURATION
    
    DURATION -->|Bulanan| MONTHLY[Harga Normal]
    DURATION -->|Tahunan| YEARLY[Diskon 20-30%\nHemat 2-3 bulan!]
    
    MONTHLY --> PROMO{Punya Kode Promo?}
    YEARLY --> PROMO
    
    PROMO -->|Ya| APPLY[Input Kode Promo]
    PROMO -->|Tidak| REVIEW[Review Total Harga]
    
    APPLY --> VALIDATE{Sistem Validasi Kode}
    VALIDATE -->|Valid| REVIEW
    VALIDATE -->|Tidak Valid| PROMO
    
    REVIEW --> PAY_METHOD{Pilih Metode Bayar}
    
    PAY_METHOD -->|Transfer Bank| BANK[Bank Transfer:\nBCA, Mandiri, BRI, BNI]
    PAY_METHOD -->|Kartu Kredit| CC[Visa / Mastercard\nAuto-renewal]
    PAY_METHOD -->|e-Wallet| EW[GoPay / OVO / Dana / LinkAja]
    PAY_METHOD -->|Trial 14 Hari| TRIAL[Aktivasi Trial\nTanpa Bayar]
    
    BANK --> PAY[Proses Pembayaran]
    CC --> PAY
    EW --> PAY
    TRIAL --> ACTIVATE
    
    PAY --> SUCCESS{Sukses?}
    SUCCESS -->|Ya| ACTIVATE[Subscription AKTIF ✅]
    SUCCESS -->|Tidak| FAIL[Pembayaran Gagal]\nNotifikasi + Saran
    FAIL --> PAY_METHOD
    
    ACTIVATE --> SET_LIMIT[Sistem Set:\nMax Property, Max Rooms, Max Users]
    SET_LIMIT --> FEATURES[Buka Fitur sesuai Tier]
    FEATURES --> DASHBOARD[Masuk Dashboard\nAkses Penuh]
    DASHBOARD --> TRIAL_COUNT{Mode Trial?}
    
    TRIAL_COUNT -->|Ya| COUNTDOWN[Trial Countdown:\n14 Hari]
    TRIAL_COUNT -->|Tidak| BILLING_CYCLE[Siklus Tagihan Subscription]
    
    COUNTDOWN --> TRIAL_EXPIRED{Habis?}
    TRIAL_EXPIRED -->|Belum| USE[Tetap Pakai]
    TRIAL_EXPIRED -->|Ya| CONVERT[Pilih Paket Berbayar]
    CONVERT --> PLAN
    
    BILLING_CYCLE --> NOTIF_INV[H-7: Notif Invoice Subscription]
    NOTIF_INV --> WAIT_PAY{Tunggu Pembayaran}
    
    WAIT_PAY -->|Bayar H-7 s/d H-0| RENEW[Perpanjangan Aktif ✅]
    WAIT_PAY -->|Tidak Bayar H+0| OVERDUE[Status: TERLAMBAT]
    WAIT_PAY -->|Tidak Bayar H+7| FREEZE[Fitur Terkunci 🚫\nData Aman - hanya baca]
    WAIT_PAY -->|Tidak Bayar H+30| SUSPEND[Akun Suspend ⛔\nData Disimpan 60 hari]
    
    OVERDUE --> REMINDER_SUB[Kirim Reminder:\nWA + Email + Notif]
    REMINDER_SUB --> WAIT_PAY
    
    FREEZE --> LIMITED[Only Dashboard + Download Data]
    LIMITED --> WAIT_PAY
    
    SUSPEND --> GRACE[Periode Tenggang 60 Hari]
    GRACE -->|Bayar dalam 60 hari| RESTORE[Aktivasi Kembali ✅\nData Utuh]
    GRACE -->|60 Hari + Tidak Bayar| DELETE[Data Dihapus Permanen 🗑️]
    RESTORE --> ACTIVATE
    
    RENEW --> ACTIVATE
    DELETE --> END([Selesai])
    
    %% Upgrade / Downgrade
    ACTIVATE --> CHANGE{Upgrade/Downgrade?}
    CHANGE -->|Upgrade| UPGRADE[Pilih Paket Lebih Tinggi]
    CHANGE -->|Downgrade| DOWNGRADE[Pilih Paket Lebih Rendah]
    CHANGE -->|Tidak| STAY[Lanjut Normal]
    
    UPGRADE --> PRORATE[Hitung Prorata:\n- Sisa hari paket lama\n- Harga baru × sisa hari\n- Bayar selisihnya]
    PRORATE --> PAY_DIFF[Bayar Selisih]
    PAY_DIFF --> UP_ACTIVE[Paket Baru Aktif ✅]
    
    DOWNGRADE --> NEXT_MONTH[Efektif Bulan Depan\nFitur turun di periode baru]
    NEXT_MONTH --> DOWN_ACTIVE[Konfirmasi Turun Paket]
    DOWN_ACTIVE --> STAY
    
    STAY --> BILLING_CYCLE
    UP_ACTIVE --> BILLING_CYCLE
    DOWN_ACTIVE --> BILLING_CYCLE
```

### 4.2 Billing Cycle Subscription

```mermaid
gantt
    title Subscription Billing Cycle
    dateFormat  YYYY-MM-DD
    axisFormat  %d
    
    section Siklus Tagihan
    Generate Invoice        :milestone, inv1, 2026-01-18, 0d
    Reminder H-7            :rem1, 2026-01-18, 7d
    Reminder H-3            :rem2, 2026-01-22, 3d
    Jatuh Tempo             :milestone, due1, 2026-01-25, 0d
    Masa Tenggang 7 Hari    :grace1, 2026-01-25, 7d
    Freeze Fitur            :milestone, freeze1, 2026-02-01, 0d
    Masa Tenggang 30 Hari   :grace2, 2026-02-01, 30d
    Suspend Akun            :milestone, suspend1, 2026-03-03, 0d
    Masa Hapus Data 60 Hari :grace3, 2026-03-03, 60d
    Hapus Data Permanen     :milestone, del1, 2026-05-02, 0d
```

### 4.3 Pembatasan Berdasarkan Tier

| Sumber Daya | Starter | Professional | Enterprise | Saat Melebihi Batas |
|-------------|---------|-------------|------------|-------------------|
| Max Kamar | 50 | 500 | Unlimited | Tidak bisa tambah kamar baru |
| Max Properti | 3 | 15 | Unlimited | Tidak bisa tambah properti baru |
| Max User | 1 (owner) | 5 | Unlimited | Tidak bisa invite user baru |
| Storage File | 1 GB | 10 GB | 100 GB | Tidak bisa upload file baru |
| Max SMS/Bulan | — | 100 | 500 | Kena biaya per SMS tambahan |
| API Calls/Hari | — | — | 10.000 | Rate limited |

---

> **Dokumen ini bersifat rahasia dan milik PT. KosCanggih Teknologi Indonesia.**  
> *Tidak untuk disebarluaskan tanpa izin tertulis.*
