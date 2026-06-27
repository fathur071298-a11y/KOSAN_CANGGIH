# Struktur Folder Frontend — React + Vite

> **Dokumen**: 09-struktur-folder-frontend.md  
> **Versi**: 1.0.0  
> **Status**: Final  

---

## 1. Arsitektur Umum

```
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── features/
│   ├── hooks/
│   ├── layouts/
│   ├── lib/
│   ├── pages/
│   ├── providers/
│   ├── routes/
│   ├── services/
│   ├── store/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env.example
├── .eslintrc.cjs
├── .prettierrc
├── index.html
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

**Teknologi Utama:**

| Teknologi | Versi | Kegunaan |
|-----------|-------|----------|
| React | 18.x | UI Library |
| TypeScript | 5.x | Bahasa |
| Vite | 5.x | Build tool |
| React Router | 6.x | Routing |
| Zustand | 4.x | State management |
| React Query (TanStack) | 5.x | Server state & caching |
| Axios | 1.x | HTTP client |
| Tailwind CSS | 3.x | Styling |
| Shadcn/ui | latest | UI Component library |
| React Hook Form | 7.x | Form management |
| Zod | 3.x | Validation schema |
| i18next | 23.x | Internationalization |
| React PDF | 7.x | PDF generation & preview |
| Vitest | 1.x | Unit testing |
| Playwright | latest | E2E testing |
| MSW | 2.x | Mock service worker |

---

## 2. Struktur Lengkap

### 2.1 Root Directory

```
frontend/
├── public/                              # Static files
│   ├── favicon.ico
│   ├── logo.svg
│   ├── og-image.png
│   ├── manifest.json
│   ├── robots.txt
│   └── service-worker.js
│
├── src/
│   ├── assets/                          # Images, fonts, icons
│   │   ├── images/
│   │   │   ├── logo.svg
│   │   │   ├── logo-white.svg
│   │   │   ├── empty-state.svg
│   │   │   ├── error-state.svg
│   │   │   └── illustrations/
│   │   │       ├── onboarding-1.svg
│   │   │       ├── onboarding-2.svg
│   │   │       └── onboarding-3.svg
│   │   ├── fonts/
│   │   │   └── inter/
│   │   └── icons/
│   │       ├── custom-icons.tsx
│   │       └── icon-mapping.ts
│   │
│   ├── components/                      # Shared UI components
│   │   ├── ui/                          # Base UI components (shadcn/ui)
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Table.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Avatar.tsx
│   │   │   ├── DropdownMenu.tsx
│   │   │   ├── Tabs.tsx
│   │   │   ├── Dialog.tsx
│   │   │   ├── Toast.tsx
│   │   │   ├── Skeleton.tsx
│   │   │   ├── Progress.tsx
│   │   │   ├── Tooltip.tsx
│   │   │   ├── DataTable.tsx
│   │   │   └── Calendar.tsx
│   │   │
│   │   ├── common/                      # Common business components
│   │   │   ├── Navbar.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Breadcrumb.tsx
│   │   │   ├── PageHeader.tsx
│   │   │   ├── Pagination.tsx
│   │   │   ├── SearchInput.tsx
│   │   │   ├── FilterPanel.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ErrorState.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── FileUpload.tsx
│   │   │   ├── ImageGallery.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   ├── StatCard.tsx
│   │   │   └── NotificationBell.tsx
│   │   │
│   │   └── forms/                       # Reusable form fields
│   │       ├── FormField.tsx
│   │       ├── FormSelect.tsx
│   │       ├── FormDatePicker.tsx
│   │       ├── FormTextarea.tsx
│   │       ├── FormFileUpload.tsx
│   │       └── FormSwitch.tsx
│   │
│   ├── features/                        # Feature-based modules
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   │   ├── LoginForm.tsx
│   │   │   │   ├── RegisterForm.tsx
│   │   │   │   ├── ForgotPasswordForm.tsx
│   │   │   │   ├── ResetPasswordForm.tsx
│   │   │   │   └── OtpVerification.tsx
│   │   │   ├── schemas/
│   │   │   │   ├── login.schema.ts
│   │   │   │   ├── register.schema.ts
│   │   │   │   └── forgot-password.schema.ts
│   │   │   └── types/
│   │   │       └── auth.types.ts
│   │   │
│   │   ├── dashboard/
│   │   │   ├── components/
│   │   │   │   ├── RevenueChart.tsx
│   │   │   │   ├── OccupancyChart.tsx
│   │   │   │   ├── PaymentStatusCard.tsx
│   │   │   │   ├── UpcomingInvoices.tsx
│   │   │   │   ├── RecentTenants.tsx
│   │   │   │   └── QuickActions.tsx
│   │   │   └── types/
│   │   │       └── dashboard.types.ts
│   │   │
│   │   ├── properties/
│   │   │   ├── components/
│   │   │   │   ├── PropertyCard.tsx
│   │   │   │   ├── PropertyForm.tsx
│   │   │   │   ├── PropertyList.tsx
│   │   │   │   ├── PropertyDetail.tsx
│   │   │   │   ├── PropertyPhotos.tsx
│   │   │   │   └── PropertyMap.tsx
│   │   │   ├── schemas/
│   │   │   │   └── property.schema.ts
│   │   │   └── types/
│   │   │       └── property.types.ts
│   │   │
│   │   ├── rooms/
│   │   │   ├── components/
│   │   │   │   ├── RoomGrid.tsx
│   │   │   │   ├── RoomCard.tsx
│   │   │   │   ├── RoomForm.tsx
│   │   │   │   ├── RoomDetail.tsx
│   │   │   │   ├── RoomStatusBadge.tsx
│   │   │   │   ├── RoomImportModal.tsx
│   │   │   │   └── RoomMapView.tsx
│   │   │   ├── schemas/
│   │   │   │   └── room.schema.ts
│   │   │   └── types/
│   │   │       └── room.types.ts
│   │   │
│   │   ├── tenants/
│   │   │   ├── components/
│   │   │   │   ├── TenantList.tsx
│   │   │   │   ├── TenantCard.tsx
│   │   │   │   ├── TenantForm.tsx
│   │   │   │   ├── TenantDetail.tsx
│   │   │   │   ├── TenantHistory.tsx
│   │   │   │   ├── TenantExportModal.tsx
│   │   │   │   └── BlacklistModal.tsx
│   │   │   ├── schemas/
│   │   │   │   └── tenant.schema.ts
│   │   │   └── types/
│   │   │       └── tenant.types.ts
│   │   │
│   │   ├── contracts/
│   │   │   ├── components/
│   │   │   │   ├── ContractList.tsx
│   │   │   │   ├── ContractForm.tsx
│   │   │   │   ├── ContractDetail.tsx
│   │   │   │   ├── ContractPdf.tsx
│   │   │   │   ├── ContractRenewModal.tsx
│   │   │   │   ├── ContractSignModal.tsx
│   │   │   │   └── ContractTermEditor.tsx
│   │   │   ├── schemas/
│   │   │   │   └── contract.schema.ts
│   │   │   └── types/
│   │   │       └── contract.types.ts
│   │   │
│   │   ├── payments/
│   │   │   ├── components/
│   │   │   │   ├── InvoiceList.tsx
│   │   │   │   ├── InvoiceDetail.tsx
│   │   │   │   ├── InvoicePdf.tsx
│   │   │   │   ├── PaymentForm.tsx
│   │   │   │   ├── PaymentHistory.tsx
│   │   │   │   ├── PaymentProofUpload.tsx
│   │   │   │   └── PaymentMethodSelector.tsx
│   │   │   ├── schemas/
│   │   │   │   └── payment.schema.ts
│   │   │   └── types/
│   │   │       └── payment.types.ts
│   │   │
│   │   ├── bookings/
│   │   │   ├── components/
│   │   │   │   ├── BookingList.tsx
│   │   │   │   ├── BookingForm.tsx
│   │   │   │   ├── BookingDetail.tsx
│   │   │   │   └── BookingConfirmModal.tsx
│   │   │   └── types/
│   │   │       └── booking.types.ts
│   │   │
│   │   ├── reports/
│   │   │   ├── components/
│   │   │   │   ├── FinancialReport.tsx
│   │   │   │   ├── OccupancyReport.tsx
│   │   │   │   ├── DebtReport.tsx
│   │   │   │   ├── TaxReport.tsx
│   │   │   │   ├── ReportChart.tsx
│   │   │   │   └── ReportExportModal.tsx
│   │   │   └── types/
│   │   │       └── report.types.ts
│   │   │
│   │   ├── subscription/
│   │   │   ├── components/
│   │   │   │   ├── PlanSelector.tsx
│   │   │   │   ├── PlanCard.tsx
│   │   │   │   ├── BillingHistory.tsx
│   │   │   │   ├── UpgradeModal.tsx
│   │   │   │   └── PromoCodeInput.tsx
│   │   │   └── types/
│   │   │       └── subscription.types.ts
│   │   │
│   │   ├── profile/
│   │   │   ├── components/
│   │   │   │   ├── ProfileForm.tsx
│   │   │   │   ├── ChangePasswordForm.tsx
│   │   │   │   └── TwoFactorSetup.tsx
│   │   │   └── types/
│   │   │       └── profile.types.ts
│   │   │
│   │   ├── admin/                    # Super Admin features
│   │   │   ├── components/
│   │   │   │   ├── OwnerList.tsx
│   │   │   │   ├── OwnerDetail.tsx
│   │   │   │   ├── PlatformStats.tsx
│   │   │   │   ├── ServerHealth.tsx
│   │   │   │   ├── SystemConfig.tsx
│   │   │   │   ├── TicketList.tsx
│   │   │   │   └── TicketDetail.tsx
│   │   │   └── types/
│   │   │       └── admin.types.ts
│   │   │
│   │   ├── complaints/
│   │   │   ├── components/
│   │   │   │   ├── ComplaintList.tsx
│   │   │   │   ├── ComplaintForm.tsx
│   │   │   │   ├── ComplaintDetail.tsx
│   │   │   │   └── ComplaintChat.tsx
│   │   │   └── types/
│   │   │       └── complaint.types.ts
│   │   │
│   │   └── support/
│   │       ├── components/
│   │       │   ├── TicketList.tsx
│   │       │   ├── TicketForm.tsx
│   │       │   ├── TicketDetail.tsx
│   │       │   └── TicketChat.tsx
│   │       └── types/
│   │           └── support.types.ts
│   │
│   ├── hooks/                           # Custom hooks
│   │   ├── useAuth.ts
│   │   ├── useDebounce.ts
│   │   ├── usePagination.ts
│   │   ├── useMediaQuery.ts
│   │   ├── useLocalStorage.ts
│   │   ├── usePermission.ts
│   │   ├── useSubscriptionLimit.ts
│   │   ├── useNotification.ts
│   │   ├── useFileUpload.ts
│   │   └── useIntersectionObserver.ts
│   │
│   ├── layouts/                         # Page layouts
│   │   ├── AuthLayout.tsx              # Layout for login/register
│   │   ├── DashboardLayout.tsx         # Main app layout with sidebar
│   │   ├── PublicLayout.tsx            # Layout for public pages
│   │   ├── TenantLayout.tsx            # Layout for tenant portal
│   │   └── AdminLayout.tsx             # Layout for super admin
│   │
│   ├── lib/                             # Third-party library configs
│   │   ├── axios.ts                    # Axios instance with interceptors
│   │   ├── query-client.ts             # React Query client config
│   │   ├── i18n.ts                     # i18next configuration
│   │   ├── utils.ts                    # Utility functions (cn, format, etc)
│   │   └── constants.ts                # App constants
│   │
│   ├── pages/                           # Page components (1-to-1 routes)
│   │   ├── auth/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── ForgotPasswordPage.tsx
│   │   │   ├── ResetPasswordPage.tsx
│   │   │   └── OtpVerificationPage.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── OwnerDashboardPage.tsx
│   │   │   ├── TenantDashboardPage.tsx
│   │   │   └── AdminDashboardPage.tsx
│   │   │
│   │   ├── properties/
│   │   │   ├── PropertyListPage.tsx
│   │   │   ├── PropertyCreatePage.tsx
│   │   │   ├── PropertyEditPage.tsx
│   │   │   └── PropertyDetailPage.tsx
│   │   │
│   │   ├── rooms/
│   │   │   ├── RoomListPage.tsx
│   │   │   ├── RoomCreatePage.tsx
│   │   │   ├── RoomEditPage.tsx
│   │   │   └── RoomDetailPage.tsx
│   │   │
│   │   ├── tenants/
│   │   │   ├── TenantListPage.tsx
│   │   │   ├── TenantCreatePage.tsx
│   │   │   ├── TenantEditPage.tsx
│   │   │   └── TenantDetailPage.tsx
│   │   │
│   │   ├── contracts/
│   │   │   ├── ContractListPage.tsx
│   │   │   ├── ContractCreatePage.tsx
│   │   │   ├── ContractDetailPage.tsx
│   │   │   └── ContractPreviewPage.tsx
│   │   │
│   │   ├── payments/
│   │   │   ├── InvoiceListPage.tsx
│   │   │   ├── InvoiceDetailPage.tsx
│   │   │   ├── PaymentCreatePage.tsx
│   │   │   └── PaymentHistoryPage.tsx
│   │   │
│   │   ├── bookings/
│   │   │   ├── BookingListPage.tsx
│   │   │   ├── BookingCreatePage.tsx
│   │   │   └── BookingDetailPage.tsx
│   │   │
│   │   ├── reports/
│   │   │   ├── FinancialReportPage.tsx
│   │   │   ├── OccupancyReportPage.tsx
│   │   │   ├── DebtReportPage.tsx
│   │   │   └── TaxReportPage.tsx
│   │   │
│   │   ├── subscription/
│   │   │   ├── PlanSelectPage.tsx
│   │   │   ├── BillingPage.tsx
│   │   │   └── UpgradePage.tsx
│   │   │
│   │   ├── profile/
│   │   │   ├── ProfilePage.tsx
│   │   │   └── SecurityPage.tsx
│   │   │
│   │   ├── admin/
│   │   │   ├── OwnerManagementPage.tsx
│   │   │   ├── OwnerDetailPage.tsx
│   │   │   ├── PlatformStatsPage.tsx
│   │   │   ├── SystemConfigPage.tsx
│   │   │   └── SupportPage.tsx
│   │   │
│   │   ├── complaints/
│   │   │   ├── ComplaintListPage.tsx
│   │   │   └── ComplaintCreatePage.tsx
│   │   │
│   │   ├── public/                      # Public pages (no auth)
│   │   │   ├── LandingPage.tsx
│   │   │   ├── SearchKostPage.tsx
│   │   │   ├── PropertyPublicPage.tsx
│   │   │   └── BookingFormPage.tsx
│   │   │
│   │   └── errors/
│   │       ├── NotFoundPage.tsx
│   │       ├── ForbiddenPage.tsx
│   │       └── ServerErrorPage.tsx
│   │
│   ├── providers/                       # React context providers
│   │   ├── AuthProvider.tsx
│   │   ├── ThemeProvider.tsx
│   │   ├── QueryProvider.tsx
│   │   └── NotificationProvider.tsx
│   │
│   ├── routes/                          # Route configuration
│   │   ├── index.tsx                   # Main router
│   │   ├── private-routes.tsx          # Protected routes wrapper
│   │   ├── public-routes.tsx           # Public routes wrapper
│   │   ├── role-based-routes.tsx       # Role-specific routing
│   │   └── route-paths.ts             # Route path constants
│   │
│   ├── services/                        # API service layer
│   │   ├── auth.service.ts
│   │   ├── property.service.ts
│   │   ├── room.service.ts
│   │   ├── tenant.service.ts
│   │   ├── contract.service.ts
│   │   ├── payment.service.ts
│   │   ├── invoice.service.ts
│   │   ├── booking.service.ts
│   │   ├── report.service.ts
│   │   ├── subscription.service.ts
│   │   ├── notification.service.ts
│   │   ├── upload.service.ts
│   │   ├── admin.service.ts
│   │   ├── complaint.service.ts
│   │   └── support.service.ts
│   │
│   ├── store/                           # Zustand state stores
│   │   ├── auth.store.ts               # Auth state (user, token, role)
│   │   ├── ui.store.ts                 # UI state (sidebar, theme)
│   │   ├── property.store.ts           # Active property context
│   │   └── notification.store.ts       # Notification state
│   │
│   ├── types/                           # Global TypeScript types
│   │   ├── api.ts                      # API response types
│   │   ├── common.ts                   # Common shared types
│   │   ├── user.ts
│   │   ├── property.ts
│   │   ├── room.ts
│   │   ├── tenant.ts
│   │   ├── contract.ts
│   │   └── payment.ts
│   │
│   ├── utils/                           # Utility functions
│   │   ├── format.ts                   # Currency, date, number formatters
│   │   ├── validation.ts               # Custom validators
│   │   ├── permission.ts               # Permission checker
│   │   ├── storage.ts                  # Local/session storage helpers
│   │   └── error-handler.ts            # Error message mapper
│   │
│   ├── App.tsx                          # Root component with providers
│   ├── main.tsx                         # Entry point
│   └── vite-env.d.ts                    # Vite environment types
│
├── .env.example                         # Environment variables
├── .eslintrc.cjs                        # ESLint configuration
├── .prettierrc                          # Prettier configuration
├── index.html                           # HTML entry point
├── package.json                         # Dependencies
├── tailwind.config.ts                   # Tailwind CSS configuration
├── tsconfig.json                        # TypeScript config
├── tsconfig.node.json                   # TypeScript config for node
├── vite.config.ts                       # Vite configuration
└── vitest.config.ts                     # Vitest configuration
```

---

## 3. Routing Structure

```
/                           → Landing Page (Public)
/auth/
  /login                    → Login Page (Public)
  /register                 → Register Page (Public)
  /forgot-password          → Forgot Password (Public)
  /reset-password/:token    → Reset Password (Public)

/dashboard                  → Owner Dashboard (Auth: Owner/Admin)
/properties
  /                         → Property List (Auth)
  /create                   → Create Property (Auth)
  /:id                      → Property Detail (Auth)
  /:id/edit                 → Edit Property (Auth)
/rooms
  /:propertyId              → Room List (Auth)
  /:propertyId/create       → Create Room (Auth)
  /:propertyId/:id/edit     → Edit Room (Auth)
/tenants
  /                         → Tenant List (Auth)
  /create                   → Create Tenant (Auth)
  /:id                      → Tenant Detail (Auth)
/contracts
  /                         → Contract List (Auth)
  /create                   → Create Contract (Auth)
  /:id                      → Contract Detail (Auth)
  /:id/preview              → Contract PDF Preview (Auth)
/payments
  /invoices                 → Invoice List (Auth)
  /invoices/:id             → Invoice Detail (Auth)
  /create                   → Create Payment (Auth)
/bookings
  /                         → Booking List (Auth)
  /pending                  → Pending Bookings (Auth)
/reports
  /financial                → Financial Report (Auth)
  /occupancy                → Occupancy Report (Auth)
  /debt                     → Debt Report (Auth)
  /tax                      → Tax Report (Auth)
/subscription
  /plans                    → Plan Selection (Auth)
  /billing                  → Billing History (Auth)
  /upgrade                  → Upgrade Plan (Auth)
/profile
  /                         → Profile Settings (Auth)
  /security                 → Security Settings (Auth)

/admin                      → Admin Dashboard (Auth: Super Admin)
  /owners                   → Owner Management
  /owners/:id               → Owner Detail
  /stats                    → Platform Statistics
  /config                   → System Configuration
  /support                  → Support Tickets

/tenant                     → Tenant Portal (Auth: Tenant)
  /dashboard                → Tenant Dashboard
  /invoices                 → My Invoices
  /contracts                → My Contracts
  /complaints               → My Complaints
  /profile                  → My Profile

/public
  /cari-kost                → Search Kost (Public)
  /kost/:slug               → Property Detail Public (Public)
  /booking/:roomId          → Booking Form (Public)
```

---

## 4. Data Flow Architecture

```mermaid
graph TD
    UI[React Component] -->|User Interaction| Hooks[Custom Hooks]
    Hooks -->|Fetch/Mutate| Service[Service Layer]
    Service -->|Axios Request| API[Backend API]
    API -->|Response| Service
    Service -->|Cache/State| Query[React Query Cache]
    Query -->|Re-render| UI
    
    Store[Zustand Store] -->|Global State| UI
    
    Service -->|Error| ErrorHandler[Error Handler]
    ErrorHandler -->|Toast/Notification| UI
    
    Service -->|Auth Check| AuthStore[Auth Store]
    AuthStore -->|Token + User| Service
```

---

## 5. Component Composition

### 5.1 Page Component Pattern

```typescript
// Example: RoomListPage.tsx
function RoomListPage() {
  const { propertyId } = useParams()
  const property = useProperty(propertyId)
  const rooms = useRooms(propertyId)
  const roomMutations = useRoomMutations()

  return (
    <DashboardLayout>
      <PageHeader title="Daftar Kamar" actions={<AddRoomButton />} />
      <FilterPanel filters={roomFilters} />
      <RoomGrid rooms={rooms.data} onStatusChange={handleStatus} />
      <Pagination meta={rooms.meta} />
    </DashboardLayout>
  )
}
```

### 5.2 State Management Decision

| State Type | Solution | Contoh |
|------------|----------|--------|
| Server State | React Query | Data kamar, tenant, invoice |
| Global UI State | Zustand | Sidebar open, theme, notifications |
| Auth State | Zustand + Context | User info, token, role |
| Form State | React Hook Form | Form create/edit |
| URL State | React Router | Query params, params, hash |
| Local State | useState | Modal open, selected item |

---

> **Dokumen ini bersifat rahasia dan milik PT. KosCanggih Teknologi Indonesia.**  
> *Tidak untuk disebarluaskan tanpa izin tertulis.*
