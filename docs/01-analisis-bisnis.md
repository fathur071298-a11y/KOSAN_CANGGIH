# Analisis Bisnis — SaaS Manajemen Kost

> **Dokumen**: 01-analisis-bisnis.md  
> **Versi**: 1.0.0  
> **Status**: Final  
> **Tanggal**: 2026-06-18  

---

## 1. Ringkasan Eksekutif

**KosCanggih** adalah platform *Software as a Service* (SaaS) yang menyediakan sistem manajemen properti kost terintegrasi. Platform ini dirancang khusus untuk membantu pemilik dan pengelola kost di Indonesia dalam mengelola operasional harian — mulai dari manajemen kamar, pencatatan penyewa, pembayaran, hingga pelaporan keuangan — melalui satu dasbor terpusat.

---

## 2. Target Market

### 2.1 Segmentasi Primer

| Segmen | Deskripsi | Estimasi Jumlah di Indonesia |
|--------|-----------|------------------------------|
| **Pemilik Kost Skala Mikro** | Memiliki 1–3 properti dengan total <50 kamar | ±2,5 juta unit usaha |
| **Pemilik Kost Skala Kecil** | Memiliki 3–10 properti (50–500 kamar) | ±350.000 unit usaha |
| **Pengelola Kost / Korporasi** | Mengelola >500 kamar, seringkali milik investor | ±15.000 unit usaha |
| **Developer Properti** | Mengelola kost eksklusif / apartemen sewa | ±5.000 unit usaha |

### 2.2 Customer Persona

**Pemilik Kost Tradisional (Bapak/Ibu Rumah Tangga)**
- Usia 40–65 tahun
- Melek teknologi terbatas
- Mengandalkan buku catatan fisik
- Kesulitan rekonsiliasi pembayaran
- Tidak memiliki sistem pelaporan

**Pengelola Kost Profesional (Agen Properti)**
- Usia 25–40 tahun
- Melek teknologi
- Membutuhkan efisiensi operasional
- Mengelola banyak unit
- Butuh laporan real-time untuk investor

**Investor / Korporasi**
- Memiliki portofolio properti kost
- Fokus pada OKR dan ROI
- Membutuhkan data analitik
- Standarisasi operasional antar cabang

---

## 3. Masalah yang Dipecahkan

| # | Masalah | Dampak | Solusi KosCanggih |
|---|---------|--------|-------------------|
| 1 | Pembukuan manual & rawan hilang | Data penyewa tidak akurat | Database terpusat dengan backup otomatis |
| 2 | Kesulitan tracking pembayaran | Banyak tunggakan tidak terdeteksi | Sistem tagihan & notifikasi otomatis |
| 3 | Proses sewa tidak terstandarisasi | Konflik dengan penyewa | Kontrak digital & riwayat tenant |
| 4 | Laporan keuangan tidak tersedia | Sulit evaluasi bisnis | Dashboard analitik real-time |
| 5 | Pemasaran terbatas | Tingkat okupansi rendah | Portal pencarian kost & website otomatis |
| 6 | Pengelolaan multi-properti rumit | Skalabilitas terhambat | Manajemen multi-unit terpusat |
| 7 | Keamanan data fisik | Risiko kehilangan data | Enkripsi cloud & backup periodik |
| 8 | Tidak ada histori penyewa | Tidak bisa screening | Blacklist & rating tenant otomatis |

---

## 4. Model Revenue (SaaS Subscription)

### 4.1 Tingkatan Harga

| Fitur | Starter | Professional | Enterprise |
|-------|---------|-------------|------------|
| **Harga** | **Rp 49.000/bulan** | **Rp 149.000/bulan** | **Custom** |
| Maks. Kamar | 50 kamar | 500 kamar | Unlimited |
| Maks. Properti | 3 properti | 15 properti | Unlimited |
| Manajemen Kamar | ✅ | ✅ | ✅ |
| Manajemen Penyewa | ✅ | ✅ | ✅ |
| Tagihan Otomatis | ✅ | ✅ | ✅ |
| Notifikasi WA/Email | ✅ | ✅ | ✅ |
| Laporan Keuangan | Dasar | Lengkap | Lengkap + Kustom |
| Multi-User | ❌ (1 user) | ✅ (5 user) | ✅ (Unlimited) |
| Portal Cari Kost | ❌ | ✅ | ✅ |
| API Integration | ❌ | ❌ | ✅ |
| Dedicated Support | ❌ | ❌ | ✅ |
| White Label | ❌ | ❌ | ✅ |
| **Diskon Tahunan** | 20% | 25% | 30% |

### 4.2 Proyeksi Pendapatan

| Metrik | Tahun 1 | Tahun 2 | Tahun 3 |
|--------|---------|---------|---------|
| Target Pelanggan | 500 | 2.500 | 10.000 |
| ARPU Rata-rata | Rp 99.000 | Rp 120.000 | Rp 135.000 |
| **MRR Proyeksi** | **Rp 49,5 Juta** | **Rp 300 Juta** | **Rp 1,35 Miliar** |
| **ARR Proyeksi** | **Rp 594 Juta** | **Rp 3,6 Miliar** | **Rp 16,2 Miliar** |

---

## 5. Competitive Advantages

| Aspek | KosCanggih | Kompetitor A | Kompetitor B | Kompetitor C |
|-------|-----------|-------------|-------------|-------------|
| **Fokus Pasar** | Indonesia 🇮🇩 | Global | Indonesia | Indonesia |
| **Harga Entry** | Rp 49K/bln | Rp 150K/bln | Rp 99K/bln | Gratis (terbatas) |
| **Multi-Properti** | ✅ 3–15+ unit | ✅ | ❌ | ✅ |
| **Portal Cari Kost** | ✅ Terintegrasi | ❌ | ✅ | ❌ |
| **Notifikasi WA** | ✅ | ❌ | ❌ | ✅ |
| **Bahasa** | Indonesia penuh | Inggris | Indonesia | Indonesia |
| **Mobile App** | ✅ PWA + Android | ✅ | ❌ | ✅ |
| **Kontrak Digital** | ✅ TTD Elektronik | ❌ | ✅ | ❌ |
| **Offline Mode** | ✅ | ❌ | ❌ | ❌ |
| **Laporan Pajak** | ✅ Siap SPT | ❌ | ❌ | ❌ |

### 5.1 Unique Selling Points (USP)

1. **Semua-dalam-satu**: Tidak perlu multiple tools untuk manage kost
2. **Harga terjangkau**: Mulai Rp 49.000/bulan — lebih murah dari biaya internet bulanan
3. **Lokal & Legal**: Sesuai regulasi Indonesia, siap lapor pajak
4. **Offline-first**: Tetap bisa operasi tanpa internet, sinkronisasi otomatis saat online
5. **Integrasi WA**: Semua notifikasi via WhatsApp — teknologi paling familiar di Indonesia
6. **Dual-sided marketplace**: Pemilik dapat kamar, pencari kost dapat listing gratis

---

## 6. Key Metrics (KPI)

### 6.1 SaaS Metrics

| Metrik | Target | Definisi |
|--------|--------|----------|
| **MRR** (Monthly Recurring Revenue) | Rp 49,5 Juta (Y1) | Total pendapatan berulang bulanan |
| **ARR** (Annual Recurring Revenue) | Rp 594 Juta (Y1) | MRR × 12 |
| **NRR** (Net Revenue Retention) | ≥ 110% | Pendapatan dari pelanggan existing + upsell |
| **Churn Rate Bulanan** | ≤ 5% | Pelanggan berhenti / total pelanggan |
| **Churn Rate Tahunan** | ≤ 20% | Pelanggan berhenti dalam 1 tahun |
| **CAC** (Customer Acquisition Cost) | ≤ Rp 150.000 | Total biaya marketing / pelanggan baru |
| **LTV** (Lifetime Value) | ≥ Rp 3.000.000 | ARPU × Rata-rata masa berlangganan |
| **LTV:CAC Ratio** | ≥ 10:1 | LTV / CAC |
| **Trial-to-Paid** | ≥ 25% | Persentase trial yang jadi berbayar |
| **Time to Value** | ≤ 3 hari | Waktu dari daftar hingga aktif penuh |

### 6.2 Operational Metrics

| Metrik | Target |
|--------|--------|
| Rata-rata kamar per properti | 15 kamar |
| Rata-rata okupansi | ≥ 80% |
| Pembayaran tepat waktu | ≥ 95% |
| Response time support | < 2 jam |
| Uptime sistem | ≥ 99,9% |
| Skor kepuasan (CSAT) | ≥ 4,5 / 5 |

### 6.3 Growth Metrics

| Metrik | Target Year 1 |
|--------|---------------|
| Total registered owners | 2.500 |
| Active paying subscribers | 500 |
| Total properties managed | 5.000+ |
| Total rooms managed | 50.000+ |
| Total tenants registered | 25.000+ |

---

## 7. Strategi Monetisasi Tambahan

### 7.1 Value-Added Services

| Layanan | Harga | Target Segmen |
|---------|-------|---------------|
| Jasa foto properti profesional | Rp 250.000/properti | Professional, Enterprise |
| Pembuatan website kost otomatis | Rp 500.000/properti | Professional, Enterprise |
| Jasa akuntansi & pelaporan pajak | Rp 200.000/bulan | Enterprise |
| SMS Blast untuk promosi | Rp 50/pesan | Semua segmen |
| Premium listing di portal | Rp 99.000/bulan | Professional |

### 7.2 Transactional Revenue

- **Fee booking online**: 5% dari deposit (Owner: 95%, KosCanggih: 5%)
- **Payment gateway fee**: 2% + Rp 2.000 per transaksi

---

## 8. Analisis SWOT

| Positif | Negatif |
|---------|---------|
| **Strengths** | **Weaknesses** |
| • Fokus spesifik pasar kost Indonesia | • Brand baru, belum dikenal |
| • Harga sangat kompetitif | • Fitur awal masih terbatas |
| • Offline-first untuk daerah dengan internet lemah | • Tim masih kecil |
| • Pembayaran via metode lokal (QRIS, VA, dll) | • Belum ada integrasi dengan platform lain |
| **Opportunities** | **Threats** |
| • Digitilisasi properti masih rendah (<5%) | • Kompetitor dengan pendanaan besar |
| • Pertumbuhan kost eksklusif di kota besar | • Perubahan regulasi properti |
| • Potensi partner dengan bank/Fintech | • Platform titipan (gratis) dari marketplace |
| • Ekspansi ke kos-kosan syariah | • Ketergantungan pada infrastruktur cloud |

---

## 9. Risk Management

| Risiko | Probabilitas | Dampak | Mitigasi |
|--------|-------------|--------|----------|
| Churn tinggi | Medium | Tinggi | Onboarding yang baik, customer success |
| Keamanan data | Rendah | Sangat Tinggi | Enkripsi end-to-end, sertifikasi ISO |
| Downtime server | Rendah | Tinggi | Multi-AZ deployment, failover otomatis |
| Kompetitor dumping harga | Medium | Medium | Fokus pada kualitas & fitur unik |
| Regulasi perubahan pajak | Medium | Medium | Tim legal & update compliance |
| Gagal bayar pelanggan | Medium | Rendah | Autodebet, denda otomatis, suspend bertahap |

---

## 10. Go-to-Market Strategy

1. **Fase 1 — Bootstrapping** (Bulan 1–3)
   - Target: 50 early adopters (harga diskon 50%)
   - Channel: Komunitas pemilik kost Facebook & Grup WA
   - Strategi: Gratis 3 bulan untuk referral

2. **Fase 2 — Growth** (Bulan 4–9)
   - Target: 250 subscribers
   - Channel: Google Ads (keyword: software kost), TikTok
   - Strategi: Content marketing — tips kelola kost

3. **Fase 3 — Scale** (Bulan 10–12)
   - Target: 500 subscribers
   - Channel: Partnership dengan agen properti, event properti
   - Strategi: Program afiliasi 10% komisi

---

## 11. Referensi & Lampiran

- [Panduan SaaS Metrics oleh OpenView](https://openviewpartners.com/blog/saas-metrics)
- [Data Industri Properti Indonesia — BPS 2025](https://www.bps.go.id)
- [Peraturan Menteri PUPR tentang Rumah Sewa](https://pu.go.id)

---

> **Dokumen ini bersifat rahasia dan milik PT. KosCanggih Teknologi Indonesia.**  
> *Tidak untuk disebarluaskan tanpa izin tertulis.*
