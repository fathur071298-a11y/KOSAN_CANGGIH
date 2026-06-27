import { useState } from 'react';
import { Search, ChevronDown, HelpCircle, Mail, MessageSquare, FileText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';

const categories = [
  { id: 'all', label: 'Semua' },
  { id: 'umum', label: 'Umum' },
  { id: 'akun', label: 'Akun & Tagihan' },
  { id: 'fitur', label: 'Fitur' },
  { id: 'teknis', label: 'Teknis' },
];

const faqs = [
  {
    category: 'umum',
    q: 'Apa itu Kos Canggih?',
    a: 'Kos Canggih adalah platform manajemen kos berbasis cloud yang membantu pemilik kos mengelola properti, penghuni, pembayaran, dan laporan secara terintegrasi dalam satu dashboard.',
  },
  {
    category: 'umum',
    q: 'Apakah ada biaya untuk memulai?',
    a: 'Kami menyediakan paket gratis yang bisa digunakan selamanya dengan fitur dasar. Untuk paket Professional, tersedia trial 7 hari tanpa perlu kartu kredit.',
  },
  {
    category: 'umum',
    q: 'Siapa yang cocok menggunakan Kos Canggih?',
    a: 'Kos Canggih cocok untuk pemilik kos, pengelola properti, investor properti, dan siapa saja yang memiliki bisnis kos/kontrakan dan ingin mengelolanya secara digital.',
  },
  {
    category: 'akun',
    q: 'Bagaimana cara mendaftar?',
    a: 'Cukup kunjungi halaman registrasi, isi data diri (nama, email, password), dan Anda langsung bisa mulai menggunakan Kos Canggih secara gratis.',
  },
  {
    category: 'akun',
    q: 'Apakah data saya aman?',
    a: 'Ya, semua data dienkripsi AES-256, menggunakan koneksi SSL, disimpan di server dengan sertifikasi ISO 27001, dan dilakukan backup harian secara otomatis.',
  },
  {
    category: 'akun',
    q: 'Bisa menghapus akun?',
    a: 'Ya, Anda bisa menghapus akun kapan saja melalui pengaturan. Semua data akan dihapus permanen dalam 30 hari setelah permintaan penghapusan.',
  },
  {
    category: 'akun',
    q: 'Bagaimana cara upgrade paket?',
    a: 'Anda bisa upgrade paket kapan saja melalui halaman Subscription di dashboard. Perubahan harga akan dihitung secara prorata.',
  },
  {
    category: 'fitur',
    q: 'Bagaimana cara pembayaran penghuni?',
    a: 'Penghuni bisa membayar melalui berbagai metode: QRIS, Virtual Account, E-Wallet (GoPay, OVO, DANA), Transfer Bank, atau tunai yang dicatat manual oleh pengelola.',
  },
  {
    category: 'fitur',
    q: 'Bisa kelola lebih dari satu properti?',
    a: 'Tentu. Paket Professional mendukung hingga 5 properti, dan Paket Enterprise unlimited properti dalam satu akun.',
  },
  {
    category: 'fitur',
    q: 'Apakah ada fitur kontrak digital?',
    a: 'Ya, Anda bisa membuat kontrak digital yang sah secara hukum dengan template yang bisa dikustomisasi. Kontrak ditandatangani secara digital oleh kedua belah pihak.',
  },
  {
    category: 'fitur',
    q: 'Apakah ada fitur WhatsApp reminder?',
    a: 'Ya, fitur WhatsApp reminder akan mengirimkan pengingat otomatis ke penghuni untuk tagihan jatuh tempo, kontrak akan habis, dan jadwal penting lainnya.',
  },
  {
    category: 'fitur',
    q: 'Bisa buat laporan keuangan?',
    a: 'Ya, sistem menyediakan laporan keuangan real-time termasuk pendapatan, pengeluaran, profit, okupansi, dan tunggakan dalam bentuk grafik dan tabel.',
  },
  {
    category: 'teknis',
    q: 'Apakah ada aplikasi mobile?',
    a: 'Saat ini Kos Canggih dapat diakses melalui browser mobile dengan tampilan yang responsif. Kami sedang mengembangkan aplikasi native Android & iOS.',
  },
  {
    category: 'teknis',
    q: 'Bagaimana integrasi dengan sistem lain?',
    a: 'Paket Enterprise menyediakan REST API untuk integrasi dengan sistem lain seperti software akuntansi, payment gateway, atau smart lock.',
  },
  {
    category: 'teknis',
    q: 'Browser apa saja yang didukung?',
    a: 'Kos Canggih mendukung semua browser modern: Chrome, Firefox, Safari, Edge. Pastikan browser Anda selalu diperbarui ke versi terbaru.',
  },
  {
    category: 'teknis',
    q: 'Apakah ada limit data?',
    a: 'Setiap paket memiliki batasan jumlah properti dan kamar. Untuk penyimpanan data (dokumen, foto), Paket Professional 10GB dan Enterprise 100GB.',
  },
];

export default function FaqPage() {
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState('all');
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const filtered = faqs.filter((faq) => {
    const matchCat = activeCat === 'all' || faq.category === activeCat;
    const matchSearch =
      !search ||
      faq.q.toLowerCase().includes(search.toLowerCase()) ||
      faq.a.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div>
      {/* Header */}
      <section className="relative pt-20 pb-16 md:pt-28 md:pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="container relative text-center">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-100/60 dark:bg-emerald-900/30 px-3.5 py-1.5 rounded-full mb-4">FAQ</span>
          <h1 className="text-4xl md:text-5xl font-serif tracking-tight mb-6">
            Pertanyaan Umum
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Temukan jawaban untuk pertanyaan yang sering diajukan. Jika tidak menemukan, hubungi tim support kami.
          </p>

          {/* Search */}
          <div className="max-w-md mx-auto relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari pertanyaan..."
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
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeCat === cat.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-accent'
                }`}
                onClick={() => setActiveCat(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ List */}
      <section className="pb-16 md:pb-20">
        <div className="container max-w-3xl">
          {filtered.length === 0 ? (
            <div className="text-center py-12">
              <HelpCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Tidak ditemukan</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Tidak ada hasil untuk pencarian Anda. Coba kata kunci lain.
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
            <div className="space-y-3">
              {filtered.map((faq, i) => (
                <div
                  key={i}
                  className={`rounded-xl border bg-card overflow-hidden transition-all ${
                    openIndex === i ? 'shadow-md border-primary/30' : ''
                  }`}
                >
                  <button
                    className="w-full flex items-center justify-between p-5 text-left font-medium hover:bg-accent/50 transition-colors"
                    onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 text-muted-foreground shrink-0 transition-transform duration-200 ${
                        openIndex === i ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openIndex === i && (
                    <div className="px-5 pb-5 text-sm text-muted-foreground border-t pt-4">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Still Have Questions */}
      <section className="py-16 md:py-20 bg-muted/30 border-y">
        <div className="container text-center">
          <HelpCircle className="h-12 w-12 text-primary mx-auto mb-4" />
          <h2 className="text-2xl md:text-3xl font-serif mb-3">Masih Punya Pertanyaan?</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Tim support kami siap membantu Anda. Hubungi kami melalui email atau chat.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/contact">
              <Button className="gap-2">
                <Mail className="h-4 w-4" /> Hubungi Kami
              </Button>
            </Link>
            <Button variant="outline" className="gap-2">
              <MessageSquare className="h-4 w-4" /> Live Chat
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
