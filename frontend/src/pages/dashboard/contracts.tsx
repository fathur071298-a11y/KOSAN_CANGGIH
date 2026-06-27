import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Plus, Search, FileText, Download, Pen, X, Calendar, Loader2,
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
import type { Contract, ApiResponse, Resident, Room } from '@/types';
import toast from 'react-hot-toast';

interface ContractFormData {
  residentId: string;
  roomId: string;
  startDate: string;
  endDate: string;
  monthlyRent: string;
  depositAmount: string;
}

const defaultForm: ContractFormData = {
  residentId: '',
  roomId: '',
  startDate: '',
  endDate: '',
  monthlyRent: '',
  depositAmount: '',
};

const statusConfig: Record<string, { label: string; variant: 'success' | 'secondary' | 'destructive' }> = {
  ACTIVE: { label: 'Aktif', variant: 'success' },
  EXPIRED: { label: 'Kadaluarsa', variant: 'secondary' },
  TERMINATED: { label: 'Dihentikan', variant: 'destructive' },
};

export default function ContractsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [data, setData] = useState<Contract[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<ContractFormData>(defaultForm);
  const [residents, setResidents] = useState<Resident[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [terminateTarget, setTerminateTarget] = useState<Contract | null>(null);

  const filtered = useMemo(() => {
    return data.filter((c) => {
      const matchSearch = c.contractNumber.toLowerCase().includes(search.toLowerCase()) ||
        (c.resident?.fullName || '').toLowerCase().includes(search.toLowerCase());
      const matchStatus = !statusFilter || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [search, statusFilter, data]);

  const fetchContracts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      params.set('limit', '100');

      const res = await api.get<ApiResponse<Contract[]>>(`/contracts?${params}`);
      setData(res.data.data || []);
    } catch (err: any) {
      if (err.response?.status !== 401) {
        toast.error('Gagal memuat data kontrak');
      }
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  const fetchResidents = useCallback(async () => {
    try {
      const res = await api.get<ApiResponse<Resident[]>>('/residents?limit=200');
      setResidents(res.data.data || []);
    } catch {
      // silent
    }
  }, []);

  const fetchRooms = useCallback(async () => {
    try {
      const res = await api.get<ApiResponse<Room[]>>('/rooms?limit=200');
      setRooms(res.data.data || []);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  useEffect(() => {
    if (showModal) {
      fetchResidents();
      fetchRooms();
    }
  }, [showModal, fetchResidents, fetchRooms]);

  const openCreate = () => {
    setForm(defaultForm);
    setShowModal(true);
  };

  const handleCreateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/contracts', {
        residentId: form.residentId,
        roomId: form.roomId,
        startDate: form.startDate,
        endDate: form.endDate,
        monthlyRent: Number(form.monthlyRent),
        depositAmount: Number(form.depositAmount),
      });
      toast.success('Kontrak berhasil dibuat');
      setShowModal(false);
      await fetchContracts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal membuat kontrak');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSign = async (id: string) => {
    try {
      await api.patch(`/contracts/${id}/sign-owner`);
      toast.success('Kontrak berhasil ditandatangani');
      await fetchContracts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menandatangani kontrak');
    }
  };

  const handleTerminateConfirm = async () => {
    if (!terminateTarget) return;
    setSubmitting(true);
    try {
      await api.put(`/contracts/${terminateTarget.id}`, { notes: 'Terminated by owner' });
      toast.success('Kontrak berhasil dihentikan');
      setTerminateTarget(null);
      await fetchContracts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menghentikan kontrak');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGeneratePdf = async (id: string) => {
    try {
      const pdfUrl = `/api/v1/contracts/${id}/pdf`;
      window.open(pdfUrl, '_blank');
      toast.success('PDF dibuka di tab baru');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal membuat PDF');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Kontrak Digital</h1>
          <p className="text-muted-foreground">Kelola kontrak digital penghuni.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" /> Buat Kontrak
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Cari no. kontrak atau nama penghuni..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Semua Status</option>
          <option value="ACTIVE">Aktif</option>
          <option value="EXPIRED">Kadaluarsa</option>
          <option value="TERMINATED">Dihentikan</option>
        </select>
      </div>

      {loading ? (
        <Card>
          <CardContent className="p-0">
            <div className="animate-pulse divide-y">{Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="p-4 flex gap-4">
                <div className="h-4 bg-muted rounded w-28" />
                <div className="h-4 bg-muted rounded w-32" />
                <div className="h-4 bg-muted rounded w-20" />
                <div className="h-4 bg-muted rounded w-24" />
                <div className="h-6 bg-muted rounded-full w-20" />
              </div>
            ))}</div>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileText className="h-16 w-16 text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-semibold">Belum Ada Kontrak</h3>
            <p className="text-sm text-muted-foreground mt-1">Buat kontrak digital untuk penyewa Anda.</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>No. Kontrak</TableHead>
                  <TableHead>Penyewa</TableHead>
                  <TableHead>Kamar</TableHead>
                  <TableHead>Mulai</TableHead>
                  <TableHead>Selesai</TableHead>
                  <TableHead>Sewa</TableHead>
                  <TableHead>TTD</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((contract) => {
                  const cfg = statusConfig[contract.status];
                  return (
                    <TableRow key={contract.id}>
                      <TableCell className="font-medium font-mono">{contract.contractNumber}</TableCell>
                      <TableCell>{contract.resident?.fullName || '-'}</TableCell>
                      <TableCell>{contract.room?.roomNumber || '-'}</TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(contract.startDate)}</TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(contract.endDate)}</TableCell>
                      <TableCell>{formatCurrency(contract.monthlyRent)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {contract.signedByOwner && contract.signedByTenant ? (
                            <Badge variant="success" className="text-xs">Lengkap</Badge>
                          ) : (
                            <Badge variant="warning" className="text-xs">Belum</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={cfg?.variant || 'secondary'}>{cfg?.label || contract.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {contract.pdfUrl ? (
                            <Button variant="ghost" size="sm" asChild>
                              <a href={contract.pdfUrl} download>
                                <Download className="h-3.5 w-3.5 mr-1" /> PDF
                              </a>
                            </Button>
                          ) : (
                            <Button variant="ghost" size="sm" onClick={() => handleGeneratePdf(contract.id)}>
                              <Download className="h-3.5 w-3.5 mr-1" /> PDF
                            </Button>
                          )}
                          {contract.status === 'ACTIVE' && !contract.signedByOwner && (
                            <Button variant="ghost" size="sm" className="text-green-500" onClick={() => handleSign(contract.id)}>
                              <Pen className="h-3.5 w-3.5 mr-1" /> Tanda Tangan
                            </Button>
                          )}
                          {contract.status === 'ACTIVE' && (
                            <Button variant="ghost" size="sm" className="text-red-500" onClick={() => setTerminateTarget(contract)}>
                              <X className="h-3.5 w-3.5 mr-1" /> Hentikan
                            </Button>
                          )}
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

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => !submitting && setShowModal(false)}>
          <Card className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Buat Kontrak Baru</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => !submitting && setShowModal(false)} disabled={submitting}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateContract} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Penghuni</label>
                    <select
                      value={form.residentId}
                      onChange={(e) => setForm({ ...form, residentId: e.target.value })}
                      className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      required
                      disabled={submitting}
                    >
                      <option value="">Pilih Penghuni</option>
                      {residents.map((r) => (
                        <option key={r.id} value={r.id}>{r.fullName}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Kamar</label>
                    <select
                      value={form.roomId}
                      onChange={(e) => setForm({ ...form, roomId: e.target.value })}
                      className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      required
                      disabled={submitting}
                    >
                      <option value="">Pilih Kamar</option>
                      {rooms.map((r) => (
                        <option key={r.id} value={r.id}>{r.roomNumber}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Tanggal Mulai</label>
                    <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required disabled={submitting} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Tanggal Selesai</label>
                    <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required disabled={submitting} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Sewa Bulanan</label>
                    <Input type="number" min="0" value={form.monthlyRent} onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })} required disabled={submitting} placeholder="1500000" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Deposit</label>
                    <Input type="number" min="0" value={form.depositAmount} onChange={(e) => setForm({ ...form, depositAmount: e.target.value })} required disabled={submitting} placeholder="1500000" />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setShowModal(false)} disabled={submitting}>Batal</Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Buat Kontrak
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      <ConfirmModal
        open={!!terminateTarget}
        title="Akhiri Kontrak"
        message={`Yakin ingin mengakhiri kontrak "${terminateTarget?.contractNumber}"?`}
        variant="destructive"
        confirmLabel="Ya, Akhiri"
        cancelLabel="Batal"
        loading={submitting}
        onConfirm={handleTerminateConfirm}
        onCancel={() => setTerminateTarget(null)}
      />
    </div>
  );
}
