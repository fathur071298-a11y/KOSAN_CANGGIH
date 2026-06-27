import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight, Search, Building2, Users, Star,
  MapPin, Shield, Zap, Check, Sparkles,
} from 'lucide-react';

const stats = [
  { value: '2', label: 'Properti Terdaftar', suffix: '' },
  { value: '16', label: 'Kamar Tersedia', suffix: '' },
  { value: '6', label: 'Penghuni Aktif', suffix: '' },
  { value: '38', label: 'Rata-rata Okupansi', suffix: '%' },
];

const cities = [
  { name: 'Surabaya', count: 16 },
  { name: 'Jakarta', count: 240 },
  { name: 'Bandung', count: 180 },
  { name: 'Yogyakarta', count: 130 },
  { name: 'Malang', count: 90 },
  { name: 'Semarang', count: 70 },
];

const testimonials = [
  {
    name: 'Sari Dewi',
    role: 'Pemilik Kos, Surabaya',
    photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=152&h=152',
    content: 'Tagihan otomatis bikin hidup saya jauh lebih tenang. Dulu tiap awal bulan pasti stress ngejar-ngejar. Sekarang tinggal cek dashboard.',
  },
  {
    name: 'Dimas Prayoga',
    role: 'Mahasiswa, Yogyakarta',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=152&h=152',
    content: 'Cari kost jadi gak pake ribet. Filter sesuai kantong, booking online, besoknya langsung cek in. Efisien banget.',
  },
  {
    name: 'Rina Marlina',
    role: 'Pemilik Kos, Bandung',
    photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=152&h=152',
    content: 'Laporan keuangannya detail banget. Saya bisa lihat pemasukan per bulan, per kamar, bahkan per tenant. Transparan dan gampang dipahami.',
  },
  {
    name: 'Ahmad Fauzi',
    role: 'Karyawan, Jakarta',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=152&h=152',
    content: 'Bayar sewa pake QRIS itu game changer. Gak perlu lagi transfer manual, lupa konfirmasi, atau antri di ATM. Semua otomatis.',
  },
];

const easeOut = [0.22, 1, 0.36, 1] as const;

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6, ease: easeOut },
};

const stagger = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.5, ease: easeOut },
};

export default function HomePage() {
  const [activeT, setActiveT] = useState(0);
  const { scrollYProgress } = useScroll();
  const heroParallax = useTransform(scrollYProgress, [0, 0.15], [0, -40]);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveT((p) => (p + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div>

      {/* ── Hero ── */}
      <section className="relative min-h-[90dvh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-50/70 via-white to-white dark:from-emerald-950/20 dark:via-background dark:to-background" />
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-emerald-100/40 to-transparent dark:from-emerald-900/10" />
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06]"
          style={{
            backgroundImage: `radial-gradient(circle at 25px 25px, currentColor 1px, transparent 0)`,
            backgroundSize: '50px 50px',
          }}
        />
        <motion.div style={{ y: heroParallax }} className="container relative pt-24 pb-16 md:pt-28 md:pb-20">
          <div className="max-w-3xl">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: easeOut }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-100/60 dark:bg-emerald-900/30 px-3.5 py-1.5 rounded-full mb-6"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Platform kos No. 1 di Indonesia
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: easeOut }}
              className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-serif leading-[1.05] tracking-tight text-balance"
            >
              Cari kos atau
              {' '}
              <span className="text-emerald-600 dark:text-emerald-400 italic">kelola properti</span>
              {' '}
              dari satu tempat.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: easeOut }}
              className="text-lg sm:text-xl text-muted-foreground mt-6 max-w-xl leading-relaxed"
            >
              Entah Anda pemilik kos yang ingin digitalisasi, atau pencari kos yang ingin hunian nyaman
              — semua ada di sini.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease: easeOut }}
              className="flex flex-col sm:flex-row gap-3 mt-8"
            >
              <Link to="/search">
                <button className="group inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20">
                  Cari Kos <Search className="h-4 w-4 group-hover:scale-110 transition-transform" />
                </button>
              </Link>
              <Link to="/register">
                <button className="group inline-flex items-center gap-2 h-12 px-6 rounded-xl border border-border bg-white/50 dark:bg-background/50 font-medium hover:bg-accent transition-all">
                  Kelola Properti <Building2 className="h-4 w-4" />
                </button>
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* ── Stats Bar ── */}
      <motion.section {...fadeUp} className="border-y bg-muted/30">
        <div className="container py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-3xl md:text-4xl font-serif text-emerald-600 dark:text-emerald-400">
                  {s.value}<span className="text-lg">{s.suffix}</span>
                </p>
                <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ── Dual Purpose ── */}
      <section className="py-20 md:py-28">
        <div className="container">
          <motion.div {...fadeUp} className="max-w-2xl mb-16">
            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-3 tracking-widest uppercase">
              Satu platform, dua kegunaan
            </p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif leading-[1.1]">
              Dirancang untuk
              {' '}
              <span className="italic">pemilik</span>
              {' '}
              dan
              {' '}
              <span className="italic">pencari</span>
              {' '}
              kos.
            </h2>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
            {/* Owner card */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, ease: easeOut }}
              className="relative rounded-2xl overflow-hidden group"
            >
              <div className="aspect-[4/3] bg-gradient-to-br from-emerald-800 to-emerald-950 relative overflow-hidden">
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage: `radial-gradient(circle at 20px 20px, rgba(255,255,255,0.15) 1px, transparent 0)`,
                    backgroundSize: '40px 40px',
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                  <Building2 className="h-8 w-8 text-white/80 mb-3" />
                  <h3 className="text-2xl md:text-3xl font-serif text-white mb-2">Untuk Pemilik Kos</h3>
                  <p className="text-white/70 text-sm md:text-base max-w-sm">
                    Dashboard real-time, tagihan otomatis, laporan keuangan, dan integrasi pembayaran — 
                    semua dari satu tempat.
                  </p>
                  <Link to="/features">
                    <span className="inline-flex items-center gap-1 text-sm text-emerald-300 hover:text-emerald-200 mt-4 transition-colors">
                      Lihat fitur lengkap <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </div>
              </div>
            </motion.div>

            {/* Tenant card */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, ease: easeOut }}
              className="relative rounded-2xl overflow-hidden group"
            >
              <div className="aspect-[4/3] bg-gradient-to-br from-amber-800 to-amber-950 relative overflow-hidden">
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage: `radial-gradient(circle at 20px 20px, rgba(255,255,255,0.15) 1px, transparent 0)`,
                    backgroundSize: '40px 40px',
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                  <Search className="h-8 w-8 text-white/80 mb-3" />
                  <h3 className="text-2xl md:text-3xl font-serif text-white mb-2">Untuk Pencari Kos</h3>
                  <p className="text-white/70 text-sm md:text-base max-w-sm">
                    Cari kost dengan filter lengkap, booking online, dan bayar sewa via QRIS atau E-Wallet
                    — tanpa ribet.
                  </p>
                  <Link to="/search">
                    <span className="inline-flex items-center gap-1 text-sm text-amber-300 hover:text-amber-200 mt-4 transition-colors">
                      Mulai cari <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-20 md:py-28 bg-muted/30">
        <div className="container">
          <motion.div {...fadeUp} className="max-w-xl mb-14">
            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-3 tracking-widest uppercase">
              Cara kerja
            </p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif leading-[1.1]">
              Dalam beberapa langkah sederhana.
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {[
              { num: '01', title: 'Daftar & Setup', desc: 'Buat akun gratis, tambah properti, atur kamar. Butuh waktu kurang dari 5 menit.' },
              { num: '02', title: 'Kelola Otomatis', desc: 'Tagihan terkirim sendiri, pembayaran tercatat real-time, laporan siap setiap bulan.' },
              { num: '03', title: 'Pantau & Kembangkan', desc: 'Pantau okupansi, profit, dan tunggakan dari dashboard. Kembangkan bisnis dengan data.' },
            ].map((step, i) => (
              <motion.div
                key={step.num}
                {...stagger}
                transition={{ duration: 0.5, delay: i * 0.1, ease: easeOut }}
                className="relative"
              >
                {i < 2 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-px bg-border" />
                )}
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-14 w-14 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                    <span className="text-xl font-serif text-emerald-700 dark:text-emerald-400">{step.num}</span>
                  </div>
                </div>
                <h3 className="text-xl font-serif mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Photo Feature ── */}
      <section className="py-20 md:py-28">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, ease: easeOut }}
            >
              <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-3 tracking-widest uppercase">
                Cari Kost
              </p>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif leading-[1.1] mb-6">
                Ribuan kamar dari{' '}
                <span className="italic">Surabaya</span> sampai{' '}
                <span className="italic">Jakarta.</span>
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Filter berdasarkan lokasi, budget, fasilitas, atau tipe kost. 
                Lihat foto asli, baca ulasan penghuni sebelumnya, dan booking langsung — 
                tanpa perlu datang satu per satu.
              </p>
              <div className="flex flex-wrap gap-3 mb-8">
                {['WiFi Cepat', 'AC Dingin', 'Kamar Mandi Dalam', 'Listrik Token', 'Air Panas', 'Dapur'].map((f) => (
                  <span key={f} className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-full border bg-card">
                    <Check className="h-3 w-3 text-emerald-500" />
                    {f}
                  </span>
                ))}
              </div>
              <Link to="/search">
                <button className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-all">
                  Cari Sekarang <Search className="h-4 w-4" />
                </button>
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, ease: easeOut }}
              className="relative"
            >
              <div className="aspect-[4/5] rounded-2xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1560448204-603b3fc33ddc?auto=format&fit=crop&q=80&w=800&h=1000"
                  alt="Interior kamar kost modern"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="absolute -bottom-4 -left-4 bg-card border rounded-xl p-4 shadow-lg max-w-[200px]">
                <p className="text-sm font-medium">16 kamar tersedia</p>
                <p className="text-xs text-muted-foreground">di Surabaya & sekitarnya</p>
                <div className="flex items-center gap-1 mt-1 text-xs text-amber-500">
                  {[1,2,3,4,5].map((i) => <Star key={i} className="h-3 w-3 fill-current" />)}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Cities ── */}
      <motion.section {...fadeUp} className="py-20 md:py-28 bg-muted/30">
        <div className="container">
          <div className="max-w-xl mb-12">
            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-3 tracking-widest uppercase">
              Jangkauan
            </p>
            <h2 className="text-3xl md:text-4xl font-serif leading-[1.1]">
              Tersedia di 6 kota — dan terus bertambah.
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {cities.map((city) => (
              <Link
                key={city.name}
                to={`/search?city=${encodeURIComponent(city.name)}`}
                className="group p-5 rounded-xl border bg-card hover:bg-accent transition-all"
              >
                <MapPin className="h-5 w-5 text-emerald-500 mb-2" />
                <p className="font-medium group-hover:text-emerald-600 transition-colors">{city.name}</p>
                <p className="text-xs text-muted-foreground">{city.count} kamar</p>
              </Link>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ── Testimonials ── */}
      <section className="py-20 md:py-28">
        <div className="container">
          <motion.div {...fadeUp} className="max-w-xl mb-14">
            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-3 tracking-widest uppercase">
              Testimonial
            </p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif leading-[1.1]">
              Yang mereka rasakan.
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: easeOut }}
                className="p-6 rounded-2xl border bg-card"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[1,2,3,4,5].map((s) => (
                    <Star key={s} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground mb-6">
                  &ldquo;{t.content}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <img
                    src={t.photo}
                    alt={t.name}
                    className="h-10 w-10 rounded-full object-cover"
                    loading="lazy"
                  />
                  <div>
                    <p className="text-sm font-medium">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="py-20 md:py-28 border-t">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: easeOut }}
            className="max-w-2xl mx-auto text-center"
          >
            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-3 tracking-widest uppercase">
              Mulai sekarang
            </p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif leading-[1.1] mb-6">
              Siap beralih ke digital?
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-8 max-w-md mx-auto">
              Daftar gratis, trial 7 hari. Tanpa kartu kredit, tanpa kewajiban.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/register">
                <button className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20">
                  Daftar Gratis <Zap className="h-4 w-4" />
                </button>
              </Link>
              <Link to="/pricing">
                <button className="inline-flex items-center gap-2 h-12 px-6 rounded-xl border border-border bg-card font-medium hover:bg-accent transition-all">
                  Lihat Harga <ArrowRight className="h-4 w-4" />
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
}
