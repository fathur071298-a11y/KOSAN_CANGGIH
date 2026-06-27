import { Link } from 'react-router-dom';
import {
  Building2,
  Users,
  Wallet,
  BarChart3,
  Bell,
  Shield,
  Smartphone,
  FileText,
  CalendarCheck,
  CreditCard,
  TrendingDown,
  Settings,
  ArrowRight,
  Check,
  Zap,
  MessageSquare,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const featureCategories = [
  {
    title: 'Manajemen Properti',
    features: [
      {
        icon: Building2,
        name: 'Multi Properti',
        desc: 'Kelola beberapa properti kos sekaligus dalam satu akun dengan navigasi mudah antar properti.',
      },
      {
        icon: Users,
        name: 'Data Penghuni',
        desc: 'Database penghuni lengkap dengan riwayat kontrak, pembayaran, dan dokumen pendukung.',
      },
      {
        icon: CalendarCheck,
        name: 'Manajemen Booking',
        desc: 'Sistem booking terintegrasi untuk mengelola pemesanan kamar secara real-time.',
      },
      {
        icon: FileText,
        name: 'Kontrak Digital',
        desc: 'Buat kontrak digital yang sah secara hukum dengan template yang dapat dikustomisasi.',
      },
    ],
  },
  {
    title: 'Pembayaran & Keuangan',
    features: [
      {
        icon: Wallet,
        name: 'Pembayaran Otomatis',
        desc: 'Integrasi QRIS, Virtual Account, E-Wallet, dan Transfer Bank untuk kemudahan pembayaran.',
      },
      {
        icon: CreditCard,
        name: 'Tagihan & Invois',
        desc: 'Generate tagihan otomatis setiap bulan dan kirimkan ke penghuni secara digital.',
      },
      {
        icon: TrendingDown,
        name: 'Catat Pengeluaran',
        desc: 'Catat semua pengeluaran operasional kos dengan kategori untuk kontrol keuangan lebih baik.',
      },
      {
        icon: BarChart3,
        name: 'Laporan Keuangan',
        desc: 'Laporan pendapatan, pengeluaran, profit, dan okupansi secara real-time dan akurat.',
      },
    ],
  },
  {
    title: 'Notifikasi & Komunikasi',
    features: [
      {
        icon: Bell,
        name: 'Notifikasi Cerdas',
        desc: 'Dapatkan notifikasi jatuh tempo, pembayaran masuk, dan aktivitas penting lainnya.',
      },
      {
        icon: MessageSquare,
        name: 'WhatsApp Reminder',
        desc: 'Pengingat otomatis via WhatsApp untuk tagihan, kontrak habis, dan jadwal penting.',
      },
      {
        icon: Smartphone,
        name: 'Akses Mobile',
        desc: 'Pantau dan kelola kos dari mana saja via browser smartphone atau tablet.',
      },
      {
        icon: Shield,
        name: 'Smart Lock',
        desc: 'Integrasi smart lock untuk akses kamar otomatis berbasis jadwal dan status pembayaran.',
      },
    ],
  },
  {
    title: 'Keamanan & Kustomisasi',
    features: [
      {
        icon: Shield,
        name: 'Keamanan Data',
        desc: 'Enkripsi AES-256, SSL, server tersertifikasi, dan backup harian untuk keamanan maksimal.',
      },
      {
        icon: Settings,
        name: 'Kustomisasi',
        desc: 'Sesuaikan fitur, notifikasi, dan tampilan sesuai kebutuhan spesifik bisnis kos Anda.',
      },
      {
        icon: Users,
        name: 'Multi Staf',
        desc: 'Kelola tim dengan role-based access control untuk keamanan akses data.',
      },
      {
        icon: Zap,
        name: 'API & Integrasi',
        desc: 'REST API untuk integrasi dengan sistem lain yang sudah Anda gunakan.',
      },
    ],
  },
];

const benefits = [
  'Hemat waktu hingga 80% dalam pengelolaan administrasi',
  'Tingkatkan okupansi dengan sistem booking online',
  'Minimalkan keterlambatan pembayaran dengan reminder otomatis',
  'Pantau kesehatan bisnis secara real-time dari mana saja',
  'Data terpusat dan aman dengan sistem cloud enterprise',
  'Skalabilitas tak terbatas untuk pengembangan bisnis',
];

export default function FeaturesPage() {
  return (
    <div>
      {/* Header */}
      <section className="relative pt-20 pb-16 md:pt-28 md:pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl" />
        <div className="container relative text-center">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-100/60 dark:bg-emerald-900/30 px-3.5 py-1.5 rounded-full mb-4">Fitur Lengkap</span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif tracking-tight mb-6">
            Semua Fitur untuk{' '}
            <span className="text-emerald-600 dark:text-emerald-400 italic">
              Kelola Kos Profesional
            </span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Platform all-in-one dengan fitur lengkap yang dirancang khusus untuk memudahkan pengelolaan properti kos
            Anda, dari manajemen penghuni hingga laporan keuangan.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button size="xl" className="gap-2">
                Mulai Gratis <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link to="/pricing">
              <Button variant="outline" size="xl">
                Lihat Harga
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 bg-muted/20 border-y">
        <div className="container">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {benefits.map((benefit) => (
              <div key={benefit} className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="h-3.5 w-3.5 text-primary" />
                </div>
                <span className="text-sm">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Categories */}
      {featureCategories.map((category) => (
        <section key={category.title} className="py-16 md:py-20">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-serif mb-3">{category.title}</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {category.features.map((feature) => (
                <Card
                  key={feature.name}
                  className="group hover:shadow-lg hover:border-primary/30 transition-all duration-300"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        <feature.icon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">{feature.name}</h3>
                        <p className="text-sm text-muted-foreground">{feature.desc}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* CTA */}
      <section className="py-16 md:py-20 border-t">
        <div className="container text-center">
          <h2 className="text-3xl md:text-4xl font-serif mb-4">
            Siap Mengelola Kos Lebih Efisien?
          </h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
            Mulai gratis sekarang dan rasakan kemudahan mengelola properti kos dalam satu platform.
          </p>
          <Link to="/register">
            <Button size="xl" className="bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg">
              Daftar Gratis <Zap className="h-5 w-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
