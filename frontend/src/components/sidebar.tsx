import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Building2, DoorOpen, Users, CalendarCheck,
  FileText, Receipt, CreditCard, Wallet, BarChart3, Bell,
  Settings, Crown, ChevronDown, Home, LogOut, Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSidebarStore } from '@/stores/sidebar-store';
import { useAuthStore } from '@/stores/auth-store';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  {
    icon: Building2, label: 'Properti', path: '/dashboard/properties',
    children: [
      { label: 'Semua Properti', path: '/dashboard/properties' },
      { label: 'Tambah Properti', path: '/dashboard/properties/new' },
    ],
  },
  {
    icon: DoorOpen, label: 'Kamar', path: '/dashboard/rooms',
    children: [
      { label: 'Semua Kamar', path: '/dashboard/rooms' },
      { label: 'Tambah Kamar', path: '/dashboard/rooms/new' },
    ],
  },
  { icon: Users, label: 'Penyewa', path: '/dashboard/residents' },
  { icon: CalendarCheck, label: 'Booking', path: '/dashboard/bookings' },
  { icon: FileText, label: 'Kontrak', path: '/dashboard/contracts' },
  { icon: Receipt, label: 'Tagihan', path: '/dashboard/invoices' },
  { icon: CreditCard, label: 'Pembayaran', path: '/dashboard/payments' },
  { icon: Wallet, label: 'Pengeluaran', path: '/dashboard/expenses' },
  { icon: BarChart3, label: 'Laporan', path: '/dashboard/reports' },
  { icon: Bell, label: 'Notifikasi', path: '/dashboard/notifications' },
  { icon: Settings, label: 'Pengaturan', path: '/dashboard/settings' },
  { icon: Crown, label: 'Langganan', path: '/dashboard/subscription' },
];

export function Sidebar() {
  const location = useLocation();
  const { isOpen } = useSidebarStore();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);

  const toggleMenu = (label: string) => {
    setExpandedMenus((prev) =>
      prev.includes(label) ? prev.filter((m) => m !== label) : [...prev, label],
    );
  };

  const isActive = (path: string) => location.pathname === path;
  const isParentActive = (item: typeof navItems[0]) =>
    isActive(item.path) || (item.children?.some((c) => isActive(c.path)));

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen bg-card border-r border-border transition-all duration-300 flex flex-col',
        isOpen ? 'w-64' : 'w-16',
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center h-16 px-4 border-b border-border', !isOpen && 'justify-center')}>
        <Home className="h-6 w-6 text-primary shrink-0" />
        {isOpen && <span className="ml-3 text-lg font-bold">Kos Canggih</span>}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isParentActive(item);
          const hasChildren = item.children && item.children.length > 0;
          const expanded = expandedMenus.includes(item.label);

          return (
            <div key={item.label}>
              {hasChildren ? (
                <button
                  onClick={() => toggleMenu(item.label)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {isOpen && (
                    <>
                      <span className="flex-1 text-left">{item.label}</span>
                      <ChevronDown className={cn('h-4 w-4 transition-transform', expanded && 'rotate-180')} />
                    </>
                  )}
                </button>
              ) : (
                <Link
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {isOpen && <span>{item.label}</span>}
                </Link>
              )}
              {hasChildren && expanded && isOpen && (
                <div className="ml-8 mt-1 space-y-1">
                  {item.children?.map((child) => (
                    <Link
                      key={child.path}
                      to={child.path}
                      className={cn(
                        'flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors',
                        isActive(child.path)
                          ? 'bg-primary/10 text-primary font-medium'
                          : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                      )}
                    >
                      {child.label === 'Tambah Properti' || child.label === 'Tambah Kamar' ? (
                        <Plus className="h-3.5 w-3.5" />
                      ) : null}
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* User info & Logout */}
      <div className="border-t border-border">
        {isOpen && user && (
          <div className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-sm font-bold text-primary">
                  {user.fullName?.charAt(0)?.toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.fullName}</p>
                <p className="text-xs text-muted-foreground truncate">{user.role?.name}</p>
              </div>
            </div>
          </div>
        )}
        <button
          onClick={() => { logout(); window.location.href = '/login'; }}
          className={cn(
            'flex items-center gap-3 w-full px-4 py-3 text-sm text-muted-foreground hover:text-destructive hover:bg-accent transition-colors',
            !isOpen && 'justify-center px-0',
          )}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {isOpen && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
