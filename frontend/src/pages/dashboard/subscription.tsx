import { useState } from 'react';
import {
  Check, X, CreditCard, Building2, Crown, AlertCircle, Download,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate } from '@/lib/utils';

const currentPlan = {
  name: 'Pro', slug: 'pro', price: 99000, period: 'bulan',
  maxRooms: 50, maxProperties: 5, maxStaff: 3,
  features: [
    '5 properti', '50 kamar', 'Pembayaran otomatis (Midtrans)', 'Laporan keuangan',
    'Kontrak digital', 'Notifikasi real-time', 'Multi staf (3 akun)', 'Export data',
  ],
  startDate: '2026-01-01', nextBilling: '2026-07-15',
};

const plans = [
  {
    name: 'Pemula', slug: 'starter', price: 0, period: '',
    maxRooms: 10, maxProperties: 1, maxStaff: 1,
    features: ['1 properti', '10 kamar', 'Data penghuni', 'Catat pembayaran manual'],
    popular: false,
  },
  {
    name: 'Pro', slug: 'pro', price: 99000, period: 'bulan',
    maxRooms: 50, maxProperties: 5, maxStaff: 3,
    features: [
      '5 properti', '50 kamar', 'Pembayaran otomatis (Midtrans)', 'Laporan keuangan',
      'Kontrak digital', 'Notifikasi real-time', 'Multi staf (3 akun)', 'Export data',
    ],
    popular: true,
  },
  {
    name: 'Enterprise', slug: 'enterprise', price: 299000, period: 'bulan',
    maxRooms: 999, maxProperties: 999, maxStaff: 999,
    features: [
      'Unlimited properti', 'Unlimited kamar', 'Semua fitur Pro', 'API akses',
      'Prioritas support 24/7', 'Kustom fitur', 'White label',
    ],
    popular: false,
  },
];

const billingHistory = [
  { id: 'b1', date: '2026-06-15', amount: 99000, status: 'PAID' as const, invoice: 'INV-SUB-006' },
  { id: 'b2', date: '2026-05-15', amount: 99000, status: 'PAID' as const, invoice: 'INV-SUB-005' },
  { id: 'b3', date: '2026-04-15', amount: 99000, status: 'PAID' as const, invoice: 'INV-SUB-004' },
  { id: 'b4', date: '2026-03-15', amount: 99000, status: 'PAID' as const, invoice: 'INV-SUB-003' },
];

export default function SubscriptionPage() {
  const [selectedPlan, setSelectedPlan] = useState('');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Langganan</h1>
        <p className="text-muted-foreground">Kelola paket langganan dan tagihan Anda.</p>
      </div>

      <Card className="relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <CardContent className="p-6 relative">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-primary/10">
                <Crown className="h-7 w-7 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold">Paket {currentPlan.name}</h2>
                  <Badge variant="success">Aktif</Badge>
                </div>
                <p className="text-3xl font-bold mt-1">
                  {formatCurrency(currentPlan.price)}
                  <span className="text-sm font-normal text-muted-foreground">/{currentPlan.period}</span>
                </p>
                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <span>Mulai: {formatDate(currentPlan.startDate)}</span>
                  <span>Tagihan berikutnya: {formatDate(currentPlan.nextBilling)}</span>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {currentPlan.features.slice(0, 4).map((f) => (
                    <Badge key={f} variant="secondary" className="text-xs">{f}</Badge>
                  ))}
                  <Badge variant="secondary" className="text-xs">+{currentPlan.features.length - 4} lainnya</Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pilih Paket</CardTitle>
          <CardDescription>Bandingkan fitur dan pilih paket yang sesuai.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            {plans.map((plan) => {
              const isCurrent = plan.slug === currentPlan.slug;
              const isSelected = selectedPlan === plan.slug;
              return (
                <div
                  key={plan.slug}
                  className={`relative rounded-xl border p-5 transition-all ${
                    isCurrent
                      ? 'border-primary ring-1 ring-primary'
                      : isSelected
                        ? 'border-primary/50'
                        : 'hover:border-border/80'
                  } ${plan.popular && !isCurrent ? 'border-primary/30' : ''}`}
                >
                  {plan.popular && !isCurrent && (
                    <Badge variant="info" className="absolute -top-2.5 left-1/2 -translate-x-1/2">Populer</Badge>
                  )}
                  {isCurrent && (
                    <Badge variant="success" className="absolute -top-2.5 left-1/2 -translate-x-1/2">Aktif</Badge>
                  )}
                  <h3 className="font-semibold">{plan.name}</h3>
                  <p className="text-2xl font-bold mt-1">
                    {plan.price === 0 ? 'Gratis' : formatCurrency(plan.price)}
                    {plan.period && <span className="text-sm font-normal text-muted-foreground">/{plan.period}</span>}
                  </p>
                  <ul className="space-y-2 mt-4">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full mt-6"
                    variant={isCurrent ? 'outline' : isSelected ? 'default' : 'outline'}
                    disabled={isCurrent}
                    onClick={() => setSelectedPlan(plan.slug)}
                  >
                    {isCurrent ? 'Paket Saat Ini' : isSelected ? 'Pilih' : 'Pilih Paket'}
                  </Button>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat Tagihan</CardTitle>
          <CardDescription>Riwayat pembayaran langganan Anda.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead>Jumlah</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {billingHistory.map((bill) => (
                <TableRow key={bill.id}>
                  <TableCell className="font-mono text-sm">{bill.invoice}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(bill.date)}</TableCell>
                  <TableCell>{formatCurrency(bill.amount)}</TableCell>
                  <TableCell><Badge variant="success">Lunas</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">
                      <Download className="h-3.5 w-3.5 mr-1" /> PDF
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="p-2.5 rounded-lg bg-destructive/10">
              <AlertCircle className="h-5 w-5 text-destructive" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">Batalkan Langganan</h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                Pembatalan akan berlaku setelah periode berakhir. Data Anda akan tetap aman.
              </p>
            </div>
            <Button variant="outline" size="sm" className="text-destructive border-destructive/30 hover:bg-destructive/10">
              Batalkan Langganan
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
