# Struktur Database — SaaS Manajemen Kost

> **Dokumen**: 07-struktur-database.md  
> **Versi**: 1.0.0  
> **Status**: Final  

---

## 1. Teknologi Database

| Komponen | Pilihan | Alasan |
|----------|---------|--------|
| **DBMS Utama** | PostgreSQL 16 | Reliabilitas, JSONB support, performa tinggi |
| **In-Memory Cache** | Redis 7 | Session store, queue, notifikasi, rate limiting |
| **File Storage** | MinIO / S3-Compatible | Foto properti, dokumen kontrak, bukti bayar |
| **Search Engine** | (Opsional) ElasticSearch | Pencarian properti & tenant (untuk Enterprise) |
| **ORM** | Prisma (TypeScript) | Type-safe, migration, visual editor |

---

## 2. Naming Convention

| Aturan | Contoh |
|--------|--------|
| **Tabel**: `snake_case`, plural | `users`, `properties`, `invoice_items` |
| **Primary Key**: `id` UUID | `id uuid DEFAULT gen_random_uuid()` |
| **Foreign Key**: `{table}_id` | `property_id`, `tenant_id` |
| **Timestamps**: `created_at`, `updated_at` | Wajib di semua tabel |
| **Soft Delete**: `deleted_at` | Nullable timestamp |
| **Index**: `idx_{table}_{column}` | `idx_users_email` |
| **Unique**: `UNIQUE({col1},{col2})` | `UNIQUE(property_id, room_number)` |
| **Enum**: `ENUM` type | `ENUM('ACTIVE','INACTIVE')` |
| **JSON/JSONB**: Untuk data fleksibel | `facilities`, `features`, `gateway_response` |

---

## 3. Skema Database Lengkap

### 3.1 Tabel: `users`

```sql
CREATE TABLE users (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email               VARCHAR(255) NOT NULL UNIQUE,
    password_hash       VARCHAR(255) NOT NULL,
    full_name           VARCHAR(150) NOT NULL,
    phone               VARCHAR(20) NOT NULL UNIQUE,
    avatar_url          VARCHAR(500),
    email_verified_at   TIMESTAMPTZ,
    phone_verified_at   TIMESTAMPTZ,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    is_suspended        BOOLEAN NOT NULL DEFAULT FALSE,
    suspended_at        TIMESTAMPTZ,
    suspend_reason      TEXT,
    gender              VARCHAR(10) CHECK (gender IN ('PRIA', 'WANITA')),
    birth_date          DATE,
    last_login_at       TIMESTAMPTZ,
    locale              VARCHAR(10) NOT NULL DEFAULT 'id',
    timezone            VARCHAR(50) NOT NULL DEFAULT 'Asia/Jakarta',
    totp_secret         TEXT,
    totp_enabled        BOOLEAN DEFAULT FALSE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at          TIMESTAMPTZ
);

CREATE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_phone ON users(phone) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_active ON users(is_active) WHERE is_active = TRUE;
```

### 3.2 Tabel: `roles`

```sql
CREATE TYPE role_slug AS ENUM ('super_admin', 'owner', 'admin', 'staff', 'tenant');

CREATE TABLE roles (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(50) NOT NULL UNIQUE,
    slug        role_slug NOT NULL UNIQUE,
    description TEXT,
    is_system   BOOLEAN NOT NULL DEFAULT FALSE,
    permissions JSONB NOT NULL DEFAULT '[]',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed roles
INSERT INTO roles (name, slug, description, is_system, permissions) VALUES
('Super Admin', 'super_admin', 'Administrator platform dengan akses penuh', TRUE, '["*"]'),
('Owner', 'owner', 'Pemilik properti kost', TRUE, '["property.*", "room.*", "tenant.*", "contract.*", "payment.*", "report.*", "subscription.*"]'),
('Admin', 'admin', 'Pengelola yang ditunjuk owner', TRUE, '["property.read", "property.write", "room.*", "tenant.*", "contract.*", "payment.*", "report.read"]'),
('Staff', 'staff', 'Karyawan lapangan', TRUE, '["room.read", "room.status", "tenant.read"]'),
('Tenant', 'tenant', 'Penyewa kost', TRUE, '["profile.*", "payment.read", "payment.write", "contract.read", "complaint.*"]');
```

### 3.3 Tabel: `user_roles`

```sql
CREATE TABLE user_roles (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id       UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    property_id   UUID REFERENCES properties(id) ON DELETE CASCADE,
    assigned_by   UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    UNIQUE(user_id, property_id)
);

CREATE INDEX idx_user_roles_user ON user_roles(user_id);
CREATE INDEX idx_user_roles_property ON user_roles(property_id);
```

### 3.4 Tabel: `properties`

```sql
CREATE TYPE property_type AS ENUM ('PRIA', 'WANITA', 'CAMPUR');
CREATE TYPE property_status AS ENUM ('ACTIVE', 'INACTIVE', 'MAINTENANCE');

CREATE TABLE properties (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name            VARCHAR(200) NOT NULL,
    slug            VARCHAR(200) NOT NULL UNIQUE,
    description     TEXT,
    property_type   property_type NOT NULL,
    address         TEXT NOT NULL,
    province        VARCHAR(100) NOT NULL,
    city            VARCHAR(100) NOT NULL,
    district        VARCHAR(100) NOT NULL,
    subdistrict     VARCHAR(100),
    postal_code     VARCHAR(10),
    latitude        DECIMAL(10, 8),
    longitude       DECIMAL(11, 8),
    total_floors    INT NOT NULL DEFAULT 1,
    facilities      JSONB NOT NULL DEFAULT '[]',
    rules           TEXT,
    is_published    BOOLEAN NOT NULL DEFAULT TRUE,
    status          property_status NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_properties_owner ON properties(owner_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_properties_city ON properties(city) WHERE deleted_at IS NULL AND is_published = TRUE;
CREATE INDEX idx_properties_status ON properties(status);
```

### 3.5 Tabel: `property_photos`

```sql
CREATE TABLE property_photos (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id     UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    url             VARCHAR(500) NOT NULL,
    thumbnail_url   VARCHAR(500),
    alt_text        VARCHAR(200),
    is_primary      BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order      INT NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_property_photos_prop ON property_photos(property_id);
```

### 3.6 Tabel: `room_types`

```sql
CREATE TABLE room_types (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    base_price  DECIMAL(12, 2) NOT NULL CHECK (base_price > 0),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_room_types_prop ON room_types(property_id);
```

### 3.7 Tabel: `rooms`

```sql
CREATE TYPE room_status AS ENUM ('AVAILABLE', 'OCCUPIED', 'MAINTENANCE');

CREATE TABLE rooms (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id         UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    room_type_id        UUID REFERENCES room_types(id) ON DELETE SET NULL,
    room_number         VARCHAR(20) NOT NULL,
    floor               INT NOT NULL DEFAULT 1,
    price_per_month     DECIMAL(12, 2) NOT NULL CHECK (price_per_month > 0),
    electricity_fee     DECIMAL(10, 2) NOT NULL DEFAULT 0,
    water_fee           DECIMAL(10, 2) NOT NULL DEFAULT 0,
    deposit_amount      DECIMAL(12, 2) NOT NULL DEFAULT 0,
    size_sqm            DECIMAL(5, 2),
    max_occupants       INT NOT NULL DEFAULT 1,
    status              room_status NOT NULL DEFAULT 'AVAILABLE',
    is_available        BOOLEAN NOT NULL DEFAULT TRUE,
    notes               TEXT,
    current_tenant_id   UUID,
    next_available_date DATE,
    facilities          JSONB NOT NULL DEFAULT '[]',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at          TIMESTAMPTZ,
    
    UNIQUE(property_id, room_number)
);

CREATE INDEX idx_rooms_property ON rooms(property_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_rooms_status ON rooms(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_rooms_available ON rooms(is_available) WHERE is_available = TRUE AND deleted_at IS NULL;
```

### 3.8 Tabel: `room_photos`

```sql
CREATE TABLE room_photos (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id         UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    url             VARCHAR(500) NOT NULL,
    thumbnail_url   VARCHAR(500),
    is_primary      BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_room_photos_room ON room_photos(room_id);
```

### 3.9 Tabel: `tenants`

```sql
CREATE TYPE tenant_status AS ENUM ('ACTIVE', 'CHECKED_OUT', 'BLACKLISTED');
CREATE TYPE tenant_gender AS ENUM ('PRIA', 'WANITA');

CREATE TABLE tenants (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID REFERENCES users(id) ON DELETE SET NULL,
    property_id             UUID NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
    room_id                 UUID NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
    full_name               VARCHAR(150) NOT NULL,
    nickname                VARCHAR(50),
    identity_number         VARCHAR(50) NOT NULL,
    identity_photo_url      VARCHAR(500),
    phone                   VARCHAR(20) NOT NULL,
    phone_alternative       VARCHAR(20),
    email                   VARCHAR(255),
    birth_place             VARCHAR(100),
    birth_date              DATE,
    gender                  tenant_gender NOT NULL,
    occupation              VARCHAR(100),
    emergency_contact_name  VARCHAR(150) NOT NULL,
    emergency_contact_phone VARCHAR(20) NOT NULL,
    emergency_relation      VARCHAR(50),
    is_blacklisted          BOOLEAN NOT NULL DEFAULT FALSE,
    blacklist_reason        TEXT,
    notes                   TEXT,
    check_in_date           DATE NOT NULL,
    check_out_date          DATE,
    status                  tenant_status NOT NULL DEFAULT 'ACTIVE',
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at              TIMESTAMPTZ
);

CREATE INDEX idx_tenants_property ON tenants(property_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tenants_room ON tenants(room_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tenants_identity ON tenants(identity_number);
CREATE INDEX idx_tenants_phone ON tenants(phone);
CREATE INDEX idx_tenants_status ON tenants(status);
```

### 3.10 Tabel: `contracts`

```sql
CREATE TYPE contract_status AS ENUM (
    'DRAFT', 'AWAITING_SIGN', 'ACTIVE', 'EXPIRED', 'TERMINATED', 'CANCELLED'
);

CREATE TABLE contracts (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
    property_id         UUID NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
    room_id             UUID NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
    contract_number     VARCHAR(50) NOT NULL UNIQUE,
    start_date          DATE NOT NULL,
    end_date            DATE NOT NULL CHECK (end_date > start_date),
    duration_months     INT NOT NULL CHECK (duration_months >= 1),
    rent_per_month      DECIMAL(12, 2) NOT NULL CHECK (rent_per_month > 0),
    deposit_amount      DECIMAL(12, 2) NOT NULL DEFAULT 0,
    electricity_fee     DECIMAL(10, 2) NOT NULL DEFAULT 0,
    water_fee           DECIMAL(10, 2) NOT NULL DEFAULT 0,
    service_fee         DECIMAL(10, 2) NOT NULL DEFAULT 0,
    total_amount        DECIMAL(12, 2) NOT NULL,
    penalty_late_payment DECIMAL(5, 2) NOT NULL DEFAULT 0.5,
    payment_due_day     INT NOT NULL DEFAULT 10,
    is_auto_renew       BOOLEAN NOT NULL DEFAULT FALSE,
    renewal_count       INT NOT NULL DEFAULT 0,
    status              contract_status NOT NULL DEFAULT 'DRAFT',
    signed_by_owner_at  TIMESTAMPTZ,
    signed_by_tenant_at TIMESTAMPTZ,
    notes               TEXT,
    created_by          UUID NOT NULL REFERENCES users(id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at          TIMESTAMPTZ
);

CREATE INDEX idx_contracts_tenant ON contracts(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_contracts_room ON contracts(room_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_contracts_status ON contracts(status);
CREATE INDEX idx_contracts_dates ON contracts(start_date, end_date);
```

### 3.11 Tabel: `contract_terms`

```sql
CREATE TABLE contract_terms (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_id UUID NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
    term_title  VARCHAR(200) NOT NULL,
    term_content TEXT NOT NULL,
    sort_order  INT NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_contract_terms_contract ON contract_terms(contract_id);
```

### 3.12 Tabel: `contract_documents`

```sql
CREATE TABLE contract_documents (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_id   UUID NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
    file_url      VARCHAR(500) NOT NULL,
    file_size     INT NOT NULL,
    mime_type     VARCHAR(50) NOT NULL DEFAULT 'application/pdf',
    version       INT NOT NULL DEFAULT 1,
    generated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_contract_docs_contract ON contract_documents(contract_id);
```

### 3.13 Tabel: `invoices`

```sql
CREATE TYPE invoice_type AS ENUM ('MONTHLY_RENT', 'DEPOSIT', 'PENALTY', 'ADDITIONAL');
CREATE TYPE invoice_status AS ENUM ('UNPAID', 'PAID', 'PARTIALLY_PAID', 'OVERDUE', 'CANCELLED');

CREATE TABLE invoices (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_number      VARCHAR(50) NOT NULL UNIQUE,
    tenant_id           UUID NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
    property_id         UUID NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
    room_id             UUID NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
    contract_id         UUID NOT NULL REFERENCES contracts(id) ON DELETE RESTRICT,
    invoice_type        invoice_type NOT NULL DEFAULT 'MONTHLY_RENT',
    billing_period_start DATE NOT NULL,
    billing_period_end  DATE NOT NULL,
    due_date            DATE NOT NULL,
    subtotal            DECIMAL(12, 2) NOT NULL CHECK (subtotal >= 0),
    penalty_amount      DECIMAL(12, 2) NOT NULL DEFAULT 0,
    discount_amount     DECIMAL(12, 2) NOT NULL DEFAULT 0,
    total_amount        DECIMAL(12, 2) NOT NULL CHECK (total_amount >= 0),
    paid_amount         DECIMAL(12, 2) NOT NULL DEFAULT 0,
    remaining_amount    DECIMAL(12, 2) NOT NULL DEFAULT 0,
    status              invoice_status NOT NULL DEFAULT 'UNPAID',
    paid_at             TIMESTAMPTZ,
    notes               TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at          TIMESTAMPTZ
);

CREATE INDEX idx_invoices_tenant ON invoices(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_due ON invoices(due_date);
CREATE INDEX idx_invoices_period ON invoices(billing_period_start, billing_period_end);
```

### 3.14 Tabel: `invoice_items`

```sql
CREATE TYPE item_type AS ENUM ('RENT', 'ELECTRICITY', 'WATER', 'SERVICE', 'PENALTY', 'OTHER');

CREATE TABLE invoice_items (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id  UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    item_type   item_type NOT NULL,
    description VARCHAR(255) NOT NULL,
    quantity    INT NOT NULL DEFAULT 1,
    unit_price  DECIMAL(12, 2) NOT NULL,
    total_price DECIMAL(12, 2) NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_invoice_items_invoice ON invoice_items(invoice_id);
```

### 3.15 Tabel: `payments`

```sql
CREATE TYPE payment_method AS ENUM (
    'CASH', 'BANK_TRANSFER', 'QRIS', 'VIRTUAL_ACCOUNT', 'E_WALLET', 'CREDIT_CARD'
);
CREATE TYPE payment_category AS ENUM ('MANUAL', 'GATEWAY');
CREATE TYPE payment_status AS ENUM ('PENDING', 'VERIFIED', 'REJECTED', 'CANCELLED');

CREATE TABLE payments (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_number        VARCHAR(50) NOT NULL UNIQUE,
    invoice_id            UUID NOT NULL REFERENCES invoices(id) ON DELETE RESTRICT,
    tenant_id             UUID NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
    property_id           UUID NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
    recorded_by           UUID NOT NULL REFERENCES users(id),
    payment_method        payment_method NOT NULL,
    payment_category      payment_category NOT NULL,
    amount                DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
    transaction_fee       DECIMAL(10, 2) NOT NULL DEFAULT 0,
    net_amount            DECIMAL(12, 2) NOT NULL,
    gateway_transaction_id VARCHAR(255),
    gateway_response       JSONB,
    proof_photo_url        VARCHAR(500),
    notes                  TEXT,
    status                 payment_status NOT NULL DEFAULT 'PENDING',
    verified_at            TIMESTAMPTZ,
    verified_by            UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at             TIMESTAMPTZ
);

CREATE INDEX idx_payments_invoice ON payments(invoice_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_payments_tenant ON payments(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_gateway ON payments(gateway_transaction_id);
```

### 3.16 Tabel: `payment_attachments`

```sql
CREATE TABLE payment_attachments (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_id  UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    file_url    VARCHAR(500) NOT NULL,
    file_type   VARCHAR(50),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 3.17 Tabel: `bookings`

```sql
CREATE TYPE booking_status AS ENUM (
    'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'WAITING_LIST', 'CONVERTED'
);

CREATE TABLE bookings (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id         UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    room_id             UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    tenant_name         VARCHAR(150) NOT NULL,
    tenant_phone        VARCHAR(20) NOT NULL,
    tenant_email        VARCHAR(255),
    desired_check_in    DATE NOT NULL,
    duration_months     INT NOT NULL DEFAULT 12,
    booking_fee         DECIMAL(12, 2) NOT NULL DEFAULT 0,
    booking_fee_paid    BOOLEAN NOT NULL DEFAULT FALSE,
    booking_fee_paid_at TIMESTAMPTZ,
    status              booking_status NOT NULL DEFAULT 'PENDING',
    rejection_reason    TEXT,
    notes               TEXT,
    confirmed_by        UUID REFERENCES users(id) ON DELETE SET NULL,
    confirmed_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at          TIMESTAMPTZ
);

CREATE INDEX idx_bookings_room ON bookings(room_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_phone ON bookings(tenant_phone);
```

### 3.18 Tabel: `booking_history`

```sql
CREATE TABLE booking_history (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id      UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    previous_status booking_status,
    new_status      booking_status NOT NULL,
    changed_by      UUID REFERENCES users(id) ON DELETE SET NULL,
    notes           TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_booking_history_booking ON booking_history(booking_id);
```

### 3.19 Tabel: `subscriptions`

```sql
CREATE TYPE plan_type AS ENUM ('STARTER', 'PROFESSIONAL', 'ENTERPRISE');
CREATE TYPE billing_cycle AS ENUM ('MONTHLY', 'YEARLY');
CREATE TYPE subscription_status AS ENUM ('TRIAL', 'ACTIVE', 'EXPIRED', 'CANCELLED', 'SUSPENDED');

CREATE TABLE subscriptions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_type           plan_type NOT NULL,
    billing_cycle       billing_cycle NOT NULL DEFAULT 'MONTHLY',
    status              subscription_status NOT NULL DEFAULT 'TRIAL',
    trial_start_at      TIMESTAMPTZ,
    trial_end_at        TIMESTAMPTZ,
    current_period_start TIMESTAMPTZ NOT NULL,
    current_period_end  TIMESTAMPTZ NOT NULL,
    cancelled_at        TIMESTAMPTZ,
    max_properties      INT NOT NULL,
    max_rooms           INT NOT NULL,
    max_users           INT NOT NULL,
    storage_limit_mb    INT NOT NULL,
    features            JSONB NOT NULL DEFAULT '[]',
    price               DECIMAL(12, 2) NOT NULL,
    discount_applied    DECIMAL(10, 2) NOT NULL DEFAULT 0,
    promo_code          VARCHAR(50),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at          TIMESTAMPTZ
);

CREATE INDEX idx_subscriptions_user ON subscriptions(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_period ON subscriptions(current_period_end);
```

### 3.20 Tabel: `subscription_payments`

```sql
CREATE TYPE sub_payment_status AS ENUM ('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED');

CREATE TABLE subscription_payments (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id       UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    invoice_number        VARCHAR(50) NOT NULL UNIQUE,
    amount                DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
    payment_method        payment_method,
    gateway_transaction_id VARCHAR(255),
    status                sub_payment_status NOT NULL DEFAULT 'PENDING',
    paid_at               TIMESTAMPTZ,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sub_payments_sub ON subscription_payments(subscription_id);
```

### 3.21 Tabel: `notifications`

```sql
CREATE TYPE notif_channel AS ENUM ('IN_APP', 'WHATSAPP', 'EMAIL', 'PUSH');
CREATE TYPE notif_status AS ENUM ('PENDING', 'SENT', 'FAILED');

CREATE TABLE notifications (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID REFERENCES users(id) ON DELETE CASCADE,
    tenant_id         UUID REFERENCES tenants(id) ON DELETE CASCADE,
    notification_type VARCHAR(50) NOT NULL,
    channel           notif_channel NOT NULL,
    title             VARCHAR(200) NOT NULL,
    body              TEXT NOT NULL,
    data              JSONB,
    is_read           BOOLEAN NOT NULL DEFAULT FALSE,
    read_at           TIMESTAMPTZ,
    sent_at           TIMESTAMPTZ,
    status            notif_status NOT NULL DEFAULT 'PENDING',
    error_message     TEXT,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_tenant ON notifications(tenant_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_notifications_status ON notifications(status);
```

### 3.22 Tabel: `activity_logs`

```sql
CREATE TABLE activity_logs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
    tenant_id   UUID REFERENCES tenants(id) ON DELETE SET NULL,
    property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
    action      VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id   UUID NOT NULL,
    old_values  JSONB,
    new_values  JSONB,
    ip_address  VARCHAR(45),
    user_agent  TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activity_user ON activity_logs(user_id);
CREATE INDEX idx_activity_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_action ON activity_logs(action);
CREATE INDEX idx_activity_created ON activity_logs(created_at);
```

### 3.23 Tabel: `support_tickets`

```sql
CREATE TYPE ticket_priority AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');
CREATE TYPE ticket_status AS ENUM ('OPEN', 'IN_PROGRESS', 'WAITING_CUSTOMER', 'RESOLVED', 'CLOSED');

CREATE TABLE support_tickets (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_to   UUID REFERENCES users(id) ON DELETE SET NULL,
    ticket_number VARCHAR(20) NOT NULL UNIQUE,
    subject       VARCHAR(200) NOT NULL,
    description   TEXT NOT NULL,
    priority      ticket_priority NOT NULL DEFAULT 'MEDIUM',
    category      VARCHAR(50) NOT NULL,
    status        ticket_status NOT NULL DEFAULT 'OPEN',
    closed_at     TIMESTAMPTZ,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tickets_user ON support_tickets(user_id);
CREATE INDEX idx_tickets_assigned ON support_tickets(assigned_to);
CREATE INDEX idx_tickets_status ON support_tickets(status);
CREATE INDEX idx_tickets_priority ON support_tickets(priority);
```

### 3.24 Tabel: `ticket_messages`

```sql
CREATE TABLE ticket_messages (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id   UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
    sender_id   UUID NOT NULL REFERENCES users(id),
    message     TEXT NOT NULL,
    attachments JSONB,
    is_internal BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ticket_messages_ticket ON ticket_messages(ticket_id);
```

### 3.25 Tabel: `complaints`

```sql
CREATE TYPE complaint_priority AS ENUM ('LOW', 'MEDIUM', 'HIGH');
CREATE TYPE complaint_status AS ENUM ('REPORTED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');

CREATE TABLE complaints (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    property_id     UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    room_id         UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    complaint_number VARCHAR(20) NOT NULL UNIQUE,
    subject         VARCHAR(200) NOT NULL,
    description     TEXT NOT NULL,
    priority        complaint_priority NOT NULL DEFAULT 'MEDIUM',
    status          complaint_status NOT NULL DEFAULT 'REPORTED',
    resolved_at     TIMESTAMPTZ,
    resolved_by     UUID REFERENCES users(id) ON DELETE SET NULL,
    resolution_note TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_complaints_tenant ON complaints(tenant_id);
CREATE INDEX idx_complaints_status ON complaints(status);
```

### 3.26 Tabel: `complaint_messages`

```sql
CREATE TYPE sender_type AS ENUM ('TENANT', 'OWNER', 'ADMIN');

CREATE TABLE complaint_messages (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    sender_type sender_type NOT NULL,
    sender_id   UUID REFERENCES users(id) ON DELETE SET NULL,
    message     TEXT NOT NULL,
    photos      JSONB,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_complaint_messages_complaint ON complaint_messages(complaint_id);
```

---

## 4. Migration Strategy

### 4.1 Teknologi Migrasi

Kami menggunakan **Prisma Migrate** untuk manajemen skema database.

```prisma
// schema.prisma — contoh konfigurasi
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model users {
  id             String   @id @default(uuid()) @db.Uuid
  email          String   @unique
  passwordHash   String   @map("password_hash")
  fullName       String   @map("full_name") @db.VarChar(150)
  phone          String   @unique
  // ... etc
    
  properties     property[]
  subscriptions  subscription[]
  
  @@map("users")
}
```

### 4.2 Rollback Plan

| Situasi | Aksi |
|---------|------|
| Migration gagal | Rollback ke migrasi sebelumnya, fix, retry |
| Data corrupt | Restore dari backup (interval 6 jam) |
| Performance issue | Evaluasi query plan, tambah index |
| Schema change besar | Buat tabel baru, migrate data, drop tabel lama |

### 4.3 Backup Strategy

| Jenis | Frekuensi | Retention | Storage |
|-------|-----------|-----------|---------|
| Full Database | Setiap 6 jam | 7 hari | S3 + Local |
| WAL Archive | Continuous | 24 jam | S3 |
| Daily Snapshot | Harian (00:00) | 30 hari | S3 |
| Weekly Snapshot | Minggu (Minggu) | 3 bulan | S3 (Glacier) |
| Monthly Snapshot | Akhir bulan | 1 tahun | S3 Glacier Deep Archive |

---

> **Dokumen ini bersifat rahasia dan milik PT. KosCanggih Teknologi Indonesia.**  
> *Tidak untuk disebarluaskan tanpa izin tertulis.*
