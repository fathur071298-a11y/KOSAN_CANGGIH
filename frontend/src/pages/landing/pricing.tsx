import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  X,
  ArrowRight,
  Zap,
  HelpCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const plans = [
  {
    name: 'Starter',
    monthlyPrice: 0,
    yearlyPrice: 0,
    desc: 'Coba fitur dasar untuk mulai mengelola kos Anda.',
    features: [
      { name: '1 properti', included: true },
      { name: 'Hingga 10 kamar', included: true },
      { name: 'Data penghuni', included: true },
      { name: 'Catat pembayaran manual', included: true },
      { name: 'Laporan dasar', included: true },
      { name: 'Pembayaran otomatis', included: false },
      { name: 'Kontrak digital', included: false },
      { name: 'WhatsApp reminder', included: false },
      { name: 'Multi staf', included: false },
      { name: 'Export data', included: false },
      { name: 'API akses', included: false },
      { name: 'Priority support', included: false },
    ],
    cta: 'Mulai Gratis',
    popular: false,
  },
  {
    name: 'Professional',
    monthlyPrice: 99000,
    yearlyPrice: 990000,
    desc: 'Solusi lengkap untuk bisnis kos yang berkembang.',
    features: [
      { name: 'Hingga 5 properti', included: true },
      { name: 'Hingga 50 kamar', included: true },
      { name: 'Data penghuni', included: true },
      { name: 'Catat pembayaran manual', included: true },
      { name: 'Laporan detail & realtime', included: true },
      { name: 'Pembayaran otomatis (QRIS/VA)', included: true },
      { name: 'Kontrak digital', included: true },
      { name: 'WhatsApp reminder', included: true },
      { name: 'Multi staf', included: true },
      { name: 'Export data (CSV/Excel)', included: true },
      { name: 'API akses', included: false },
      { name: 'Priority support', included: false },
    ],
    cta: 'Mulai Trial 7 Hari',
    popular: true,
  },
  {
    name: 'Enterprise',
    monthlyPrice: 299000,
    yearlyPrice: 2990000,
    desc: 'Untuk pengelola kos skala besar dengan kebutuhan kompleks.',
    features: [
      { name: 'Unlimited properti', included: true },
      { name: 'Unlimited kamar', included: true },
      { name: 'Data penghuni', included: true },
      { name: 'Catat pembayaran manual', included: true },
      { name: 'Laporan detail & realtime', included: true },
      { name: 'Pembayaran otomatis (QRIS/VA)', included: true },
      { name: 'Kontrak digital', included: true },
      { name: 'WhatsApp reminder', included: true },
      { name: 'Multi staf & cabang', included: true },
      { name: 'Export data (CSV/Excel/PDF)', included: true },
      { name: 'API akses & integrasi', included: true },
      { name: 'Priority support 24/7', included: true },
    ],
    cta: 'Hubungi Kami',
    popular: false,
  },
];

const comparisonFeatures = [
  { label: 'Properti', starter: '1 properti', pro: '5 properti', enterprise: 'Unlimited' },
  { label: 'Kamar', starter: '10 kamar', pro: '50 kamar', enterprise: 'Unlimited' },
  { label: 'Data Penghuni', starter: true, pro: true, enterprise: true },
  { label: 'Catat Pembayaran Manual', starter: true, pro: true, enterprise: true },
  { label: 'Pembayaran Otomatis (QRIS/VA)', starter: false, pro: true, enterprise: true },
  { label: 'Kontrak Digital', starter: false, pro: true, enterprise: true },
  { label: 'WhatsApp Reminder', starter: false, pro: true, enterprise: true },
  { label: 'Multi Staf', starter: false, pro: true, enterprise: true },
  { label: 'Laporan Keuangan', starter: 'Dasar', pro: 'Detail & Realtime', enterprise: 'Detail & Realtime' },
  { label: 'Export Data', starter: false, pro: 'CSV/Excel', enterprise: 'CSV/Excel/PDF' },
  { label: 'API Akses', starter: false, pro: false, enterprise: true },
  { label: 'Smart Lock Integration', starter: false, pro: false, enterprise: true },
  { label: 'Priority Support', starter: false, pro: false, enterprise: '24/7' },
  { label: 'Kustom Fitur', starter: false, pro: false, enterprise: true },
  { label: 'White Label', starter: false, pro: false, enterprise: true },
];

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);

  const formatPrice = (price: number) => {
    if (price === 0) return 'Gratis';
    return `Rp ${price.toLocaleString('id-ID')}`;
  };

  return (
    <div>
      {/* Header */}
      <section className="relative pt-20 pb-16 md:pt-28 md:pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="container relative text-center">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-100/60 dark:bg-emerald-900/30 px-3.5 py-1.5 rounded-full mb-4">Harga</span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif tracking-tight mb-6">
            Harga Sederhana,{' '}
            <span className="text-emerald-600 dark:text-emerald-400 italic">
              Tanpa Ribet
            </span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Pilih paket yang sesuai dengan kebutuhan bisnis kos Anda. Semua paket bisa dicoba gratis selama 7 hari
            tanpa perlu kartu kredit.
          </p>

          {/* Toggle */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <span className={`text-sm font-medium ${!annual ? 'text-foreground' : 'text-muted-foreground'}`}>
              Bulanan
            </span>
            <button
              className={`relative h-7 w-14 rounded-full transition-colors ${
                annual ? 'bg-primary' : 'bg-muted-foreground/30'
              }`}
              onClick={() => setAnnual(!annual)}
            >
              <div
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                  annual ? 'translate-x-8' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`text-sm font-medium ${annual ? 'text-foreground' : 'text-muted-foreground'}`}>
              Tahunan
            </span>
            <Badge variant="success" className="text-xs">
              Hemat 2 bulan
            </Badge>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="pb-16">
        <div className="container">
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {plans.map((plan) => {
              const price = annual ? plan.yearlyPrice : plan.monthlyPrice;
              return (
                <div
                  key={plan.name}
                  className={`relative rounded-2xl border bg-card p-8 flex flex-col ${
                    plan.popular
                      ? 'ring-2 ring-primary shadow-xl shadow-primary/10 scale-[1.02] md:scale-105'
                      : 'shadow-sm hover:shadow-md'
                  } transition-all duration-300`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full">
                      Paling Populer
                    </div>
                  )}
                  <div className="mb-6">
                    <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground">{plan.desc}</p>
                  </div>
                  <div className="mb-6">
                    <span className="text-4xl font-bold">{formatPrice(price)}</span>
                    {price > 0 && (
                      <span className="text-muted-foreground text-sm ml-1">
                        /{annual ? 'tahun' : 'bulan'}
                      </span>
                    )}
                    {annual && price > 0 && (
                      <div className="text-xs text-muted-foreground mt-1">
                        Hemat Rp {(plan.monthlyPrice * 12 - plan.yearlyPrice).toLocaleString('id-ID')}/tahun
                      </div>
                    )}
                  </div>
                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.map((f) => (
                      <li key={f.name} className="flex items-start gap-3 text-sm">
                        {f.included ? (
                          <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        ) : (
                          <X className="h-4 w-4 text-muted-foreground/40 shrink-0 mt-0.5" />
                        )}
                        <span className={f.included ? '' : 'text-muted-foreground/60'}>{f.name}</span>
                      </li>
                    ))}
                  </ul>
                  <Link to="/register" className="block">
                    <Button variant={plan.popular ? 'default' : 'outline'} className="w-full" size="lg">
                      {plan.cta}
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Bandingkan Fitur</h2>
            <p className="text-muted-foreground">Lihat perbandingan lengkap fitur antar paket.</p>
          </div>
          <div className="max-w-4xl mx-auto overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-4 pr-4 font-semibold">Fitur</th>
                  <th className="text-center py-4 px-4 font-semibold">Starter</th>
                  <th className="text-center py-4 px-4 font-semibold text-primary">Professional</th>
                  <th className="text-center py-4 px-4 font-semibold">Enterprise</th>
                </tr>
              </thead>
              <tbody>
                {comparisonFeatures.map((item, i) => (
                  <tr key={item.label} className={`border-b ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                    <td className="py-4 pr-4 font-medium">{item.label}</td>
                    <td className="text-center py-4 px-4">
                      {typeof item.starter === 'boolean' ? (
                        item.starter ? (
                          <Check className="h-4 w-4 text-primary mx-auto" />
                        ) : (
                          <X className="h-4 w-4 text-muted-foreground/40 mx-auto" />
                        )
                      ) : (
                        <span className="text-muted-foreground">{item.starter}</span>
                      )}
                    </td>
                    <td className="text-center py-4 px-4">
                      {typeof item.pro === 'boolean' ? (
                        item.pro ? (
                          <Check className="h-4 w-4 text-primary mx-auto" />
                        ) : (
                          <X className="h-4 w-4 text-muted-foreground/40 mx-auto" />
                        )
                      ) : (
                        <span className="text-muted-foreground">{item.pro}</span>
                      )}
                    </td>
                    <td className="text-center py-4 px-4">
                      {typeof item.enterprise === 'boolean' ? (
                        item.enterprise ? (
                          <Check className="h-4 w-4 text-primary mx-auto" />
                        ) : (
                          <X className="h-4 w-4 text-muted-foreground/40 mx-auto" />
                        )
                      ) : (
                        <span className="text-muted-foreground">{item.enterprise}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 md:py-20">
        <div className="container max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Pertanyaan Seputar Harga</h2>
            <p className="text-muted-foreground">Masih ragu? Temukan jawabannya di sini.</p>
          </div>
          <div className="space-y-4">
            {[
              { q: 'Apakah ada trial gratis?', a: 'Ya, kami menyediakan trial 7 hari untuk paket Professional tanpa perlu kartu kredit.' },
              { q: 'Bisa upgrade/downgrade paket?', a: 'Tentu. Anda bisa upgrade atau downgrade kapan saja. Perubahan harga akan prorata.' },
              { q: 'Apakah ada biaya setup?', a: 'Tidak ada biaya setup. Semua paket sudah siap pakai setelah registrasi.' },
              { q: 'Bagaimana jika melebihi batas kamar?', a: 'Anda akan diberi notifikasi dan bisa upgrade paket atau membeli tambahan kamar.' },
            ].map((faq, i) => (
              <div key={i} className="flex items-start gap-3 p-4 rounded-lg border bg-card">
                <HelpCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium mb-1">{faq.q}</p>
                  <p className="text-sm text-muted-foreground">{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 border-t">
        <div className="container text-center">
          <h2 className="text-3xl md:text-4xl font-serif mb-4">
            Siap Mulai?
          </h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
            Daftar gratis sekarang dan kelola properti kos Anda dengan lebih profesional.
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
