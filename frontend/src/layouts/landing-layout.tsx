import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, X, Moon, Sun, ChevronRight } from 'lucide-react';
import { useThemeStore } from '@/stores/theme-store';

const navLinks = [
  { to: '/', label: 'Beranda' },
  { to: '/search', label: 'Cari Kost' },
  { to: '/features', label: 'Fitur' },
  { to: '/pricing', label: 'Harga' },
  { to: '/blog', label: 'Blog' },
];

export default function LandingLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useThemeStore();
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-background/80 backdrop-blur-lg border-b shadow-sm'
            : 'bg-transparent'
        }`}
      >
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <span className="text-white font-serif text-sm font-bold italic">K</span>
            </div>
            <span className="font-serif text-lg font-bold tracking-tight">Kos Canggih</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-all ${
                  pathname === link.to
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="h-9 w-9 rounded-lg border border-input bg-background flex items-center justify-center hover:bg-accent transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link to="/login">
              <button className="h-9 px-4 text-sm font-medium rounded-lg border border-input bg-background hover:bg-accent transition-colors">
                Masuk
              </button>
            </Link>
            <Link to="/register">
              <button className="h-9 px-4 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors">
                Daftar
              </button>
            </Link>
          </div>

          <div className="flex items-center gap-1.5 md:hidden">
            <button
              onClick={toggleTheme}
              className="h-9 w-9 rounded-lg border border-input bg-background flex items-center justify-center hover:bg-accent transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              className="h-9 w-9 rounded-lg border border-input bg-background flex items-center justify-center hover:bg-accent transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t bg-background/95 backdrop-blur-lg">
            <div className="container py-3 space-y-0.5">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                    pathname === link.to
                      ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50'
                      : 'hover:bg-accent'
                  }`}
                >
                  {link.label}
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                </Link>
              ))}
              <div className="pt-3 border-t space-y-2 mt-1">
                <Link
                  to="/login"
                  className="block text-center py-2.5 text-sm font-medium rounded-lg border hover:bg-accent transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="block text-center py-2.5 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                >
                  Daftar Gratis
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t bg-muted/20">
        <div className="container py-12 md:py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
            <div className="col-span-2 md:col-span-1">
              <Link to="/" className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center">
                  <span className="text-white font-serif text-sm font-bold italic">K</span>
                </div>
                <span className="font-serif text-lg font-bold">Kos Canggih</span>
              </Link>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                Platform manajemen dan pencarian kost. Membantu pemilik kelola properti, 
                membantu pencari temukan hunian.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-4">Produk</h4>
              <ul className="space-y-2.5">
                {[
                  { label: 'Fitur', to: '/features' },
                  { label: 'Harga', to: '/pricing' },
                  { label: 'Cari Kost', to: '/search' },
                  { label: 'FAQ', to: '/faq' },
                ].map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-4">Perusahaan</h4>
              <ul className="space-y-2.5">
                {[
                  { label: 'Blog', to: '/blog' },
                  { label: 'Kontak', to: '/contact' },
                  { label: 'Karir', to: '#' },
                  { label: 'Partner', to: '#' },
                ].map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-4">Dukungan</h4>
              <ul className="space-y-2.5">
                {[
                  { label: 'Pusat Bantuan', to: '#' },
                  { label: 'Dokumentasi', to: '#' },
                  { label: 'Status', to: '#' },
                  { label: 'API', to: '#' },
                ].map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t">
          <div className="container py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} Kos Canggih
            </p>
            <div className="flex items-center gap-5">
              <Link to="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                Kebijakan Privasi
              </Link>
              <Link to="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                Syarat & Ketentuan
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
