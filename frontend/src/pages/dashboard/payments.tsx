import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Plus, Search, Wallet, ExternalLink, Check, X, Eye, Loader2, Building2, Smartphone, Landmark,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { formatCurrency, formatDate } from '@/lib/utils';
import api from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import type { Payment, ApiResponse } from '@/types';
import toast from 'react-hot-toast';

const methodIcons: Record<string, typeof Wallet> = {
  QRIS: Wallet,
  VIRTUAL_ACCOUNT: Building2,
  E_WALLET: Smartphone,
  BANK_TRANSFER: Landmark,
  CASH: Wallet,
};

const methodLabels: Record<string, string> = {
  QRIS: 'QRIS',
  VIRTUAL_ACCOUNT: 'Virtual Account',
  E_WALLET: 'E-Wallet',
  BANK_TRANSFER: 'Transfer Bank',
  CASH: 'Tunai',
};

const statusConfig: Record<string, { label: string; variant: 'success' | 'warning' | 'destructive' | 'secondary' | 'info' }> = {
  PAID: { label: 'Berhasil', variant: 'success' },
  PENDING: { label: 'Menunggu', variant: 'warning' },
  FAILED: { label: 'Gagal', variant: 'destructive' },
  EXPIRED: { label: 'Kadaluarsa', variant: 'secondary' },
  REFUNDED: { label: 'Dikembalikan', variant: 'info' },
};

const onlineMethods = ['QRIS', 'VIRTUAL_ACCOUNT', 'E_WALLET', 'BANK_TRANSFER'];

// Load Midtrans Snap script
function loadMidtransScript(clientKey: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.getElementById('midtrans-script')) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.id = 'midtrans-script';
    script.src = 'https://app.sandbox.midtrans.com/snap/snap.js';
    script.setAttribute('data-client-key', clientKey);
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Gagal memuat Midtrans Snap'));
    document.body.appendChild(script);
  });
}

export default function PaymentsPage() {
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Payment[]>([]);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [snapPaymentId, setSnapPaymentId] = useState<string | null>(null);

  // Form state
  const [formMethod, setFormMethod] = useState('QRIS');
  const [formAmount, setFormAmount] = useState('');
  const [formResidentId, setFormResidentId] = useState('');
  const [formInvoiceId, setFormInvoiceId] = useState('');
  const [formNotes, setFormNotes] = useState('');

  const user = useAuthStore((s) => s.user);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (methodFilter) params.set('method', methodFilter);
      params.set('limit', '50');

      const res = await api.get<ApiResponse<Payment[]>>(`/payments?${params}`);
      setData(res.data.data || []);
    } catch (err: any) {
      if (err.response?.status !== 401) {
        setError('Gagal memuat data pembayaran');
      }
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, methodFilter]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const filtered = useMemo(() => {
    if (!search) return data;
    const q = search.toLowerCase();
    return data.filter(
      (p) =>
        p.paymentCode?.toLowerCase().includes(q) ||
        p.resident?.fullName?.toLowerCase().includes(q),
    );
  }, [search, data]);

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const body: any = {
        amount: Number(formAmount),
        method: formMethod,
        notes: formNotes || undefined,
      };
      if (formResidentId) body.residentId = formResidentId;
      if (formInvoiceId) body.invoiceId = formInvoiceId;

      await api.post('/payments', body);
      toast.success('Pembayaran berhasil dicatat');
      setShowForm(false);
      resetForm();
      fetchPayments();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal mencatat pembayaran');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormMethod('QRIS');
    setFormAmount('');
    setFormResidentId('');
    setFormInvoiceId('');
    setFormNotes('');
  };

  const handleSnapPay = async (payment: Payment) => {
    setSnapPaymentId(payment.id);
    try {
      const res = await api.post<ApiResponse<{ token: string; redirectUrl: string; clientKey?: string }>>(
        '/payments/midtrans/snap',
        {
          paymentId: payment.id,
          customerName: payment.resident?.fullName || user?.fullName || 'Customer',
          customerEmail: payment.resident?.email || user?.email || undefined,
          customerPhone: payment.resident?.phone || user?.phone || '',
        },
      );

      const { token, redirectUrl } = res.data.data;

      // Try Snap popup first, fallback to redirect
      try {
        await loadMidtransScript(res.data.data.clientKey || 'SB-Mid-client-xxx');
        const snap = (window as any).snap;
        if (snap?.pay) {
          snap.pay(token, {
            onSuccess: () => {
              toast.success('Pembayaran berhasil!');
              fetchPayments();
            },
            onPending: () => {
              toast('Menunggu pembayaran...');
              fetchPayments();
            },
            onError: () => {
              toast.error('Pembayaran gagal, silakan coba lagi');
              fetchPayments();
            },
            onClose: () => {
              setSnapPaymentId(null);
            },
          });
          return;
        }
      } catch {
        // Fallback to redirect
      }

      // Fallback: redirect
      window.open(redirectUrl, '_blank');
      toast.success('Halaman pembayaran dibuka di tab baru');
      setSnapPaymentId(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal memproses pembayaran online');
      setSnapPaymentId(null);
    }
  };

  const handleMarkPaid = async (id: string) => {
    try {
      await api.post(`/payments/${id}/refund`, { reason: 'Manual confirmation' });
      toast.success('Pembayaran dikonfirmasi');
      fetchPayments();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal mengkonfirmasi');
    }
  };

  const handleCancel = async (id: string) => {
    if (!window.confirm('Yakin ingin membatalkan pembayaran ini?')) return;
    try {
      await api.post(`/payments/${id}/refund`, { reason: 'Cancelled by owner' });
      toast.success('Pembayaran dibatalkan');
      fetchPayments();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal membatalkan');
    }
  };

  const MethodIcon = ({ method }: { method: string }) => {
    const Icon = methodIcons[method] || Wallet;
    return <Icon className="h-3.5 w-3.5" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Pembayaran</h1>
          <p className="text-muted-foreground">Riwayat pembayaran penghuni.</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" /> Catat Pembayaran
        </Button>
      </div>

      {/* Create Payment Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Catat Pembayaran Baru</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreatePayment} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Metode Pembayaran</label>
                  <select
                    value={formMethod}
                    onChange={(e) => setFormMethod(e.target.value)}
                    className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    {Object.entries(methodLabels).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Jumlah (Rp)</label>
                  <Input
                    type="number"
                    placeholder="Contoh: 1500000"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">ID Penghuni (opsional)</label>
                  <Input
                    placeholder="UUID penghuni"
                    value={formResidentId}
                    onChange={(e) => setFormResidentId(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">ID Invoice (opsional)</label>
                  <Input
                    placeholder="UUID invoice"
                    value={formInvoiceId}
                    onChange={(e) => setFormInvoiceId(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Catatan (opsional)</label>
                <Input
                  placeholder="Catatan pembayaran"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                />
              </div>
              <div className="flex gap-3">
                <Button type="submit" disabled={submitting || !formAmount}>
                  {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Simpan Pembayaran
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); resetForm(); }}>
                  Batal
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari kode atau penghuni..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Semua Metode</option>
          {Object.entries(methodLabels).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Semua Status</option>
          <option value="PAID">Berhasil</option>
          <option value="PENDING">Menunggu</option>
          <option value="FAILED">Gagal</option>
          <option value="EXPIRED">Kadaluarsa</option>
          <option value="REFUNDED">Dikembalikan</option>
        </select>
      </div>

      {loading ? (
        <Card>
          <CardContent className="p-0">
            <div className="animate-pulse divide-y">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-4 flex gap-4">
                  <div className="h-4 bg-muted rounded w-24" />
                  <div className="h-4 bg-muted rounded w-32" />
                  <div className="h-4 bg-muted rounded w-20" />
                  <div className="h-4 bg-muted rounded w-24" />
                  <div className="h-6 bg-muted rounded-full w-20" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <p className="text-destructive mb-2">{error}</p>
            <Button variant="outline" onClick={fetchPayments}>Coba Lagi</Button>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Wallet className="h-16 w-16 text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-semibold">Belum Ada Pembayaran</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {search || methodFilter || statusFilter
                ? 'Tidak ada pembayaran yang cocok.'
                : 'Belum ada transaksi pembayaran.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kode</TableHead>
                  <TableHead>Penghuni</TableHead>
                  <TableHead>Metode</TableHead>
                  <TableHead>Jumlah</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((payment) => {
                  const cfg = statusConfig[payment.status];
                  return (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium font-mono">{payment.paymentCode}</TableCell>
                      <TableCell>{payment.resident?.fullName || '-'}</TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <MethodIcon method={payment.method} />
                          {methodLabels[payment.method] || payment.method}
                        </div>
                      </TableCell>
                      <TableCell>{formatCurrency(payment.amount)}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {payment.paidAt ? formatDate(payment.paidAt) : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={cfg?.variant || 'secondary'}>{cfg?.label || payment.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {onlineMethods.includes(payment.method) && payment.status === 'PENDING' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-primary"
                              onClick={() => handleSnapPay(payment)}
                              disabled={snapPaymentId === payment.id}
                            >
                              {snapPaymentId === payment.id ? (
                                <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
                              ) : (
                                <ExternalLink className="h-3.5 w-3.5 mr-1" />
                              )}
                              {snapPaymentId === payment.id ? 'Memproses...' : 'Bayar Online'}
                            </Button>
                          )}
                          {payment.method === 'CASH' && payment.status === 'PENDING' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-green-500"
                              onClick={() => handleMarkPaid(payment.id)}
                            >
                              <Check className="h-3.5 w-3.5 mr-1" /> Konfirmasi
                            </Button>
                          )}
                          {payment.status === 'PENDING' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive"
                              onClick={() => handleCancel(payment.id)}
                            >
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          )}
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
