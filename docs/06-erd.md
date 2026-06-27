# Entity Relationship Diagram — SaaS Manajemen Kost

> **Dokumen**: 06-erd.md  
> **Versi**: 1.0.0  
> **Status**: Final  

---

## 1. Diagram Relasi Entitas (ERD)

```mermaid
erDiagram
    %% ====== MASTER DATA ======
    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar full_name
        varchar phone UK
        varchar avatar_url
        timestamp email_verified_at
        boolean is_active
        boolean is_suspended
        enum gender
        timestamp last_login_at
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    ROLES {
        uuid id PK
        varchar name UK
        varchar slug UK
        text description
        boolean is_system
        jsonb permissions
        timestamp created_at
    }
    
    USER_ROLES {
        uuid id PK
        uuid user_id FK
        uuid role_id FK
        uuid property_id FK "nullable"
        uuid assigned_by FK
        timestamp created_at
    }
    
    PROPERTIES {
        uuid id PK
        uuid owner_id FK
        varchar name
        varchar slug UK
        enum property_type
        text address
        varchar city
        varchar province
        decimal latitude
        decimal longitude
        jsonb facilities
        text rules
        boolean is_published
        enum status
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    PROPERTY_PHOTOS {
        uuid id PK
        uuid property_id FK
        varchar url
        varchar thumbnail_url
        boolean is_primary
        int sort_order
        timestamp created_at
    }
    
    ROOM_TYPES {
        uuid id PK
        uuid property_id FK
        varchar name
        text description
        decimal base_price
        timestamp created_at
    }
    
    ROOMS {
        uuid id PK
        uuid property_id FK
        uuid room_type_id FK
        varchar room_number
        int floor
        decimal price_per_month
        decimal electricity_fee
        decimal water_fee
        decimal deposit_amount
        decimal size_sqm
        int max_occupants
        enum status "AVAILABLE|OCCUPIED|MAINTENANCE"
        boolean is_available
        text notes
        uuid current_tenant_id FK "nullable"
        date next_available_date "nullable"
        jsonb facilities
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    ROOM_PHOTOS {
        uuid id PK
        uuid room_id FK
        varchar url
        varchar thumbnail_url
        boolean is_primary
        timestamp created_at
    }
    
    %% ====== TENANT & CONTRACT ======
    TENANTS {
        uuid id PK
        uuid user_id FK "nullable"
        uuid property_id FK
        uuid room_id FK
        varchar full_name
        varchar identity_number
        varchar identity_photo_url
        varchar phone
        varchar phone_alternative
        varchar email "nullable"
        varchar birth_place
        date birth_date
        enum gender
        varchar occupation "nullable"
        varchar emergency_contact_name
        varchar emergency_contact_phone
        varchar emergency_relation
        boolean is_blacklisted
        text blacklist_reason "nullable"
        text notes "nullable"
        date check_in_date
        date check_out_date "nullable"
        enum status "ACTIVE|CHECKED_OUT|BLACKLISTED"
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    CONTRACTS {
        uuid id PK
        uuid tenant_id FK
        uuid property_id FK
        uuid room_id FK
        varchar contract_number UK
        date start_date
        date end_date
        int duration_months
        decimal rent_per_month
        decimal deposit_amount
        decimal electricity_fee
        decimal water_fee
        decimal service_fee
        decimal total_amount
        decimal penalty_late_payment
        int payment_due_day
        boolean is_auto_renew
        int renewal_count
        enum status "DRAFT|AWAITING_SIGN|ACTIVE|EXPIRED|TERMINATED|CANCELLED"
        timestamp signed_by_owner_at "nullable"
        timestamp signed_by_tenant_at "nullable"
        text notes
        uuid created_by FK
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    CONTRACT_TERMS {
        uuid id PK
        uuid contract_id FK
        varchar term_title
        text term_content
        int sort_order
        timestamp created_at
    }
    
    CONTRACT_DOCUMENTS {
        uuid id PK
        uuid contract_id FK
        varchar file_url
        int file_size
        varchar mime_type
        int version
        timestamp generated_at
        timestamp created_at
    }
    
    %% ====== PAYMENT & INVOICE ======
    INVOICES {
        uuid id PK
        varchar invoice_number UK
        uuid tenant_id FK
        uuid property_id FK
        uuid room_id FK
        uuid contract_id FK
        enum invoice_type "MONTHLY_RENT|DEPOSIT|PENALTY|ADDITIONAL"
        date billing_period_start
        date billing_period_end
        date due_date
        decimal subtotal
        decimal penalty_amount
        decimal discount_amount
        decimal total_amount
        decimal paid_amount
        decimal remaining_amount
        enum status "UNPAID|PAID|PARTIALLY_PAID|OVERDUE|CANCELLED"
        timestamp paid_at "nullable"
        text notes "nullable"
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    INVOICE_ITEMS {
        uuid id PK
        uuid invoice_id FK
        enum item_type "RENT|ELECTRICITY|WATER|SERVICE|PENALTY|OTHER"
        varchar description
        int quantity
        decimal unit_price
        decimal total_price
        timestamp created_at
    }
    
    PAYMENTS {
        uuid id PK
        varchar payment_number UK
        uuid invoice_id FK
        uuid tenant_id FK
        uuid property_id FK
        uuid recorded_by FK
        enum payment_method "CASH|BANK_TRANSFER|QRIS|VIRTUAL_ACCOUNT|E_WALLET|CREDIT_CARD"
        enum payment_category "MANUAL|GATEWAY"
        decimal amount
        decimal transaction_fee
        decimal net_amount
        varchar gateway_transaction_id "nullable"
        jsonb gateway_response "nullable"
        varchar proof_photo_url "nullable"
        text notes "nullable"
        enum status "PENDING|VERIFIED|REJECTED|CANCELLED"
        timestamp verified_at "nullable"
        uuid verified_by FK "nullable"
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    PAYMENT_ATTACHMENTS {
        uuid id PK
        uuid payment_id FK
        varchar file_url
        varchar file_type
        timestamp created_at
    }
    
    %% ====== BOOKING ======
    BOOKINGS {
        uuid id PK
        uuid property_id FK
        uuid room_id FK
        varchar tenant_name
        varchar tenant_phone
        varchar tenant_email "nullable"
        date desired_check_in
        int duration_months
        decimal booking_fee
        boolean booking_fee_paid
        timestamp booking_fee_paid_at "nullable"
        enum status "PENDING|APPROVED|REJECTED|CANCELLED|WAITING_LIST|CONVERTED"
        text rejection_reason "nullable"
        text notes "nullable"
        uuid confirmed_by FK "nullable"
        timestamp confirmed_at "nullable"
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    BOOKING_HISTORY {
        uuid id PK
        uuid booking_id FK
        enum previous_status
        enum new_status
        uuid changed_by FK
        text notes "nullable"
        timestamp created_at
    }
    
    %% ====== SUBSCRIPTION ======
    SUBSCRIPTIONS {
        uuid id PK
        uuid user_id FK
        enum plan_type "STARTER|PROFESSIONAL|ENTERPRISE"
        enum billing_cycle "MONTHLY|YEARLY"
        enum status "TRIAL|ACTIVE|EXPIRED|CANCELLED|SUSPENDED"
        timestamp trial_start_at "nullable"
        timestamp trial_end_at "nullable"
        timestamp current_period_start
        timestamp current_period_end
        timestamp cancelled_at "nullable"
        int max_properties
        int max_rooms
        int max_users
        int storage_limit_mb
        jsonb features
        decimal price
        decimal discount_applied
        varchar promo_code "nullable"
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    SUBSCRIPTION_PAYMENTS {
        uuid id PK
        uuid subscription_id FK
        varchar invoice_number UK
        decimal amount
        enum payment_method "BANK_TRANSFER|CREDIT_CARD|E_WALLET|VIRTUAL_ACCOUNT"
        varchar gateway_transaction_id "nullable"
        enum status "PENDING|SUCCESS|FAILED|REFUNDED"
        timestamp paid_at "nullable"
        timestamp created_at
    }
    
    %% ====== NOTIFICATION ======
    NOTIFICATIONS {
        uuid id PK
        uuid user_id FK "nullable"
        uuid tenant_id FK "nullable"
        varchar notification_type
        enum channel "IN_APP|WHATSAPP|EMAIL|PUSH"
        varchar title
        text body
        jsonb data "nullable"
        boolean is_read
        timestamp read_at "nullable"
        timestamp sent_at "nullable"
        enum status "PENDING|SENT|FAILED"
        text error_message "nullable"
        timestamp created_at
    }
    
    %% ====== ACTIVITY & SUPPORT ======
    ACTIVITY_LOGS {
        uuid id PK
        uuid user_id FK "nullable"
        uuid tenant_id FK "nullable"
        uuid property_id FK "nullable"
        varchar action
        varchar entity_type
        uuid entity_id
        jsonb old_values "nullable"
        jsonb new_values "nullable"
        varchar ip_address "nullable"
        text user_agent "nullable"
        timestamp created_at
    }
    
    SUPPORT_TICKETS {
        uuid id PK
        uuid user_id FK
        uuid assigned_to FK "nullable"
        varchar ticket_number UK
        varchar subject
        text description
        enum priority "LOW|MEDIUM|HIGH|URGENT"
        varchar category
        enum status "OPEN|IN_PROGRESS|WAITING_CUSTOMER|RESOLVED|CLOSED"
        timestamp closed_at "nullable"
        timestamp created_at
        timestamp updated_at
    }
    
    TICKET_MESSAGES {
        uuid id PK
        uuid ticket_id FK
        uuid sender_id FK
        text message
        jsonb attachments "nullable"
        boolean is_internal
        timestamp created_at
    }
    
    COMPLAINTS {
        uuid id PK
        uuid tenant_id FK
        uuid property_id FK
        uuid room_id FK
        varchar complaint_number UK
        varchar subject
        text description
        enum priority "LOW|MEDIUM|HIGH"
        enum status "REPORTED|IN_PROGRESS|RESOLVED|CLOSED"
        timestamp resolved_at "nullable"
        uuid resolved_by FK "nullable"
        text resolution_note "nullable"
        timestamp created_at
        timestamp updated_at
    }
    
    COMPLAINT_MESSAGES {
        uuid id PK
        uuid complaint_id FK
        enum sender_type "TENANT|OWNER|ADMIN"
        uuid sender_id FK "nullable"
        text message
        jsonb photos "nullable"
        timestamp created_at
    }
    
    %% ====== RELATIONSHIPS ======
    USERS ||--o{ PROPERTIES : "owner_id"
    USERS ||--o{ USER_ROLES : "user_id"
    USERS ||--o{ ACTIVITY_LOGS : "user_id"
    USERS ||--o{ SUBSCRIPTIONS : "user_id"
    USERS ||--o{ NOTIFICATIONS : "user_id"
    USERS ||--o{ SUPPORT_TICKETS : "user_id"
    USERS ||--o{ TICKET_MESSAGES : "sender_id"
    
    ROLES ||--o{ USER_ROLES : "role_id"
    
    PROPERTIES ||--o{ ROOMS : "property_id"
    PROPERTIES ||--o{ PROPERTY_PHOTOS : "property_id"
    PROPERTIES ||--o{ ROOM_TYPES : "property_id"
    PROPERTIES ||--o{ TENANTS : "property_id"
    PROPERTIES ||--o{ BOOKINGS : "property_id"
    
    ROOM_TYPES ||--o{ ROOMS : "room_type_id"
    
    ROOMS ||--o{ TENANTS : "room_id"
    ROOMS ||--o{ ROOM_PHOTOS : "room_id"
    ROOMS ||--o{ CONTRACTS : "room_id"
    ROOMS ||--o{ BOOKINGS : "room_id"
    ROOMS ||--o{ COMPLAINTS : "room_id"
    
    TENANTS ||--o{ CONTRACTS : "tenant_id"
    TENANTS ||--o{ INVOICES : "tenant_id"
    TENANTS ||--o{ PAYMENTS : "tenant_id"
    TENANTS ||--o{ NOTIFICATIONS : "tenant_id"
    TENANTS ||--o{ COMPLAINTS : "tenant_id"
    
    CONTRACTS ||--o{ CONTRACT_TERMS : "contract_id"
    CONTRACTS ||--o{ CONTRACT_DOCUMENTS : "contract_id"
    CONTRACTS ||--o{ INVOICES : "contract_id"
    
    INVOICES ||--o{ INVOICE_ITEMS : "invoice_id"
    INVOICES ||--o{ PAYMENTS : "invoice_id"
    
    PAYMENTS ||--o{ PAYMENT_ATTACHMENTS : "payment_id"
    
    BOOKINGS ||--o{ BOOKING_HISTORY : "booking_id"
    
    SUBSCRIPTIONS ||--o{ SUBSCRIPTION_PAYMENTS : "subscription_id"
    
    SUPPORT_TICKETS ||--o{ TICKET_MESSAGES : "ticket_id"
    
    COMPLAINTS ||--o{ COMPLAINT_MESSAGES : "complaint_id"
```

---

## 2. Ringkasan Semua Entitas

| # | Entitas | Singkatan | Deskripsi | Jumlah Kolom |
|---|---------|-----------|-----------|-------------|
| 1 | USERS | User | Semua pengguna platform | 16 |
| 2 | ROLES | Role | Definisi role/hak akses | 8 |
| 3 | USER_ROLES | UsrRole | Mapping user ke role | 6 |
| 4 | PROPERTIES | Prop | Data properti kost | 20 |
| 5 | PROPERTY_PHOTOS | PropPhoto | Galeri foto properti | 7 |
| 6 | ROOM_TYPES | RmType | Kategorisasi tipe kamar | 6 |
| 7 | ROOMS | Room | Kamar dalam properti | 18 |
| 8 | ROOM_PHOTOS | RmPhoto | Foto per kamar | 6 |
| 9 | TENANTS | Tnt | Data penyewa | 24 |
| 10 | CONTRACTS | Ktr | Perjanjian sewa | 22 |
| 11 | CONTRACT_TERMS | KtrTerm | Klausul kontrak | 6 |
| 12 | CONTRACT_DOCUMENTS | KtrDoc | File PDF kontrak | 7 |
| 13 | INVOICES | Inv | Tagihan bulanan | 19 |
| 14 | INVOICE_ITEMS | InvItem | Item detail tagihan | 7 |
| 15 | PAYMENTS | Pay | Catatan pembayaran | 20 |
| 16 | PAYMENT_ATTACHMENTS | PayAtt | Lampiran bukti bayar | 5 |
| 17 | BOOKINGS | Bok | Permintaan booking | 18 |
| 18 | BOOKING_HISTORY | BokHis | Riwayat status booking | 7 |
| 19 | SUBSCRIPTIONS | Sub | Data langganan owner | 20 |
| 20 | SUBSCRIPTION_PAYMENTS | SubPay | Pembayaran subscription | 9 |
| 21 | NOTIFICATIONS | Not | Log notifikasi | 16 |
| 22 | ACTIVITY_LOGS | ActLog | Audit trail aktivitas | 11 |
| 23 | SUPPORT_TICKETS | Spt | Tiket dukungan | 12 |
| 24 | TICKET_MESSAGES | SptMsg | Pesan dalam tiket | 7 |
| 25 | COMPLAINTS | Cmpl | Keluhan penyewa | 14 |
| 26 | COMPLAINT_MESSAGES | CmplMsg | Pesan dalam keluhan | 7 |

---

## 3. Aturan Relasi

| Relasi | Type | Foreign Key | ON DELETE | ON UPDATE |
|--------|------|-------------|-----------|-----------|
| USERS → PROPERTIES | 1:N | owner_id | CASCADE | CASCADE |
| USERS → USER_ROLES | 1:N | user_id | CASCADE | CASCADE |
| USERS → SUBSCRIPTIONS | 1:N | user_id | CASCADE | CASCADE |
| USERS → ACTIVITY_LOGS | 1:N | user_id | SET NULL | CASCADE |
| USERS → NOTIFICATIONS | 1:N | user_id | CASCADE | CASCADE |
| USERS → SUPPORT_TICKETS | 1:N | user_id | CASCADE | CASCADE |
| PROPERTIES → ROOMS | 1:N | property_id | CASCADE | CASCADE |
| PROPERTIES → ROOM_TYPES | 1:N | property_id | CASCADE | CASCADE |
| PROPERTIES → PROPERTY_PHOTOS | 1:N | property_id | CASCADE | CASCADE |
| PROPERTIES → TENANTS | 1:N | property_id | RESTRICT | CASCADE |
| ROOM_TYPES → ROOMS | 1:N | room_type_id | SET NULL | CASCADE |
| ROOMS → TENANTS | 1:N | room_id | RESTRICT | CASCADE |
| ROOMS → CONTRACTS | 1:N | room_id | RESTRICT | CASCADE |
| ROOMS → BOOKINGS | 1:N | room_id | CASCADE | CASCADE |
| ROOMS → COMPLAINTS | 1:N | room_id | CASCADE | CASCADE |
| TENANTS → CONTRACTS | 1:N | tenant_id | RESTRICT | CASCADE |
| TENANTS → INVOICES | 1:N | tenant_id | RESTRICT | CASCADE |
| TENANTS → PAYMENTS | 1:N | tenant_id | RESTRICT | CASCADE |
| CONTRACTS → CONTRACT_TERMS | 1:N | contract_id | CASCADE | CASCADE |
| CONTRACTS → CONTRACT_DOCUMENTS | 1:N | contract_id | CASCADE | CASCADE |
| CONTRACTS → INVOICES | 1:N | contract_id | RESTRICT | CASCADE |
| INVOICES → INVOICE_ITEMS | 1:N | invoice_id | CASCADE | CASCADE |
| INVOICES → PAYMENTS | 1:N | invoice_id | RESTRICT | CASCADE |
| SUBSCRIPTIONS → SUBSCRIPTION_PAYMENTS | 1:N | subscription_id | CASCADE | CASCADE |
| SUPPORT_TICKETS → TICKET_MESSAGES | 1:N | ticket_id | CASCADE | CASCADE |
| COMPLAINTS → COMPLAINT_MESSAGES | 1:N | complaint_id | CASCADE | CASCADE |

---

## 4. Constraint & Validation

### 4.1 Unique Constraints

| Tabel | Kolom | Keterangan |
|-------|-------|------------|
| USERS | email | Email harus unik |
| USERS | phone | No HP harus unik |
| PROPERTIES | slug | Slug URL unik |
| CONTRACTS | contract_number | No kontrak unik |
| INVOICES | invoice_number | No invoice unik |
| PAYMENTS | payment_number | No pembayaran unik |
| BOOKINGS | - | Composite unique per room + date |
| SUBSCRIPTIONS | user_id | Satu subscription aktif per user |
| SUPPORT_TICKETS | ticket_number | No tiket unik |
| COMPLAINTS | complaint_number | No keluhan unik |
| ROOMS | (property_id, room_number) | Nomor kamar unik per properti |
| USER_ROLES | (user_id, property_id) | Satu role per user per properti |

### 4.2 Check Constraints

| Tabel | Kolom | Rule |
|-------|-------|------|
| INVOICES | total_amount | `total_amount >= 0` |
| INVOICES | due_date | `due_date > billing_period_start` |
| PAYMENTS | amount | `amount > 0` |
| CONTRACTS | end_date | `end_date > start_date` |
| CONTRACTS | duration_months | `duration_months >= 1` |
| SUBSCRIPTIONS | max_rooms | `max_rooms > 0` |
| SUBSCRIPTIONS | max_properties | `max_properties > 0` |

### 4.3 Index Strategy

| Tabel | Index | Type | Kolom |
|-------|-------|------|-------|
| USERS | idx_users_email | UNIQUE B-TREE | email |
| USERS | idx_users_phone | UNIQUE B-TREE | phone |
| USERS | idx_users_active | B-TREE | is_active |
| TENANTS | idx_tenants_identity | B-TREE | identity_number |
| TENANTS | idx_tenants_phone | B-TREE | phone |
| TENANTS | idx_tenants_status | B-TREE | status |
| INVOICES | idx_invoices_status | B-TREE | status |
| INVOICES | idx_invoices_due | B-TREE | due_date |
| INVOICES | idx_invoices_tenant | B-TREE | tenant_id |
| INVOICES | idx_invoices_period | COMPOSITE B-TREE | billing_period_start, billing_period_end |
| PAYMENTS | idx_payments_invoice | B-TREE | invoice_id |
| PAYMENTS | idx_payments_gateway | B-TREE | gateway_transaction_id |
| CONTRACTS | idx_contracts_status | B-TREE | status |
| CONTRACTS | idx_contracts_dates | COMPOSITE B-TREE | start_date, end_date |
| ROOMS | idx_rooms_status | B-TREE | status |
| ROOMS | idx_rooms_available | B-TREE | is_available |
| ACTIVITY_LOGS | idx_activity_entity | COMPOSITE B-TREE | entity_type, entity_id |
| NOTIFICATIONS | idx_notif_user | B-TREE | user_id |
| NOTIFICATIONS | idx_notif_status | B-TREE | status |
| SUBSCRIPTIONS | idx_sub_user_status | COMPOSITE B-TREE | user_id, status |

---

## 5. Ukuran & Pertumbuhan Database

### 5.1 Estimasi Ukuran Record

| Entitas | Ukuran per Record | Estimasi Jumlah (Y1) | Total Size |
|---------|------------------|---------------------|------------|
| USERS | ~0.5 KB | 2.500 | ~1.25 MB |
| PROPERTIES | ~1 KB | 5.000 | ~5 MB |
| ROOMS | ~0.5 KB | 50.000 | ~25 MB |
| TENANTS | ~1 KB | 25.000 | ~25 MB |
| CONTRACTS | ~1 KB | 30.000 | ~30 MB |
| INVOICES | ~0.5 KB | 300.000 | ~150 MB |
| INVOICE_ITEMS | ~0.3 KB | 1.500.000 | ~450 MB |
| PAYMENTS | ~0.5 KB | 300.000 | ~150 MB |
| ACTIVITY_LOGS | ~0.5 KB | 1.000.000 | ~500 MB |
| LAINNYA | ~0.3 KB | 100.000 | ~30 MB |
| **TOTAL** | | | **~1.4 GB** |

### 5.2 Index Size Estimate

- Total index size: ~40-60% dari data size
- Estimasi total database + index: ~2.5 GB untuk Year 1
- Proyeksi Year 3: ~15 GB

---

> **Dokumen ini bersifat rahasia dan milik PT. KosCanggih Teknologi Indonesia.**  
> *Tidak untuk disebarluaskan tanpa izin tertulis.*
