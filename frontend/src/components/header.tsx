import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu, Search, Bell, Moon, Sun, LogOut, User, Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSidebarStore } from '@/stores/sidebar-store';
import { useThemeStore } from '@/stores/theme-store';
import { useAuthStore } from '@/stores/auth-store';

const breadcrumbMap: Record<string, string> = {
  'dashboard': 'Dashboard',
  'properties': 'Properti',
  'rooms': 'Kamar',
  'residents': 'Penyewa',
  'bookings': 'Booking',
  'contracts': 'Kontrak',
  'invoices': 'Tagihan',
  'payments': 'Pembayaran',
  'expenses': 'Pengeluaran',
  'reports': 'Laporan',
  'notifications': 'Notifikasi',
  'settings': 'Pengaturan',
  'subscription': 'Langganan',
};

export function Header() {
  const location = useLocation();
  const { toggle } = useSidebarStore();
  const { theme, toggleTheme } = useThemeStore();
  const user = useAuthStore((s) => s.user);
  const [showDropdown, setShowDropdown] = useState(false);

  const segments = location.pathname.split('/').filter(Boolean);
  const currentPage = segments[1] || 'dashboard';

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center justify-between h-full px-4 lg:px-6">
        {/* Left */}
        <div className="flex items-center gap-4">
          <button onClick={toggle} className="lg:hidden p-2 hover:bg-accent rounded-lg">
            <Menu className="h-5 w-5" />
          </button>
          <nav className="hidden md:flex items-center gap-2 text-sm">
            <Link to="/dashboard" className="text-muted-foreground hover:text-foreground">Dashboard</Link>
            {segments.length > 1 && (
              <>
                <span className="text-muted-foreground">/</span>
                <span className="font-medium">{breadcrumbMap[currentPage] || currentPage}</span>
              </>
            )}
          </nav>
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <button className="p-2 hover:bg-accent rounded-lg text-muted-foreground">
            <Search className="h-5 w-5" />
          </button>

          {/* Theme toggle */}
          <button onClick={toggleTheme} className="p-2 hover:bg-accent rounded-lg text-muted-foreground">
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* Notifications */}
          <Link to="/dashboard/notifications" className="relative p-2 hover:bg-accent rounded-lg text-muted-foreground">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-4 w-4 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
              3
            </span>
          </Link>

          {/* User dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2 p-1.5 hover:bg-accent rounded-lg"
            >
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-sm font-bold text-primary">
                  {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium leading-tight">{user?.fullName || 'User'}</p>
                <p className="text-xs text-muted-foreground">{user?.role?.name || 'User'}</p>
              </div>
            </button>

            {showDropdown && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                <div className="absolute right-0 top-full mt-1 w-48 bg-card border border-border rounded-xl shadow-lg z-50 py-1">
                  <Link to="/dashboard/settings" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-accent" onClick={() => setShowDropdown(false)}>
                    <User className="h-4 w-4" /> Profile
                  </Link>
                  <Link to="/dashboard/settings" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-accent" onClick={() => setShowDropdown(false)}>
                    <Settings className="h-4 w-4" /> Pengaturan
                  </Link>
                  <hr className="my-1 border-border" />
                  <button className="flex items-center gap-2 px-4 py-2 text-sm text-destructive hover:bg-accent w-full" onClick={() => { useAuthStore.getState().logout(); window.location.href = '/login'; }}>
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
