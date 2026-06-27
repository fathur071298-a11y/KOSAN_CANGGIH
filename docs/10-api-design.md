# API Design — SaaS Manajemen Kost

> **Dokumen**: 10-api-design.md  
> **Versi**: 1.0.0  
> **Status**: Final  

---

## 1. API Conventions

### 1.1 Base URL

```
Production : https://api.koscanggih.com/api/v1
Staging    : https://staging-api.koscanggih.com/api/v1
Development: http://localhost:3000/api/v1
```

### 1.2 Autentikasi

Semua endpoint (kecuali public) memerlukan header:

```
Authorization: Bearer <jwt_token>
```

### 1.3 Response Format

**Success:**
```json
{
  "success": true,
  "message": "Properties retrieved successfully",
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    { "field": "email", "message": "Email is required" }
  ],
  "statusCode": 400
}
```

### 1.4 HTTP Status Codes

| Code | Deskripsi |
|------|-----------|
| 200 | OK — Request berhasil |
| 201 | Created — Resource berhasil dibuat |
| 400 | Bad Request — Validasi gagal |
| 401 | Unauthorized — Token tidak valid/expired |
| 403 | Forbidden — Tidak punya akses |
| 404 | Not Found — Resource tidak ditemukan |
| 409 | Conflict — Data duplikat/konflik |
| 422 | Unprocessable Entity — Data tidak dapat diproses |
| 429 | Too Many Requests — Rate limit exceeded |
| 500 | Internal Server Error |

### 1.5 Naming Conventions

| Aturan | Contoh |
|--------|--------|
| URL: `snake_case`, plural nouns | `/api/v1/properties`, `/api/v1/rooms` |
| Nested routes: parent/child | `/api/v1/properties/:id/rooms` |
| Query params: `snake_case` | `?page=1&limit=10&sort_by=name` |
| Request body: `camelCase` | `{ "fullName": "Budi" }` |
| Response body: `camelCase` | `{ "data": { "fullName": "Budi" } }` |

---

## 2. Complete API Endpoints

### 2.1 Modul Auth

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| POST | `/auth/register` | Registrasi akun baru | Public |
| POST | `/auth/login` | Login (email/password) | Public |
| POST | `/auth/login/google` | Login dengan Google OAuth | Public |
| POST | `/auth/login/otp` | Login dengan OTP WhatsApp | Public |
| POST | `/auth/refresh` | Refresh JWT token | Public |
| POST | `/auth/logout` | Logout (invalidate token) | All |
| POST | `/auth/forgot-password` | Kirim reset password link | Public |
| POST | `/auth/reset-password` | Reset password dengan token | Public |
| POST | `/auth/verify-email` | Verifikasi email | Public |
| POST | `/auth/verify-phone` | Verifikasi nomor telepon | Public |
| POST | `/auth/change-password` | Ganti password (auth) | All |
| POST | `/auth/enable-2fa` | Aktifkan 2FA | All |
| POST | `/auth/verify-2fa` | Verifikasi kode 2FA | All |

**Request Example — Register:**
```json
POST /api/v1/auth/register
{
  "email": "budi@example.com",
  "password": "SecurePass123!",
  "fullName": "Budi Santoso",
  "phone": "6281234567890"
}
```

**Response Example:**
```json
{
  "success": true,
  "message": "Registration successful. Please verify your email.",
  "data": {
    "userId": "uuid",
    "email": "budi@example.com",
    "accessToken": "eyJhbG...",
    "refreshToken": "eyJhbG..."
  }
}
```

---

### 2.2 Modul User & Profile

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/users/me` | Get profil user saat ini | All |
| PATCH | `/users/me` | Update profil user | All |
| PATCH | `/users/me/avatar` | Upload avatar | All |
| DELETE | `/users/me/avatar` | Hapus avatar | All |
| GET | `/users/:id` | Get user by ID | Owner, Admin, Super Admin |
| GET | `/users` | Daftar user (by role) | Owner, Super Admin |
| POST | `/users/invite` | Invite anggota tim | Owner |

---

### 2.3 Modul Roles & Permissions

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/roles` | Daftar semua role | Owner, Super Admin |
| GET | `/roles/:id` | Detail role | Owner, Super Admin |
| POST | `/roles` | Buat role baru (custom) | Super Admin |
| PATCH | `/roles/:id` | Update role | Super Admin |
| DELETE | `/roles/:id` | Hapus role | Super Admin |
| GET | `/users/:userId/roles` | Role user tertentu | Owner, Super Admin |
| POST | `/users/:userId/roles` | Assign role ke user | Owner, Super Admin |

---

### 2.4 Modul Properties

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/properties` | Daftar properti (milik owner) | Owner, Admin |
| POST | `/properties` | Tambah properti baru | Owner, Admin |
| GET | `/properties/:id` | Detail properti | Owner, Admin, Staff |
| PATCH | `/properties/:id` | Update properti | Owner, Admin |
| DELETE | `/properties/:id` | Hapus properti (soft) | Owner |
| GET | `/properties/:id/photos` | Daftar foto properti | Owner, Admin |
| POST | `/properties/:id/photos` | Upload foto properti | Owner, Admin |
| DELETE | `/properties/:id/photos/:photoId` | Hapus foto | Owner, Admin |
| PATCH | `/properties/:id/photos/:photoId/primary` | Set foto utama | Owner, Admin |
| GET | `/properties/:id/stats` | Statistik properti | Owner, Admin |
| GET | `/properties/public` | Daftar properti (publik) | Public |

**Request Example — Create Property:**
```json
POST /api/v1/properties
{
  "name": "Kost Putri Mawar Indah",
  "propertyType": "WANITA",
  "address": "Jl. Mawar No. 123",
  "province": "Jawa Barat",
  "city": "Bandung",
  "district": "Coblong",
  "subdistrict": "Dago",
  "postalCode": "40132",
  "latitude": -6.8762,
  "longitude": 107.6197,
  "totalFloors": 3,
  "facilities": ["wifi", "ac", "parkir", "cctv"],
  "rules": "Jam malam 22.00\nTidak membawa tamu lawan jenis\nDilarang merokok di dalam kamar",
  "isPublished": true
}
```

**Response Example:**
```json
{
  "success": true,
  "message": "Property created successfully",
  "data": {
    "id": "uuid",
    "name": "Kost Putri Mawar Indah",
    "slug": "kost-putri-mawar-indah",
    "propertyType": "WANITA",
    "address": "Jl. Mawar No. 123, Dago, Coblong, Bandung",
    "totalFloors": 3,
    "totalRooms": 0,
    "availableRooms": 0,
    "facilities": ["wifi", "ac", "parkir", "cctv"],
    "isPublished": true,
    "createdAt": "2026-06-18T10:00:00Z"
  }
}
```

---

### 2.5 Modul Room Types

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/properties/:propertyId/room-types` | Daftar tipe kamar | Owner, Admin |
| POST | `/properties/:propertyId/room-types` | Tambah tipe kamar | Owner, Admin |
| PATCH | `/properties/:propertyId/room-types/:id` | Edit tipe kamar | Owner, Admin |
| DELETE | `/properties/:propertyId/room-types/:id` | Hapus tipe kamar | Owner, Admin |

---

### 2.6 Modul Rooms

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/properties/:propertyId/rooms` | Daftar kamar per properti | Owner, Admin, Staff |
| POST | `/properties/:propertyId/rooms` | Tambah kamar | Owner, Admin |
| POST | `/properties/:propertyId/rooms/import` | Import kamar massal (Excel) | Owner, Admin |
| GET | `/rooms/:id` | Detail kamar | Owner, Admin, Staff |
| PATCH | `/rooms/:id` | Update kamar | Owner, Admin |
| DELETE | `/rooms/:id` | Hapus kamar (soft) | Owner |
| PATCH | `/rooms/:id/status` | Ubah status kamar | Owner, Admin, Staff |
| GET | `/rooms/:id/photos` | Foto kamar | Owner, Admin, Staff |
| POST | `/rooms/:id/photos` | Upload foto kamar | Owner, Admin |
| DELETE | `/rooms/:id/photos/:photoId` | Hapus foto kamar | Owner, Admin |
| GET | `/rooms/:id/history` | Riwayat status kamar | Owner, Admin |
| GET | `/rooms/available` | Cari kamar tersedia | Owner, Admin, Public |

**Request Example — Change Room Status:**
```json
PATCH /api/v1/rooms/uuid/status
{
  "status": "MAINTENANCE",
  "notes": "Perbaikan AC - perkiraan selesai 3 hari"
}
```

---

### 2.7 Modul Tenants

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/tenants` | Daftar penyewa | Owner, Admin |
| POST | `/tenants` | Tambah penyewa baru | Owner, Admin |
| POST | `/tenants/from-booking/:bookingId` | Konversi booking ke tenant | Owner, Admin |
| GET | `/tenants/:id` | Detail penyewa | Owner, Admin |
| PATCH | `/tenants/:id` | Update data penyewa | Owner, Admin, Tenant |
| DELETE | `/tenants/:id` | Hapus penyewa (soft) | Owner |
| POST | `/tenants/:id/blacklist` | Blacklist penyewa | Owner |
| POST | `/tenants/:id/checkout` | Checkout penyewa | Owner, Admin |
| GET | `/tenants/:id/documents` | Dokumen penyewa | Owner, Admin, Tenant |
| POST | `/tenants/:id/documents` | Upload dokumen | Owner, Admin, Tenant |
| GET | `/tenants/:id/history` | Riwayat penyewa | Owner, Admin |
| GET | `/tenants/export` | Export data penyewa | Owner, Admin |

**Request Example — Create Tenant:**
```json
POST /api/v1/tenants
{
  "propertyId": "uuid",
  "roomId": "uuid",
  "fullName": "Siti Nurhaliza",
  "identityNumber": "3273012345678901",
  "phone": "6281234567890",
  "phoneAlternative": "6289876543210",
  "email": "siti@example.com",
  "gender": "WANITA",
  "birthPlace": "Bandung",
  "birthDate": "1998-05-15",
  "occupation": "Karyawan Swasta",
  "emergencyContactName": "Ayah Siti",
  "emergencyContactPhone": "6281111111111",
  "emergencyRelation": "Ayah",
  "checkInDate": "2026-06-18"
}
```

---

### 2.8 Modul Contracts

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/contracts` | Daftar kontrak | Owner, Admin |
| POST | `/contracts` | Buat kontrak baru | Owner, Admin |
| GET | `/contracts/:id` | Detail kontrak | Owner, Admin, Tenant |
| PATCH | `/contracts/:id` | Update kontrak | Owner, Admin |
| POST | `/contracts/:id/sign-owner` | TTD dari owner | Owner, Admin |
| POST | `/contracts/:id/sign-tenant` | TTD dari tenant | Tenant |
| POST | `/contracts/:id/renew` | Perpanjang kontrak | Owner, Admin |
| POST | `/contracts/:id/terminate` | Hentikan kontrak | Owner |
| GET | `/contracts/:id/pdf` | Download PDF kontrak | Owner, Admin, Tenant |
| GET | `/contracts/:id/terms` | Klausul kontrak | Owner, Admin, Tenant |
| GET | `/contracts/templates` | Template kontrak | Owner, Admin |
| POST | `/contracts/templates` | Simpan template | Owner, Admin |
| GET | `/contracts/expiring` | Kontrak akan expired | Owner, Admin |

**Request Example — Create Contract:**
```json
POST /api/v1/contracts
{
  "tenantId": "uuid",
  "propertyId": "uuid",
  "roomId": "uuid",
  "templateId": "uuid",
  "startDate": "2026-06-18",
  "endDate": "2027-06-18",
  "durationMonths": 12,
  "rentPerMonth": 500000,
  "depositAmount": 1500000,
  "electricityFee": 75000,
  "waterFee": 25000,
  "serviceFee": 25000,
  "penaltyLatePayment": 0.5,
  "paymentDueDay": 10,
  "isAutoRenew": false,
  "terms": [
    { "title": "Pembayaran", "content": "Pembayaran dilakukan setiap tanggal 10", "sortOrder": 1 }
  ]
}
```

---

### 2.9 Modul Invoices

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/invoices` | Daftar tagihan | Owner, Admin |
| POST | `/invoices` | Buat tagihan manual | Owner, Admin |
| POST | `/invoices/generate-bulk` | Generate tagihan massal (cron) | Sistem |
| GET | `/invoices/:id` | Detail tagihan | Owner, Admin, Tenant |
| PATCH | `/invoices/:id` | Update tagihan | Owner, Admin |
| DELETE | `/invoices/:id` | Hapus tagihan | Owner |
| GET | `/invoices/:id/items` | Item tagihan | Owner, Admin, Tenant |
| GET | `/invoices/:id/pdf` | Download PDF invoice | Owner, Admin, Tenant |
| GET | `/invoices/stats` | Statistik tagihan | Owner, Admin |
| GET | `/tenants/:tenantId/invoices` | Tagihan per tenant | Owner, Admin, Tenant |

**Response Example — Invoice List:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "invoiceNumber": "INV-2026-06-0001",
      "tenant": { "id": "uuid", "fullName": "Siti Nurhaliza", "room": "A-201" },
      "billingPeriod": { "start": "2026-06-01", "end": "2026-06-30" },
      "totalAmount": 675000,
      "paidAmount": 0,
      "remainingAmount": 675000,
      "dueDate": "2026-07-10",
      "status": "UNPAID",
      "items": [
        { "itemType": "RENT", "description": "Sewa Kamar Jun 2026", "amount": 500000 },
        { "itemType": "ELECTRICITY", "description": "Listrik", "amount": 100000 },
        { "itemType": "WATER", "description": "Air", "amount": 50000 },
        { "itemType": "SERVICE", "description": "Service Fee", "amount": 25000 }
      ]
    }
  ],
  "meta": { "page": 1, "limit": 10, "total": 25, "totalPages": 3 }
}
```

---

### 2.10 Modul Payments

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/payments` | Daftar pembayaran | Owner, Admin |
| POST | `/payments` | Catat pembayaran baru | Owner, Admin |
| GET | `/payments/:id` | Detail pembayaran | Owner, Admin, Tenant |
| PATCH | `/payments/:id/verify` | Verifikasi pembayaran | Owner, Admin |
| PATCH | `/payments/:id/reject` | Tolak pembayaran | Owner, Admin |
| POST | `/payments/create-gateway` | Buat transaksi gateway | Tenant |
| POST | `/payments/gateway-callback` | Callback dari payment gateway | Sistem |
| GET | `/payments/gateway-status/:txId` | Cek status gateway | Owner, Admin, Tenant |
| GET | `/invoices/:invoiceId/payments` | Pembayaran per tagihan | Owner, Admin |
| GET | `/tenants/:tenantId/payments` | Riwayat pembayaran tenant | Owner, Admin, Tenant |
| GET | `/payments/stats` | Statistik pembayaran | Owner, Admin |

**Request Example — Create Payment (Manual):**
```json
POST /api/v1/payments
{
  "invoiceId": "uuid",
  "tenantId": "uuid",
  "paymentMethod": "BANK_TRANSFER",
  "paymentCategory": "MANUAL",
  "amount": 675000,
  "notes": "Transfer BCA 15 Jun 2026",
  "proofPhotoUrl": "https://storage.koscanggih.com/bukti-bayar/xxx.jpg"
}
```

**Request Example — Gateway Callback:**
```json
POST /api/v1/payments/gateway-callback
{
  "transactionId": "TRX-123456",
  "transactionStatus": "settlement",
  "paymentType": "qris",
  "grossAmount": 675000,
  "transactionTime": "2026-06-15T10:30:00Z",
  "signatureKey": "hashed_signature"
}
```

---

### 2.11 Modul Bookings

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/bookings` | Daftar booking | Owner, Admin |
| POST | `/bookings` | Buat booking baru | Public |
| GET | `/bookings/:id` | Detail booking | Owner, Admin, Calon Tenant |
| POST | `/bookings/:id/approve` | Setujui booking | Owner, Admin |
| POST | `/bookings/:id/reject` | Tolak booking | Owner, Admin |
| POST | `/bookings/:id/cancel` | Batalkan booking | Owner, Admin, Calon Tenant |
| POST | `/bookings/:id/pay-dp` | Bayar DP booking | Calon Tenant |
| GET | `/bookings/public/check-availability` | Cek ketersediaan kamar | Public |

**Request Example — Create Booking (Public):**
```json
POST /api/v1/bookings
{
  "roomId": "uuid",
  "tenantName": "Ahmad Rizki",
  "tenantPhone": "6281234567890",
  "tenantEmail": "ahmad@example.com",
  "desiredCheckIn": "2026-07-01",
  "durationMonths": 12
}
```

---

### 2.12 Modul Subscriptions

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/subscriptions/plans` | Daftar paket subscription | Owner |
| GET | `/subscriptions/current` | Subscription user saat ini | Owner |
| POST | `/subscriptions/select-plan` | Pilih/ubah paket | Owner |
| POST | `/subscriptions/upgrade` | Upgrade paket | Owner |
| POST | `/subscriptions/downgrade` | Downgrade paket | Owner |
| POST | `/subscriptions/apply-promo` | Apply kode promo | Owner |
| GET | `/subscriptions/invoices` | Invoice subscription | Owner |
| POST | `/subscriptions/pay` | Bayar subscription | Owner |
| GET | `/subscriptions/history` | Riwayat subscription | Owner |

---

### 2.13 Modul Reports

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/reports/financial` | Laporan keuangan | Owner, Admin |
| GET | `/reports/financial/export` | Export laporan keuangan | Owner, Admin |
| GET | `/reports/occupancy` | Laporan okupansi | Owner, Admin |
| GET | `/reports/occupancy/export` | Export laporan okupansi | Owner, Admin |
| GET | `/reports/debt` | Laporan piutang | Owner, Admin |
| GET | `/reports/debt/export` | Export piutang | Owner, Admin |
| GET | `/reports/tax` | Laporan pajak | Owner, Admin |
| GET | `/reports/tax/export` | Export pajak | Owner, Admin |
| GET | `/reports/dashboard` | Data dashboard | Owner, Admin |

**Response Example — Financial Report:**
```json
GET /api/v1/reports/financial?propertyId=uuid&startDate=2026-01-01&endDate=2026-06-30
{
  "success": true,
  "data": {
    "period": { "start": "2026-01-01", "end": "2026-06-30" },
    "summary": {
      "totalRent": 30000000,
      "totalElectricity": 4500000,
      "totalWater": 1500000,
      "totalPenalty": 250000,
      "totalIncome": 36250000,
      "totalOutstanding": 1250000,
      "occupancyRate": 85.5
    },
    "monthlyBreakdown": [
      { "month": "2026-01", "income": 6000000, "outstanding": 200000 },
      { "month": "2026-02", "income": 5800000, "outstanding": 150000 }
    ]
  }
}
```

---

### 2.14 Modul Notifications

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/notifications` | Daftar notifikasi user | All |
| GET | `/notifications/unread-count` | Jumlah notifikasi belum dibaca | All |
| PATCH | `/notifications/:id/read` | Tandai sudah dibaca | All |
| PATCH | `/notifications/read-all` | Tandai semua sudah dibaca | All |
| POST | `/notifications/test` | Kirim notifikasi test | Owner, Super Admin |
| GET | `/notifications/settings` | Settings notifikasi | All |
| PATCH | `/notifications/settings` | Update settings notifikasi | All |

---

### 2.15 Modul Uploads

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| POST | `/uploads/image` | Upload gambar | All |
| POST | `/uploads/document` | Upload dokumen (PDF, Word) | All |
| DELETE | `/uploads/:fileId` | Hapus file | All |
| GET | `/uploads/:fileId` | Download file | All |

---

### 2.16 Modul Complaints (Keluhan)

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/complaints` | Daftar keluhan | Owner, Admin, Tenant |
| POST | `/complaints` | Buat keluhan baru | Tenant |
| GET | `/complaints/:id` | Detail keluhan | Owner, Admin, Tenant |
| POST | `/complaints/:id/messages` | Kirim pesan keluhan | Owner, Admin, Tenant |
| PATCH | `/complaints/:id/status` | Ubah status keluhan | Owner, Admin |
| GET | `/complaints/:id/messages` | Pesan dalam keluhan | Owner, Admin, Tenant |

---

### 2.17 Modul Support Tickets

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/support/tickets` | Daftar tiket | Owner, Super Admin |
| POST | `/support/tickets` | Buat tiket baru | Owner, Admin, Tenant |
| GET | `/support/tickets/:id` | Detail tiket | Owner, Super Admin |
| POST | `/support/tickets/:id/messages` | Kirim pesan tiket | Owner, Super Admin |
| PATCH | `/support/tickets/:id/assign` | Assign tiket ke staff | Super Admin |
| PATCH | `/support/tickets/:id/status` | Ubah status tiket | Super Admin |

---

### 2.18 Modul Super Admin

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/admin/dashboard` | Dashboard super admin | Super Admin |
| GET | `/admin/owners` | Daftar semua owner | Super Admin |
| GET | `/admin/owners/:id` | Detail owner | Super Admin |
| PATCH | `/admin/owners/:id/activate` | Aktivasi akun owner | Super Admin |
| PATCH | `/admin/owners/:id/suspend` | Suspend akun owner | Super Admin |
| GET | `/admin/stats` | Statistik platform | Super Admin |
| GET | `/admin/reports/revenue` | Laporan pendapatan platform | Super Admin |
| GET | `/admin/config` | Konfigurasi sistem | Super Admin |
| PATCH | `/admin/config` | Update konfigurasi | Super Admin |
| GET | `/admin/tickets` | Semua tiket support | Super Admin |
| GET | `/admin/audit-logs` | Log aktivitas platform | Super Admin |
| GET | `/admin/health` | Health check server | Super Admin |

---

## 3. WebSocket Events

### 3.1 Connection

```
WebSocket: wss://api.koscanggih.com/ws?token=<jwt_token>
```

### 3.2 Events

| Event | Direction | Payload | Deskripsi |
|-------|-----------|---------|-----------|
| `notification:new` | Server → Client | `{ id, type, title, body, data }` | Notifikasi baru |
| `invoice:created` | Server → Client | `{ invoiceId, tenantName, amount }` | Tagihan baru dibuat |
| `payment:confirmed` | Server → Client | `{ invoiceId, amount, status }` | Pembayaran dikonfirmasi |
| `booking:new` | Server → Client | `{ bookingId, tenantName, roomNumber }` | Booking baru masuk |
| `contract:expiring` | Server → Client | `{ contractId, tenantName, daysLeft }` | Peringatan kontrak akan habis |
| `room:status` | Server → Client | `{ roomId, status }` | Status kamar berubah |
| `subscription:limit` | Server → Client | `{ metric, current, max }` | Mendekati batas subscription |

---

## 4. Rate Limiting

| Role | Global Limit | Auth Endpoints | Upload Endpoints |
|------|-------------|----------------|------------------|
| Public | 100 req/min | 10 req/min | — |
| Tenant | 200 req/min | 10 req/min | 10 req/min |
| Owner/Admin | 500 req/min | 10 req/min | 20 req/min |
| Super Admin | 1000 req/min | 10 req/min | 50 req/min |
| Enterprise API | 10.000 req/hari | — | — |

---

> **Dokumen ini bersifat rahasia dan milik PT. KosCanggih Teknologi Indonesia.**  
> *Tidak untuk disebarluaskan tanpa izin tertulis.*
