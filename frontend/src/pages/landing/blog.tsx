import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ArrowRight,
  Clock,
  User,
  Search,
  Tag,
  ChevronRight,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

const categories = [
  { id: 'all', label: 'Semua', count: 9 },
  { id: 'tips', label: 'Tips', count: 3 },
  { id: 'hukum', label: 'Hukum', count: 2 },
  { id: 'teknologi', label: 'Teknologi', count: 2 },
  { id: 'keuangan', label: 'Keuangan', count: 2 },
];

const featuredPost = {
  title: 'Panduan Lengkap Mengelola Kos Agar Selalu Penuh Sepanjang Tahun',
  excerpt:
    'Strategi jitu dan tips praktis untuk menjaga okupansi kos tetap tinggi sepanjang tahun, termasuk teknik marketing digital dan manajemen hubungan penghuni.',
  category: 'Tips',
  date: '15 Jan 2026',
  author: 'Tim Kos Canggih',
  readTime: '5 menit',
  image: null,
};

const posts = [
  {
    title: 'Cara Membuat Kontrak Kos yang Sah dan Melindungi Kedua Belah Pihak',
    excerpt:
      'Panduan lengkap membuat kontrak kos yang sah secara hukum, melindungi hak pemilik dan penghuni, serta menghindari sengketa di kemudian hari.',
    category: 'Hukum',
    date: '10 Jan 2026',
    author: 'Tim Kos Canggih',
    readTime: '7 menit',
    image: null,
  },
  {
    title: 'Manfaat Digitalisasi Pembayaran Kos untuk Pemilik dan Penghuni',
    excerpt:
      'Bagaimana sistem pembayaran digital memudahkan pengelolaan keuangan kos, mengurangi keterlambatan, dan meningkatkan transparansi.',
    category: 'Teknologi',
    date: '5 Jan 2026',
    author: 'Tim Kos Canggih',
    readTime: '6 menit',
    image: null,
  },
  {
    title: 'Tips Memilih Software Manajemen Kos yang Tepat untuk Bisnis Anda',
    excerpt:
      'Panduan memilih platform manajemen kos yang sesuai dengan skala bisnis, fitur yang dibutuhkan, dan anggaran yang tersedia.',
    category: 'Tips',
    date: '28 Des 2025',
    author: 'Tim Kos Canggih',
    readTime: '8 menit',
    image: null,
  },
  {
    title: 'Strategi Marketing Kos di Era Digital untuk Pemilik Pemula',
    excerpt:
      'Teknik marketing digital efektif untuk mempromosikan kos Anda, dari optimasi media sosial hingga listing di platform properti.',
    category: 'Tips',
    date: '20 Des 2025',
    author: 'Tim Kos Canggih',
    readTime: '6 menit',
    image: null,
  },
  {
    title: 'Perhitungan ROI Bisnis Kos: Panduan untuk Investor Pemula',
    excerpt:
      'Cara menghitung return on investment bisnis kos, termasuk analisis modal, pendapatan, pengeluaran, dan proyeksi keuntungan.',
    category: 'Keuangan',
    date: '15 Des 2025',
    author: 'Tim Kos Canggih',
    readTime: '10 menit',
    image: null,
  },
  {
    title: '5 Fitur Wajib dalam Aplikasi Manajemen Kos Modern',
    excerpt:
      'Fitur-fitur penting yang harus ada dalam aplikasi manajemen kos untuk memudahkan operasional sehari-hari.',
    category: 'Teknologi',
    date: '10 Des 2025',
    author: 'Tim Kos Canggih',
    readTime: '5 menit',
    image: null,
  },
  {
    title: 'Cara Menghitung Harga Sewa Kos yang Ideal dan Menguntungkan',
    excerpt:
      'Metode perhitungan harga sewa yang kompetitif namun tetap menguntungkan, berdasarkan analisis pasar dan biaya operasional.',
    category: 'Keuangan',
    date: '5 Des 2025',
    author: 'Tim Kos Canggih',
    readTime: '7 menit',
    image: null,
  },
  {
    title: 'Panduan Hukum untuk Pemilik Kos: Hak dan Kewajiban yang Perlu Diketahui',
    excerpt:
      'Informasi lengkap tentang aspek hukum kepemilikan dan pengelolaan kos, termasuk pajak, izin, dan hubungan dengan penghuni.',
    category: 'Hukum',
    date: '1 Des 2025',
    author: 'Tim Kos Canggih',
    readTime: '9 menit',
    image: null,
  },
  {
    title: '7 Kebiasaan Pemilik Kos Sukses yang Jarang Diketahui',
    excerpt:
      'Kebiasaan dan pola pikir yang membedakan pemilik kos sukses dengan yang biasa-biasa saja dalam mengelola properti.',
    category: 'Tips',
    date: '25 Nov 2025',
    author: 'Tim Kos Canggih',
    readTime: '6 menit',
    image: null,
  },
];

export default function BlogPage() {
  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = posts.filter((post) => {
    const matchCat = activeCat === 'all' || post.category.toLowerCase() === activeCat;
    const matchSearch =
      !search ||
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div>
      {/* Header */}
      <section className="relative pt-20 pb-16 md:pt-28 md:pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="container relative text-center">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-100/60 dark:bg-emerald-900/30 px-3.5 py-1.5 rounded-full mb-4">Blog</span>
          <h1 className="text-4xl md:text-5xl font-serif tracking-tight mb-6">
            Blog & Artikel
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Tips, panduan, dan informasi terbaru seputar manajemen properti kos dan bisnis properti.
          </p>

          {/* Search */}
          <div className="max-w-md mx-auto relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari artikel..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="pb-8">
        <div className="container">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeCat === cat.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-accent'
                }`}
                onClick={() => setActiveCat(cat.id)}
              >
                {cat.label}
                <span className="text-xs opacity-70">({cat.count})</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="pb-16 md:pb-20">
        <div className="container">
          {search && (
            <p className="text-sm text-muted-foreground mb-6">
              Menampilkan {filtered.length} hasil untuk &ldquo;{search}&rdquo;
            </p>
          )}

          {filtered.length === 0 ? (
            <div className="text-center py-12">
              <Tag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Tidak ditemukan</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Tidak ada artikel yang sesuai dengan pencarian Anda.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearch('');
                  setActiveCat('all');
                }}
              >
                Reset Filter
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((post, i) => (
                <Card
                  key={i}
                  className="group hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden"
                >
                  <div className="h-48 bg-gradient-to-br from-primary/10 via-muted to-muted flex items-center justify-center overflow-hidden">
                    <div className="text-center">
                      <Tag className="h-8 w-8 text-muted-foreground/40 mx-auto mb-1" />
                      <span className="text-xs text-muted-foreground">Ilustrasi</span>
                    </div>
                  </div>
                  <CardContent className="p-5 flex flex-col flex-1">
                    <Badge variant="default" className="self-start mb-3">
                      {post.category}
                    </Badge>
                    <h3 className="font-semibold mb-2 leading-snug group-hover:text-primary transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4 flex-1 line-clamp-2">
                      {post.excerpt}
                    </p>
                    <div className="flex items-center justify-between pt-3 border-t">
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {post.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {post.readTime}
                        </span>
                      </div>
                      <Link
                        to="#"
                        className="text-sm font-medium text-primary flex items-center gap-1 hover:underline"
                      >
                        Baca <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
