# UI Design System — SaaS Manajemen Kost

> **Dokumen**: 11-ui-design-system.md  
> **Versi**: 1.0.0  
> **Status**: Final  

---

## 1. Design Tokens

### 1.1 Brand Identity

| Token | Value | Preview |
|-------|-------|---------|
| Nama Brand | **KosCanggih** | — |
| Tagline | *"Kelola Kost Jadi Canggih"* | — |
| Font Utama | **Inter** (sans-serif) | — |
| Font Monospace | **JetBrains Mono** | — |

### 1.2 Color Palette

#### Primary Colors

| Token | Hex | Tailwind | Penggunaan |
|-------|-----|----------|------------|
| Primary 50 | `#f0fdf4` | `green-50` | Background ringan |
| Primary 100 | `#dcfce7` | `green-100` | Hover ringan |
| Primary 200 | `#bbf7d0` | `green-200` | Border ringan |
| Primary 300 | `#86efac` | `green-300` | — |
| Primary 400 | `#4ade80` | `green-400` | — |
| Primary 500 | `#22c55e` | `green-500` | **Primary Default** |
| Primary 600 | `#16a34a` | `green-600` | Hover state |
| Primary 700 | `#15803d` | `green-700` | Active state |
| Primary 800 | `#166534` | `green-800` | Text on light |
| Primary 900 | `#14532d` | `green-900` | Text on light |

#### Neutral Colors

| Token | Hex | Tailwind | Penggunaan |
|-------|-----|----------|------------|
| White | `#ffffff` | `white` | Background utama |
| Gray 50 | `#f9fafb` | `gray-50` | Background card |
| Gray 100 | `#f3f4f6` | `gray-100` | Background input |
| Gray 200 | `#e5e7eb` | `gray-200` | Border default |
| Gray 300 | `#d1d5db` | `gray-300` | Border muted |
| Gray 400 | `#9ca3af` | `gray-400` | Placeholder text |
| Gray 500 | `#6b7280` | `gray-500` | Text muted |
| Gray 600 | `#4b5563` | `gray-600` | Text secondary |
| Gray 700 | `#374151` | `gray-700` | Text body |
| Gray 800 | `#1f2937` | `gray-800` | Text heading |
| Gray 900 | `#111827` | `gray-900` | Text dark |
| Black | `#000000` | `black` | Overlays |

#### Semantic Colors

| Token | Hex | Tailwind | Penggunaan |
|-------|-----|----------|------------|
| Success | `#22c55e` | `green-500` | Status aktif, lunas |
| Warning | `#f59e0b` | `amber-500` | Peringatan, overdue ringan |
| Danger | `#ef4444` | `red-500` | Error, overdue parah |
| Info | `#3b82f6` | `blue-500` | Informasi, maintenance |
| Purple | `#8b5cf6` | `violet-500` | Premium/VIP badge |

### 1.3 Typography

| Token | Size | Line Height | Weight | Penggunaan |
|-------|------|-------------|--------|------------|
| `text-xs` | 12px | 16px | 400 | Caption, metadata |
| `text-sm` | 14px | 20px | 400 | Body small, helper |
| `text-base` | 16px | 24px | 400 | Body text default |
| `text-lg` | 18px | 28px | 500 | Body large |
| `text-xl` | 20px | 28px | 600 | Section heading |
| `text-2xl` | 24px | 32px | 700 | Page heading |
| `text-3xl` | 30px | 36px | 700 | Major heading |
| `text-4xl` | 36px | 44px | 800 | Hero / Landing |
| `text-5xl` | 48px | 56px | 800 | Hero large |

### 1.4 Spacing Scale

| Token | Value | Contoh |
|-------|-------|--------|
| `space-0` | 0px | — |
| `space-1` | 4px | Gap kecil antar elemen |
| `space-2` | 8px | Padding button, gap form |
| `space-3` | 12px | Padding card, gap section |
| `space-4` | 16px | Padding container, margin |
| `space-5` | 20px | Margin section |
| `space-6` | 24px | Padding page |
| `space-8` | 32px | Margin large section |
| `space-10` | 40px | Padding hero |
| `space-12` | 48px | Section separator |

### 1.5 Border Radius

| Token | Value | Penggunaan |
|-------|-------|------------|
| `rounded-none` | 0px | — |
| `rounded-sm` | 2px | Badge, tag |
| `rounded` | 4px | Input, button default |
| `rounded-md` | 6px | Card, modal |
| `rounded-lg` | 8px | Dialog, dropdown |
| `rounded-xl` | 12px | Large card, profile |
| `rounded-2xl` | 16px | Landing page cards |
| `rounded-full` | 999px | Avatar, pill button |

### 1.6 Shadows

| Token | Value | Penggunaan |
|-------|-------|------------|
| `shadow-sm` | `0 1px 2px 0 rgb(0 0 0 / 0.05)` | Card subtle |
| `shadow` | `0 1px 3px 0 rgb(0 0 0 / 0.1)` | Card default |
| `shadow-md` | `0 4px 6px -1px rgb(0 0 0 / 0.1)` | Dropdown, popover |
| `shadow-lg` | `0 10px 15px -3px rgb(0 0 0 / 0.1)` | Modal, drawer |
| `shadow-xl` | `0 20px 25px -5px rgb(0 0 0 / 0.1)` | Dialog besar |

---

## 2. Component Design

### 2.1 Button System

```typescript
// Variants
<Button variant="primary" />      // Solid green (Primary 500)
<Button variant="secondary" />    // Outline gray
<Button variant="ghost" />        // No border, subtle hover
<Button variant="danger" />       // Red (Danger 500)
<Button variant="link" />         // Text only, blue

// Sizes
<Button size="sm" />              // h-8 px-3 text-sm
<Button size="md" />              // h-10 px-4 text-base (default)
<Button size="lg" />              // h-12 px-6 text-lg

// States
<Button loading />                // Show spinner, disable click
<Button disabled />               // Opacity 50%, no hover
<Button icon />                   // Icon only (square)
<Button iconLeft />               // Icon + text
```

### 2.2 Form Elements

```typescript
// Input Variants
<Input />                        // Default style
<Input error="Required" />       // Error state (red border + message)
<Input disabled />               // Disabled (gray bg)
<Input prefix="Rp" />            // With prefix text
<Input suffix="m²" />            // With suffix text

// Select
<Select>
  <option>Option 1</option>      // Native select with custom style
</Select>

// Textarea
<Textarea rows={4} />            // Auto-resize textarea

// Checkbox & Radio
<Checkbox label="Setuju" />
<Radio name="gender" value="PRIA" />

// Date Picker
<DatePicker />                   // Custom date picker component

// File Upload
<FileUpload
  accept="image/*"
  maxFiles={5}
  maxSize={5 * 1024 * 1024}     // 5MB
  onUpload={handleUpload}
/>
```

### 2.3 Data Display

```typescript
// Table
<DataTable
  columns={columns}
  data={data}
  loading={isLoading}
  sortable
  pagination={{
    page: 1,
    limit: 10,
    total: 100,
    onPageChange: setPage
  }}
/>

// Card
<Card>
  <CardHeader title="Title" action={<Button />} />
  <CardContent>Content here</CardContent>
  <CardFooter>Footer actions</CardFooter>
</Card>

// Status Badge
<StatusBadge status="ACTIVE" />       // Green — ACTIVE
<StatusBadge status="UNPAID" />       // Amber — UNPAID
<StatusBadge status="OVERDUE" />      // Red — OVERDUE
<StatusBadge status="MAINTENANCE" />  // Blue — MAINTENANCE

// Stat Card
<StatCard
  title="Total Kamar"
  value="50"
  change="+5"
  changeType="increase"
  icon={BuildingIcon}
/>
```

### 2.4 Feedback Components

```typescript
// Toast / Notification
<Toast type="success" message="Data berhasil disimpan" />
<Toast type="error" message="Gagal menyimpan data" />
<Toast type="warning" message="Koneksi tidak stabil" />
<Toast type="info" message="Pembaruan tersedia" />

// Modal / Dialog
<Modal open={isOpen} onClose={handleClose}>
  <ModalHeader title="Konfirmasi" />
  <ModalBody>Apakah Anda yakin?</ModalBody>
  <ModalFooter>
    <Button variant="secondary">Batal</Button>
    <Button variant="danger">Ya, Hapus</Button>
  </ModalFooter>
</Modal>

// Confirm Dialog
<ConfirmDialog
  title="Hapus Kamar?"
  description="Data kamar akan dihapus. Lanjutkan?"
  confirmLabel="Hapus"
  cancelLabel="Batal"
  variant="danger"
  onConfirm={handleDelete}
/>

// Empty State
<EmptyState
  icon={SearchIcon}
  title="Belum ada kamar"
  description="Tambahkan kamar pertama Anda"
  action={<Button>+ Tambah Kamar</Button>}
/>

// Loading State
<Skeleton className="h-4 w-full" />        // Text loading
<Skeleton className="h-32 w-full" />       // Card loading
<LoadingSpinner size="md" />               // Spinner

// Error State
<ErrorState
  message="Gagal memuat data"
  onRetry={refetch}
/>
```

### 2.5 Navigation Components

```typescript
// Sidebar
<Sidebar>
  <SidebarHeader logo={Logo} />
  <SidebarNav>
    <SidebarItem icon={DashboardIcon} label="Dashboard" href="/dashboard" active />
    <SidebarItem icon={BuildingIcon} label="Properti" href="/properties" />
    <SidebarItem icon={DoorIcon} label="Kamar" href="/rooms" />
    <SidebarItem icon={UsersIcon} label="Penyewa" href="/tenants" />
    <SidebarGroup title="Lainnya">
      <SidebarItem icon={ReportIcon} label="Laporan" href="/reports" />
      <SidebarItem icon={SettingsIcon} label="Pengaturan" href="/settings" />
    </SidebarGroup>
  </SidebarNav>
  <SidebarFooter>
    <UserAvatar user={user} />
  </SidebarFooter>
</Sidebar>

// Navbar
<Navbar>
  <Breadcrumb items={["Dashboard", "Properti", "Detail"]} />
  <NavbarActions>
    <NotificationBell count={5} />
    <UserDropdown user={user} />
  </NavbarActions>
</Navbar>

// Tabs
<Tabs defaultValue="rooms">
  <TabsList>
    <TabsTrigger value="rooms">Kamar</TabsTrigger>
    <TabsTrigger value="tenants">Penyewa</TabsTrigger>
    <TabsTrigger value="invoices">Tagihan</TabsTrigger>
  </TabsList>
  <TabsContent value="rooms">...</TabsContent>
</Tabs>
```

---

## 3. Layout System

### 3.1 Layout Types

```mermaid
graph TD
    subgraph "Dashboard Layout (Main)"
        S[Sidebar 240px] -- Fixed --> M[Main Content]
        N[Navbar 64px] -- Fixed --> M
        M --> P[Page Content]
    end
    
    subgraph "Auth Layout"
        C[Centered Card\nmax-w-md] --> F[Form Content]
    end
    
    subgraph "Public Layout"
        H[Header] --> P2[Page Content]
        P2 --> F2[Footer]
    end
    
    subgraph "Tenant Portal Layout"
        S2[Simple Sidebar] --> M2[Main Content]
        N2[Minimal Navbar] --> M2
    end
```

### 3.2 Dashboard Layout

```
┌─────────┬──────────────────────────────────────┐
│         │  Navbar (64px)                       │
│         │  Logo | Breadcrumb | Notif | Avatar  │
│ Sidebar ├──────────────────────────────────────┤
│ (240px) │                                      │
│         │  Page Content                        │
│  Logo   │  ┌──────────────────────────────┐    │
│         │  │ Page Header + Actions        │    │
│  Nav    │  ├──────────────────────────────┤    │
│         │  │                              │    │
│  Items  │  │  Content Area                │    │
│         │  │  (flex, responsive)          │    │
│         │  │                              │    │
│         │  └──────────────────────────────┘    │
│         │                                      │
└─────────┴──────────────────────────────────────┘
```

### 3.3 Responsive Breakpoints

| Breakpoint | Width | Target |
|------------|-------|--------|
| `sm` | ≥640px | Mobile landscape |
| `md` | ≥768px | Tablet |
| `lg` | ≥1024px | Desktop small |
| `xl` | ≥1280px | Desktop |
| `2xl` | ≥1536px | Large desktop |

**Sidebar Behavior:**
- `< lg`: Sidebar hidden, hamburger menu
- `≥ lg`: Sidebar visible, collapsible
- `≥ xl`: Sidebar expanded, no collapse

---

## 4. Page Templates

### 4.1 List Page (CRUD Table)

```
┌─────────────────────────────────────────────┐
│  Page Title                    [+ Tambah]   │
│  ─────────────────────────────────────────── │
│  Search...          [Filter] [Sort] [Export] │
│  ┌──────────────────────────────────────────┐│
│  │ # │ Name    │ Status   │ Actions         ││
│  ├──────────────────────────────────────────┤│
│  │ 1 │ Kamar A │ Tersedia │ [Edit] [Hapus] ││
│  │ 2 │ Kamar B │ Terisi   │ [Edit] [Hapus] ││
│  └──────────────────────────────────────────┘│
│  Showing 1-10 of 50    < 1 2 3 ... 5 >       │
└─────────────────────────────────────────────┘
```

### 4.2 Detail Page

```
┌─────────────────────────────────────────────┐
│  ← Kembali         Detail Properti [Edit]   │
│  ─────────────────────────────────────────── │
│  ┌───┬─────────────────────────────────────┐│
│  │   │ Nama: Kost Mawar Indah              ││
│  │ F │ Tipe: Putri                         ││
│  │ o │ Alamat: Jl. Mawar No. 123, Bandung  ││
│  │ t │ Fasilitas: WiFi, AC, Parkir, CCTV   ││
│  │ o │ Status: Aktif                       ││
│  └───┴─────────────────────────────────────┘│
│                                             │
│  [Kamar] [Penyewa] [Tagihan] [Kontrak]     │
│  ┌─────────────────────────────────────────┐│
│  │ Tab Content                             ││
│  └─────────────────────────────────────────┘│
└─────────────────────────────────────────────┘
```

### 4.3 Form Page (Create/Edit)

```
┌─────────────────────────────────────────────┐
│  ← Kembali         Tambah Kamar Baru       │
│  ─────────────────────────────────────────── │
│  ┌─────────────────────────────────────────┐│
│  │ Informasi Kamar                         ││
│  │ ──────────────────────────────────────  ││
│  │ Nomor Kamar      [______]              ││
│  │ Lantai           [v Lantai 1]          ││
│  │ Tipe Kamar       [v Standar]           ││
│  │ Harga/Bulan      [Rp ________]         ││
│  │ Fasilitas        [☐ AC] [☐ K. Mandi]  ││
│  │ Ukuran           [_______] m²          ││
│  └─────────────────────────────────────────┘│
│                                             │
│  ┌─────────────────────────────────────────┐│
│  │ Foto Kamar                              ││
│  │ + Upload Foto (max 5)                   ││
│  └─────────────────────────────────────────┘│
│                                             │
│  [Batal]                        [Simpan]   │
└─────────────────────────────────────────────┘
```

---

## 5. Iconography

| Icon Name | Component | Penggunaan |
|-----------|-----------|------------|
| `DashboardIcon` | `<LayoutDashboard />` | Menu Dashboard |
| `BuildingIcon` | `<Building2 />` | Menu Properti |
| `DoorIcon` | `<DoorOpen />` | Menu Kamar |
| `UsersIcon` | `<Users />` | Menu Penyewa |
| `FileTextIcon` | `<FileText />` | Menu Kontrak |
| `ReceiptIcon` | `<Receipt />` | Menu Tagihan |
| `WalletIcon` | `<Wallet />` | Menu Pembayaran |
| `CalendarIcon` | `<CalendarCheck />` | Menu Booking |
| `ChartIcon` | `<BarChart3 />` | Menu Laporan |
| `SettingsIcon` | `<Settings />` | Menu Pengaturan |
| `BellIcon` | `<Bell />` | Notifikasi |
| `SearchIcon` | `<Search />` | Pencarian |
| `PlusIcon` | `<Plus />` | Tambah |
| `EditIcon` | `<Pencil />` | Edit |
| `TrashIcon` | `<Trash2 />` | Hapus |

---

## 6. Accessibility (a11y)

| Aspek | Implementasi |
|-------|-------------|
| **Keyboard Navigation** | All interactive elements focusable, Tab order logical |
| **Focus Ring** | Visible `ring-2 ring-primary-500` on focus |
| **Screen Reader** | aria-label, aria-describedby, role attributes |
| **Color Contrast** | Minimum 4.5:1 for normal text, 3:1 for large text |
| **Touch Targets** | Minimum 44×44px for mobile |
| **Reduced Motion** | Respect `prefers-reduced-motion` |
| **Form Labels** | All inputs have associated labels |
| **Error Announcement** | aria-live="polite" for form errors |

---

## 7. Dark Mode (Optional — Future)

```css
/* Tailwind dark mode class strategy */
:root.dark {
  --bg-primary: #1a1a2e;
  --bg-secondary: #16213e;
  --bg-card: #0f3460;
  --text-primary: #e8e8e8;
  --text-secondary: #a0a0a0;
  --border-color: #2a2a4a;
}
```

---

> **Dokumen ini bersifat rahasia dan milik PT. KosCanggih Teknologi Indonesia.**  
> *Tidak untuk disebarluaskan tanpa izin tertulis.*
