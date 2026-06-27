# Struktur Folder Backend — NestJS Modular Architecture

> **Dokumen**: 08-struktur-folder-backend.md  
> **Versi**: 1.0.0  
> **Status**: Final  

---

## 1. Arsitektur Umum

```
backend/
├── prisma/
├── src/
│   ├── common/
│   ├── config/
│   ├── modules/
│   ├── core/
│   ├── database/
│   └── main.ts
├── test/
├── docker/
├── docs/
├── .env.example
├── .eslintrc.js
├── .prettierrc
├── nest-cli.json
├── package.json
├── tsconfig.json
└── tsconfig.build.json
```

**Teknologi Utama:**

| Teknologi | Versi | Kegunaan |
|-----------|-------|----------|
| Node.js | 20 LTS | Runtime |
| NestJS | 10.x | Framework backend |
| TypeScript | 5.x | Bahasa pemrograman |
| Prisma | 5.x | ORM & Database Migration |
| PostgreSQL | 16 | Database utama |
| Redis | 7 | Cache & Queue |
| BullMQ | 5.x | Job Queue (notifikasi, email) |
| Socket.IO | 4.x | Real-time notification |
| Jest | 29.x | Unit & Integration testing |
| Swagger | 7.x | API Documentation |
| Passport | 10.x | Authentication strategies |

---

## 2. Struktur Lengkap

### 2.1 Root Directory

```
backend/
├── prisma/                          # Database schema & migrations
│   ├── migrations/                  # Auto-generated migration files
│   ├── seeds/                       # Seed data
│   │   ├── seed.ts                  # Main seed script
│   │   ├── roles.seed.ts
│   │   ├── users.seed.ts
│   │   └── packages.seed.ts
│   └── schema.prisma               # Prisma schema definition
│
├── src/
│   ├── common/                      # Shared utilities across modules
│   │   ├── constants/
│   │   │   ├── index.ts
│   │   │   ├── permission.constant.ts
│   │   │   ├── plan.constant.ts
│   │   │   └── payment.constant.ts
│   │   ├── decorators/
│   │   │   ├── current-user.decorator.ts
│   │   │   ├── permissions.decorator.ts
│   │   │   ├── public.decorator.ts
│   │   │   └── throttle.decorator.ts
│   │   ├── dto/
│   │   │   ├── pagination.dto.ts
│   │   │   ├── api-response.dto.ts
│   │   │   └── filter.dto.ts
│   │   ├── enums/
│   │   │   ├── role.enum.ts
│   │   │   ├── status.enum.ts
│   │   │   └── plan.enum.ts
│   │   ├── filters/
│   │   │   ├── http-exception.filter.ts
│   │   │   └── prisma-exception.filter.ts
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   ├── roles.guard.ts
│   │   │   └── permissions.guard.ts
│   │   ├── interceptors/
│   │   │   ├── transform.interceptor.ts
│   │   │   ├── logging.interceptor.ts
│   │   │   └── timeout.interceptor.ts
│   │   ├── interfaces/
│   │   │   ├── api-response.interface.ts
│   │   │   ├── jwt-payload.interface.ts
│   │   │   └── pagination.interface.ts
│   │   ├── middleware/
│   │   │   ├── logger.middleware.ts
│   │   │   ├── cors.middleware.ts
│   │   │   └── helmet.middleware.ts
│   │   └── pipes/
│   │       ├── validation.pipe.ts
│   │       └── parse-uuid.pipe.ts
│   │
│   ├── config/                      # Application configuration
│   │   ├── app.config.ts
│   │   ├── database.config.ts
│   │   ├── redis.config.ts
│   │   ├── jwt.config.ts
│   │   ├── aws.config.ts
│   │   ├── midtrans.config.ts
│   │   └── whatsapp.config.ts
│   │
│   ├── modules/                     # Feature modules (NestJS)
│   │   ├── auth/                    # Autentikasi & Otorisasi
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── strategies/
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   ├── jwt-refresh.strategy.ts
│   │   │   │   ├── google.strategy.ts
│   │   │   │   └── otp.strategy.ts
│   │   │   ├── dto/
│   │   │   │   ├── register.dto.ts
│   │   │   │   ├── login.dto.ts
│   │   │   │   ├── forgot-password.dto.ts
│   │   │   │   └── reset-password.dto.ts
│   │   │   ├── entities/
│   │   │   └── tests/
│   │   │       ├── auth.controller.spec.ts
│   │   │       └── auth.service.spec.ts
│   │   │
│   │   ├── users/                   # Manajemen pengguna
│   │   │   ├── users.module.ts
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-user.dto.ts
│   │   │   │   ├── update-user.dto.ts
│   │   │   │   └── change-password.dto.ts
│   │   │   └── tests/
│   │   │
│   │   ├── roles/                   # Role & Permission management
│   │   │   ├── roles.module.ts
│   │   │   ├── roles.controller.ts
│   │   │   ├── roles.service.ts
│   │   │   ├── dto/
│   │   │   └── tests/
│   │   │
│   │   ├── properties/              # Modul Properti
│   │   │   ├── properties.module.ts
│   │   │   ├── properties.controller.ts
│   │   │   ├── properties.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-property.dto.ts
│   │   │   │   ├── update-property.dto.ts
│   │   │   │   └── query-property.dto.ts
│   │   │   ├── entities/
│   │   │   └── tests/
│   │   │
│   │   ├── rooms/                   # Modul Kamar
│   │   │   ├── rooms.module.ts
│   │   │   ├── rooms.controller.ts
│   │   │   ├── rooms.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-room.dto.ts
│   │   │   │   ├── update-room.dto.ts
│   │   │   │   ├── import-room.dto.ts
│   │   │   │   └── change-status.dto.ts
│   │   │   └── tests/
│   │   │
│   │   ├── tenants/                 # Modul Penyewa
│   │   │   ├── tenants.module.ts
│   │   │   ├── tenants.controller.ts
│   │   │   ├── tenants.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-tenant.dto.ts
│   │   │   │   ├── update-tenant.dto.ts
│   │   │   │   ├── blacklist.dto.ts
│   │   │   │   └── query-tenant.dto.ts
│   │   │   └── tests/
│   │   │
│   │   ├── contracts/               # Modul Kontrak
│   │   │   ├── contracts.module.ts
│   │   │   ├── contracts.controller.ts
│   │   │   ├── contracts.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-contract.dto.ts
│   │   │   │   ├── renew-contract.dto.ts
│   │   │   │   ├── terminate-contract.dto.ts
│   │   │   │   └── sign-contract.dto.ts
│   │   │   ├── templates/
│   │   │   │   ├── contract-default.hbs
│   │   │   │   ├── contract-6months.hbs
│   │   │   │   └── contract-custom.hbs
│   │   │   ├── pdf-generator.ts
│   │   │   └── tests/
│   │   │
│   │   ├── invoices/                # Modul Tagihan
│   │   │   ├── invoices.module.ts
│   │   │   ├── invoices.controller.ts
│   │   │   ├── invoices.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-invoice.dto.ts
│   │   │   │   ├── generate-bulk.dto.ts
│   │   │   │   └── query-invoice.dto.ts
│   │   │   ├── cron/
│   │   │   │   └── generate-monthly.cron.ts
│   │   │   └── tests/
│   │   │
│   │   ├── payments/                # Modul Pembayaran
│   │   │   ├── payments.module.ts
│   │   │   ├── payments.controller.ts
│   │   │   ├── payments.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-payment.dto.ts
│   │   │   │   ├── verify-payment.dto.ts
│   │   │   │   └── gateway-callback.dto.ts
│   │   │   ├── gateways/
│   │   │   │   ├── payment-gateway.interface.ts
│   │   │   │   ├── midtrans.gateway.ts
│   │   │   │   └── xendit.gateway.ts
│   │   │   └── tests/
│   │   │
│   │   ├── bookings/                # Modul Booking
│   │   │   ├── bookings.module.ts
│   │   │   ├── bookings.controller.ts
│   │   │   ├── bookings.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-booking.dto.ts
│   │   │   │   ├── confirm-booking.dto.ts
│   │   │   │   └── cancel-booking.dto.ts
│   │   │   └── tests/
│   │   │
│   │   ├── notifications/           # Modul Notifikasi
│   │   │   ├── notifications.module.ts
│   │   │   ├── notifications.controller.ts
│   │   │   ├── notifications.service.ts
│   │   │   ├── channels/
│   │   │   │   ├── whatsapp.channel.ts
│   │   │   │   ├── email.channel.ts
│   │   │   │   ├── push.channel.ts
│   │   │   │   └── in-app.channel.ts
│   │   │   ├── templates/
│   │   │   │   ├── invoice-reminder.hbs
│   │   │   │   ├── payment-confirmed.hbs
│   │   │   │   ├── contract-expiring.hbs
│   │   │   │   └── booking-new.hbs
│   │   │   └── tests/
│   │   │
│   │   ├── subscriptions/           # Modul Subscription
│   │   │   ├── subscriptions.module.ts
│   │   │   ├── subscriptions.controller.ts
│   │   │   ├── subscriptions.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── select-plan.dto.ts
│   │   │   │   ├── upgrade-plan.dto.ts
│   │   │   │   └── apply-promo.dto.ts
│   │   │   ├── guards/
│   │   │   │   └── plan-limit.guard.ts
│   │   │   ├── cron/
│   │   │   │   ├── check-expired.cron.ts
│   │   │   │   └── invoice-subscription.cron.ts
│   │   │   └── tests/
│   │   │
│   │   ├── reports/                 # Modul Laporan
│   │   │   ├── reports.module.ts
│   │   │   ├── reports.controller.ts
│   │   │   ├── reports.service.ts
│   │   │   ├── generators/
│   │   │   │   ├── financial.report.ts
│   │   │   │   ├── occupancy.report.ts
│   │   │   │   ├── tax.report.ts
│   │   │   │   └── debt.report.ts
│   │   │   ├── dto/
│   │   │   │   ├── report-query.dto.ts
│   │   │   │   └── report-export.dto.ts
│   │   │   └── tests/
│   │   │
│   │   ├── uploads/                 # Modul Upload File
│   │   │   ├── uploads.module.ts
│   │   │   ├── uploads.controller.ts
│   │   │   ├── uploads.service.ts
│   │   │   ├── providers/
│   │   │   │   ├── storage.interface.ts
│   │   │   │   ├── s3.storage.ts
│   │   │   │   └── local.storage.ts
│   │   │   └── tests/
│   │   │
│   │   ├── complaints/              # Modul Keluhan
│   │   │   ├── complaints.module.ts
│   │   │   ├── complaints.controller.ts
│   │   │   ├── complaints.service.ts
│   │   │   ├── dto/
│   │   │   └── tests/
│   │   │
│   │   ├── support/                 # Modul Support Ticket
│   │   │   ├── support.module.ts
│   │   │   ├── support.controller.ts
│   │   │   ├── support.service.ts
│   │   │   ├── dto/
│   │   │   └── tests/
│   │   │
│   │   └── admin/                   # Modul Super Admin
│   │       ├── admin.module.ts
│   │       ├── admin.controller.ts
│   │       ├── admin.service.ts
│   │       ├── dto/
│   │       │   ├── manage-owner.dto.ts
│   │       │   ├── system-config.dto.ts
│   │       │   └── announcement.dto.ts
│   │       └── tests/
│   │
│   ├── core/                        # Core system
│   │   ├── database/
│   │   │   ├── database.module.ts
│   │   │   ├── database.service.ts
│   │   │   └── prisma-client.ts
│   │   ├── queue/
│   │   │   ├── queue.module.ts
│   │   │   ├── queue.service.ts
│   │   │   └── processors/
│   │   │       ├── notification.processor.ts
│   │   │       ├── email.processor.ts
│   │   │       └── invoice.processor.ts
│   │   ├── cache/
│   │   │   ├── cache.module.ts
│   │   │   └── cache.service.ts
│   │   └── logger/
│   │       ├── logger.module.ts
│   │       └── logger.service.ts
│   │
│   └── main.ts                      # Entry point
│
├── test/                            # E2E tests
│   ├── app.e2e-spec.ts
│   ├── auth.e2e-spec.ts
│   ├── jest-e2e.json
│   └── test-utils/
│       ├── setup.ts
│       ├── factory.ts
│       └── mock.ts
│
├── docker/                          # Docker configuration
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── .dockerignore
│
├── .env.example                     # Environment variables template
├── .eslintrc.js                     # ESLint configuration
├── .prettierrc                      # Prettier configuration
├── nest-cli.json                    # NestJS CLI config
├── package.json                     # Dependencies
├── tsconfig.json                    # TypeScript config
└── tsconfig.build.json              # TypeScript build config
```

---

## 3. Modular Architecture (Domain-Driven Design)

### 3.1 Module Dependency Graph

```mermaid
graph TD
    AUTH[AuthModule] --> USERS[UsersModule]
    AUTH --> ROLES[RolesModule]
    
    PROP[PropertiesModule] --> ROOM[RoomsModule]
    PROP --> ROOM_TYPES
    
    ROOM --> TENANTS[TenantsModule]
    ROOM --> BOOKINGS[BookingsModule]
    
    TENANTS --> CONTRACTS[ContractsModule]
    CONTRACTS --> INVOICES[InvoicesModule]
    
    INVOICES --> PAYMENTS[PaymentsModule]
    PAYMENTS --> REPORTS[ReportsModule]
    
    SUB[SubscriptionsModule] --> ALL[Guard: Limit Check on All Modules]
    
    NOTIF[NotificationsModule] --> QUEUE[Queue: Process & Send]
    
    ADMIN[AdminModule] --> ALL_MODULES
    
    UPLOADS[UploadsModule] --> S3[Storage Provider]
    
    COMPLAINTS[ComplaintsModule] --> TENANTS
    SUPPORT[SupportModule] --> USERS
```

### 3.2 Each Module Contains:

| Layer | File | Responsibility |
|-------|------|---------------|
| **Controller** | `*.controller.ts` | HTTP routing, request validation, response formatting |
| **Service** | `*.service.ts` | Business logic, data manipulation |
| **Module** | `*.module.ts` | DI configuration, imports/exports |
| **DTO** | `dto/*.dto.ts` | Request validation (class-validator) |
| **Entity** | `entities/*.entity.ts` | Response serialization |
| **Guard** | `guards/*.guard.ts` | Authorization checks |
| **Test** | `tests/*.spec.ts` | Unit tests |

### 3.3 Dependency Injection Rules

1. Module hanya boleh mengimpor module lain jika ada ketergantungan bisnis
2. Service layer tidak boleh langsung mengakses controller module lain
3. Database access hanya melalui PrismaService di core/database
4. Semua async task (notifikasi, email, generate PDF) via queue
5. Subscription guard diimplementasikan sebagai global guard

---

## 4. Environment Variables

```env
# App
NODE_ENV=development
PORT=3000
APP_NAME=KosCanggih
API_PREFIX=api/v1

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/koscanggih

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Storage (S3/MinIO)
STORAGE_ACCESS_KEY=minioadmin
STORAGE_SECRET_KEY=minioadmin
STORAGE_ENDPOINT=localhost:9000
STORAGE_BUCKET=koscanggih
STORAGE_REGION=ap-southeast-1

# Payment Gateway (Midtrans)
MIDTRANS_SERVER_KEY=your-server-key
MIDTRANS_CLIENT_KEY=your-client-key
MIDTRANS_IS_PRODUCTION=false

# WhatsApp Gateway
WA_API_KEY=your-wa-api-key
WA_SENDER_NUMBER=6281234567890

# Email (SMTP / SES)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email
SMTP_PASS=your-password
EMAIL_FROM=noreply@koscanggih.com

# Cron Jobs
CRON_GENERATE_INVOICE=0 0 25 * *
CRON_SUBSCRIPTION_CHECK=0 0 * * *
```

---

## 5. API Response Standard

```typescript
// Success Response
{
  "success": true,
  "message": "Data retrieved successfully",
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}

// Error Response
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Email already exists"
    }
  ],
  "statusCode": 400
}
```

---

> **Dokumen ini bersifat rahasia dan milik PT. KosCanggih Teknologi Indonesia.**  
> *Tidak untuk disebarluaskan tanpa izin tertulis.*
