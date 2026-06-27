import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Brand */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary/90 to-primary/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/10" />
        <div className="relative z-10 flex flex-col justify-between p-12">
          <Link to="/" className="flex items-center gap-2 text-white">
            <Home className="h-8 w-8" />
            <span className="text-2xl font-bold">Kos Canggih</span>
          </Link>
          <div className="max-w-md">
            <blockquote className="text-white/90 text-xl font-medium leading-relaxed">
              "Platform manajemen kos modern yang membantu pemilik kos mengelola properti dengan lebih mudah, cepat, dan profesional."
            </blockquote>
            <div className="mt-6 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
                <span className="text-white font-bold">KC</span>
              </div>
              <div>
                <p className="text-white font-medium">Tim Kos Canggih</p>
                <p className="text-white/60 text-sm">Solusi Manajemen Kos Terpercaya</p>
              </div>
            </div>
          </div>
          <p className="text-white/40 text-sm">© 2024 Kos Canggih. All rights reserved.</p>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <Link to="/" className="lg:hidden flex items-center gap-2 text-primary mb-8">
            <Home className="h-6 w-6" />
            <span className="text-xl font-bold">Kos Canggih</span>
          </Link>

          <div className="mb-8">
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="text-muted-foreground mt-2">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
