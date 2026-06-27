import { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Clock,
  Building2,
  MessageSquare,
  ChevronRight,
  Check,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

const contactInfo = [
  {
    icon: Mail,
    label: 'Email',
    value: 'hello@koscanggih.com',
    desc: 'Kami reply dalam 1-2 jam kerja',
    href: 'mailto:hello@koscanggih.com',
  },
  {
    icon: Phone,
    label: 'Telepon',
    value: '+62 812 3456 7890',
    desc: 'Senin - Jumat, 09:00 - 18:00',
    href: 'tel:+6281234567890',
  },
  {
    icon: MapPin,
    label: 'Kantor',
    value: 'Jl. Contoh No. 123, Jakarta Selatan',
    desc: 'Indonesia, 12345',
    href: '#',
  },
];

const faqLinks = [
  { q: 'Bagaimana cara memulai?', to: '/faq' },
  { q: 'Apa saja paket harga?', to: '/pricing' },
  { q: 'Fitur apa saja yang tersedia?', to: '/features' },
];

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div>
      {/* Header */}
      <section className="relative pt-20 pb-16 md:pt-28 md:pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="container relative text-center">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-100/60 dark:bg-emerald-900/30 px-3.5 py-1.5 rounded-full mb-4">Kontak</span>
          <h1 className="text-4xl md:text-5xl font-serif tracking-tight mb-6">
            Hubungi Kami
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Punya pertanyaan, saran, atau butuh bantuan? Tim kami siap membantu Anda. Kami akan merespon dalam
            waktu 1-2 jam kerja.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="pb-16 md:pb-20">
        <div className="container">
          <div className="grid lg:grid-cols-5 gap-10 max-w-5xl mx-auto">
            {/* Left - Info */}
            <div className="lg:col-span-2 space-y-8">
              <div>
                <h2 className="text-xl font-semibold mb-6">Informasi Kontak</h2>
                <div className="space-y-5">
                  {contactInfo.map((info) => (
                    <a
                      key={info.label}
                      href={info.href}
                      className="flex items-start gap-4 group"
                    >
                      <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                        <info.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm text-muted-foreground">{info.label}</p>
                        <p className="font-semibold group-hover:text-primary transition-colors">{info.value}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{info.desc}</p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-xl font-semibold mb-4">Jam Operasional</h2>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Senin - Jumat</span>
                    <span className="font-medium">09:00 - 18:00</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Sabtu</span>
                    <span className="font-medium">09:00 - 14:00</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Minggu & Libur</span>
                    <span className="font-medium">Tutup</span>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-xl font-semibold mb-4">Link Cepat</h2>
                <div className="space-y-2">
                  {faqLinks.map((link) => (
                    <a
                      key={link.q}
                      href={link.to}
                      className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent transition-colors group"
                    >
                      <span className="text-sm font-medium">{link.q}</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Right - Form */}
            <div className="lg:col-span-3">
              <Card>
                <CardContent className="p-6 md:p-8">
                  {submitted ? (
                    <div className="text-center py-12">
                      <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <Check className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="text-xl font-semibold mb-2">Pesan Terkirim!</h3>
                      <p className="text-muted-foreground mb-6">
                        Terima kasih! Kami akan membalas pesan Anda dalam 1-2 jam kerja.
                      </p>
                      <Button variant="outline" onClick={() => setSubmitted(false)}>
                        Kirim Pesan Lagi
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div className="text-center mb-6">
                        <h2 className="text-xl font-semibold">Kirim Pesan</h2>
                        <p className="text-sm text-muted-foreground mt-1">
                          Isi form di bawah dan tim kami akan segera menghubungi Anda.
                        </p>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Nama Lengkap</label>
                          <Input placeholder="Budi Santoso" required />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Email</label>
                          <Input type="email" placeholder="budi@email.com" required />
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">No. Telepon</label>
                          <Input type="tel" placeholder="+62 812 3456 7890" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Subjek</label>
                          <Input placeholder="Contoh: Informasi Paket" required />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Pesan</label>
                        <textarea
                          className="flex min-h-[120px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-y"
                          placeholder="Tulis pesan Anda di sini..."
                          required
                        />
                      </div>

                      <Button type="submit" size="lg" className="gap-2 w-full sm:w-auto">
                        <Send className="h-4 w-4" /> Kirim Pesan
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Map / Location */}
      <section className="py-16 bg-muted/30 border-y">
        <div className="container text-center">
          <Building2 className="h-12 w-12 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-3">Kunjungi Kantor Kami</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Jl. Contoh No. 123, Jakarta Selatan, Indonesia 12345
          </p>
          <div className="h-64 rounded-xl border bg-card flex items-center justify-center max-w-4xl mx-auto">
            <div className="text-center">
              <MapPin className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Peta akan ditampilkan di sini</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 border-t">
        <div className="container text-center">
          <h2 className="text-3xl md:text-4xl font-serif mb-4">
            Siap Modernisasi Bisnis Kos Anda?
          </h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
            Daftar gratis sekarang dan kelola properti kos dengan lebih profesional.
          </p>
          <a href="/register">
            <Button size="xl" className="bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg">
              Mulai Gratis <MessageSquare className="h-5 w-5 ml-2" />
            </Button>
          </a>
        </div>
      </section>
    </div>
  );
}
