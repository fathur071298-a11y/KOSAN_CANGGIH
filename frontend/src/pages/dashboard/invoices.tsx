import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Plus, Search, Receipt, Check, AlertTriangle, X, Eye, Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { formatCurrency, formatDate } from '@/lib/utils';
import api from '@/lib/api';
import type { Invoice, ApiResponse } from '@/types';
import toast from 'react-hot-toast';

const months = [
  { value: 1, label: 'Januari' }, { value: 2, label: 'Februari' }, { value: 3, label: 'Maret' },
  { value: 4, label: 'April' }, { value: 5, label: 'Mei' }, { value: 6, label: 'Juni' },
  { value: 7, label: 'Juli' }, { value: 8, label: 'Agustus' }, { value: 9, label: 'September' },
  { value: 10, label: 'Oktober' }, { value: 11, label: 'November' }, { value: 12, label: 'Desember' },
];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

const statusConfig: Record<string, { label: string; variant: 'success' | 'warning' | 'destructive' | 'secondary' }> = {
  PAID: { label: 'Lunas', variant: 'success' },
  PENDING: { label: 'Menunggu', variant: 'warning' },
  OVERDUE: { label: 'Terlambat', variant: 'destructive' },
  CANCELLED: { label: 'Dibatalkan', variant: 'secondary' },
};

export default function InvoicesPage() {
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [yearFilter, setYearFilter] = useState(String(currentYear));
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Invoice[]>([]);
  const [error, setError] = useState('');

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showPenaltyFor, setShowPenaltyFor] = useState<string | null>(null);
  const [showDetailFor, setShowDetailFor] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formResidentId, setFormResidentId] = useState('');
  const [formMonth, setFormMonth] = useState(String(new Date().getMonth() + 1));
  const [formYear, setFormYear] = useState(String(currentYear));
  const [formAmount, setFormAmount] = useState('');
  const [formDueDate, setFormDueDate] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [penaltyAmount, setPenaltyAmount] = useState('');

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (monthFilter) params.set('month', monthFilter);
      if (yearFilter) params.set('year', yearFilter);
      params.set('limit', '100');

      const res = await api.get<ApiResponse<Invoice[]>>(`/invoices?${params}`);
      setData(res.data.data || []);
    } catch (err: any) {
      if (err.response?.status !== 401) {
        setError('Gagal memuat data tagihan');
      }
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, monthFilter, yearFilter]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const filtered = useMemo(() => {
    if (!search) return data;
    const q = search.toLowerCase();
    return data.filter(
      (inv) =>
        inv.invoiceNumber.toLowerCase().includes(q) ||
        (inv.resident?.fullName || '').toLowerCase().includes(q),
    );
  }, [search, data]);

  const handleMarkPaid = async (id: string) => {
    try {
      await api.patch(`/invoices/${id}/status`, { status: 'PAID' });
      toast.success('Tagihan ditandai lunas');
      fetchInvoices();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menandai lunas');
    }
  };

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setSubmitting(true);
    try {
      await api.patch(`/invoices/${cancelTarget}/status`, { status: 'CANCELLED' });
      toast.success('Tagihan dibatalkan');
      setCancelTarget(null);
      fetchInvoices();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal membatalkan tagihan');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/invoices', {
        residentId: formResidentId,
        month: Number(formMonth),
        year: Number(formYear),
        amount: Number(formAmount),
        dueDate: formDueDate,
        description: formDescription || undefined,
      });
      toast.success('Tagihan berhasil dibuat');
      setShowCreateForm(false);
      resetCreateForm();
      fetchInvoices();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal membuat tagihan');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddPenalty = async (id: string) => {
    if (!penaltyAmount || Number(penaltyAmount) <= 0) {
      toast.error('Masukkan jumlah denda yang valid');
      return;
    }
    setSubmitting(true);
    try {
      await api.patch(`/invoices/${id}/penalty`, { amount: Number(penaltyAmount) });
      toast.success('Denda berhasil ditambahkan');
      setShowPenaltyFor(null);
      setPenaltyAmount('');
      fetchInvoices();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menambahkan denda');
    } finally {
      setSubmitting(false);
    }
  };

  const resetCreateForm = () => {
    setFormResidentId('');
    setFormMonth(String(new Date().getMonth() + 1));
    setFormYear(String(currentYear));
    setFormAmount('');
    setFormDueDate('');
    setFormDescription('');
  };

  const detailInvoice = data.find((inv) => inv.id === showDetailFor);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Tagihan</h1>
          <p className="text-muted-foreground">Kelola tagihan bulanan penghuni.</p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          <Plus className="h-4 w-4 mr-2" /> Buat Tagihan
        </Button>
      </div>

      {/* Create Invoice Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setShowCreateForm(false)} />
          <Card className="relative w-full max-w-lg mx-4 shadow-2xl animate-in fade-in zoom-in-95">
            <CardHeader>
              <CardTitle>Buat Tagihan Baru</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateInvoice} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">ID Penghuni</label>
                    <Input
                      placeholder="UUID penghuni"
                      value={formResidentId}
                      onChange={(e) => setFormResidentId(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Jumlah (Rp)</label>
                    <Input
                      type="number"
                      placeholder="1500000"
                      value={formAmount}
                      onChange={(e) => setFormAmount(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Bulan</label>
                    <select
                      value={formMonth}
                      onChange={(e) => setFormMonth(e.target.value)}
                      className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm"
                    >
                      {months.map((m) => (<option key={m.value} value={m.value}>{m.label}</option>))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Tahun</label>
                    <select
                      value={formYear}
                      onChange={(e) => setFormYear(e.target.value)}
                      className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm"
                    >
                      {years.map((y) => (<option key={y} value={y}>{y}</option>))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Jatuh Tempo</label>
                    <Input
                      type="date"
                      value={formDueDate}
                      onChange={(e) => setFormDueDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Deskripsi (opsional)</label>
                    <Input
                      placeholder="Biaya listrik, kebersihan, dll"
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button type="submit" disabled={submitting}>
                    {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Simpan
                  </Button>
                  <Button type="button" variant="outline" onClick={() => { setShowCreateForm(false); resetCreateForm(); }}>
                    Batal
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Penalty Modal */}
      {showPenaltyFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => { setShowPenaltyFor(null); setPenaltyAmount(''); }} />
          <Card className="relative w-full max-w-sm mx-4 shadow-2xl animate-in fade-in zoom-in-95">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">Tambah Denda</h3>
              <div className="space-y-2 mb-4">
                <label className="text-sm font-medium">Jumlah Denda (Rp)</label>
                <Input
                  type="number"
                  placeholder="50000"
                  value={penaltyAmount}
                  onChange={(e) => setPenaltyAmount(e.target.value)}
                />
              </div>
              <div className="flex gap-3">
                <Button onClick={() => handleAddPenalty(showPenaltyFor)} disabled={submitting}>
                  {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Simpan
                </Button>
                <Button variant="outline" onClick={() => { setShowPenaltyFor(null); setPenaltyAmount(''); }}>
                  Batal
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailFor && detailInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setShowDetailFor(null)} />
          <Card className="relative w-full max-w-lg mx-4 shadow-2xl animate-in fade-in zoom-in-95">
            <CardHeader>
              <CardTitle>Detail Tagihan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-muted-foreground">No. Tagihan</span>
                  <p className="font-medium font-mono">{detailInvoice.invoiceNumber}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Penghuni</span>
                  <p className="font-medium">{detailInvoice.resident?.fullName || '-'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Periode</span>
                  <p className="font-medium">{months.find((m) => m.value === detailInvoice.month)?.label || detailInvoice.month} {detailInvoice.year}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Jumlah</span>
                  <p className="font-medium">{formatCurrency(detailInvoice.amount)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Denda</span>
                  <p className={`font-medium ${detailInvoice.penaltyAmount > 0 ? 'text-red-500' : ''}`}>
                    {detailInvoice.penaltyAmount > 0 ? formatCurrency(detailInvoice.penaltyAmount) : '-'}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Jatuh Tempo</span>
                  <p className="font-medium">{formatDate(detailInvoice.dueDate)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant={statusConfig[detailInvoice.status]?.variant || 'secondary'}>
                    {statusConfig[detailInvoice.status]?.label || detailInvoice.status}
                  </Badge>
                </div>
                <div>
                  <span className="text-muted-foreground">Dibayar Pada</span>
                  <p className="font-medium">{detailInvoice.paidAt ? formatDate(detailInvoice.paidAt) : '-'}</p>
                </div>
              </div>
              {detailInvoice.description && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Deskripsi</span>
                  <p className="mt-1">{detailInvoice.description}</p>
                </div>
              )}
              {detailInvoice.items && detailInvoice.items.length > 0 && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Item Tagihan</span>
                  <div className="mt-1 space-y-1">
                    {detailInvoice.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>{item.name}</span>
                        <span className="font-medium">{formatCurrency(item.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {detailInvoice.payments && detailInvoice.payments.length > 0 && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Pembayaran</span>
                  <div className="mt-1 space-y-1">
                    {detailInvoice.payments.map((p) => (
                      <div key={p.id} className="flex justify-between text-sm">
                        <span className="font-mono text-xs">{p.paymentCode}</span>
                        <span className="font-medium">{formatCurrency(p.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex justify-end">
                <Button variant="outline" onClick={() => setShowDetailFor(null)}>Tutup</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Cari tagihan atau penghuni..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <select value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
          <option value="">Semua Bulan</option>
          {months.map((m) => (<option key={m.value} value={m.value}>{m.label}</option>))}
        </select>
        <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
          {years.map((y) => (<option key={y} value={y}>{y}</option>))}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
          <option value="">Semua Status</option>
          <option value="PENDING">Menunggu</option>
          <option value="PAID">Lunas</option>
          <option value="OVERDUE">Terlambat</option>
          <option value="CANCELLED">Dibatalkan</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <Card><CardContent className="p-0"><div className="animate-pulse divide-y">{Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="p-4 flex gap-4">
            <div className="h-4 bg-muted rounded w-28" />
            <div className="h-4 bg-muted rounded w-32" />
            <div className="h-4 bg-muted rounded w-20" />
            <div className="h-4 bg-muted rounded w-24" />
            <div className="h-6 bg-muted rounded-full w-20" />
          </div>
        ))}</div></CardContent></Card>
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <p className="text-destructive mb-2">{error}</p>
            <Button variant="outline" onClick={fetchInvoices}>Coba Lagi</Button>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Receipt className="h-16 w-16 text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-semibold">Belum Ada Tagihan</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {search || monthFilter || yearFilter || statusFilter ? 'Tidak ada tagihan yang cocok.' : 'Buat tagihan untuk penghuni Anda.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>No. Tagihan</TableHead>
                  <TableHead>Penghuni</TableHead>
                  <TableHead>Periode</TableHead>
                  <TableHead>Jumlah</TableHead>
                  <TableHead>Denda</TableHead>
                  <TableHead>Jatuh Tempo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((inv) => {
                  const cfg = statusConfig[inv.status];
                  const monthName = months.find((m) => m.value === inv.month)?.label || `Bulan ${inv.month}`;
                  return (
                    <TableRow key={inv.id}>
                      <TableCell className="font-medium font-mono">{inv.invoiceNumber}</TableCell>
                      <TableCell>{inv.resident?.fullName || '-'}</TableCell>
                      <TableCell className="text-muted-foreground">{monthName} {inv.year}</TableCell>
                      <TableCell>{formatCurrency(inv.amount)}</TableCell>
                      <TableCell className={inv.penaltyAmount > 0 ? 'text-red-500' : 'text-muted-foreground'}>
                        {inv.penaltyAmount > 0 ? formatCurrency(inv.penaltyAmount) : '-'}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(inv.dueDate)}</TableCell>
                      <TableCell>
                        <Badge variant={cfg?.variant || 'secondary'}>{cfg?.label || inv.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {inv.status === 'PENDING' && (
                            <>
                              <Button variant="ghost" size="sm" className="text-green-500" onClick={() => handleMarkPaid(inv.id)}>
                                <Check className="h-3.5 w-3.5 mr-1" /> Lunas
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setCancelTarget(inv.id)}>
                                <X className="h-3.5 w-3.5" />
                              </Button>
                            </>
                          )}
                          {inv.status === 'OVERDUE' && (
                            <Button variant="ghost" size="sm" className="text-orange-500" onClick={() => { setShowPenaltyFor(inv.id); setPenaltyAmount(''); }}>
                              <AlertTriangle className="h-3.5 w-3.5 mr-1" /> Denda
                            </Button>
                          )}
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setShowDetailFor(inv.id)}>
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

      {/* Cancel Confirm Modal */}
      <ConfirmModal
        open={!!cancelTarget}
        title="Batalkan Tagihan"
        message="Yakin ingin membatalkan tagihan ini?"
        confirmLabel="Ya, Batalkan"
        variant="destructive"
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
        loading={submitting}
      />
    </div>
  );
}
