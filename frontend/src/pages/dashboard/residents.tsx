import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Plus, Search, Users, Phone, X, Eye, Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { formatCurrency, formatDate } from '@/lib/utils';
import api from '@/lib/api';
import type { Resident, ApiResponse, Room } from '@/types';
import toast from 'react-hot-toast';

interface ResidentFormData {
  fullName: string;
  nik: string;
  phone: string;
  email: string;
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
  roomId: string;
  checkInDate: string;
}

const defaultForm: ResidentFormData = {
  fullName: '',
  nik: '',
  phone: '',
  email: '',
  address: '',
  emergencyContact: '',
  emergencyPhone: '',
  roomId: '',
  checkInDate: '',
};

export default function ResidentsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [data, setData] = useState<Resident[]>([]);
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState<Resident | null>(null);
  const [editing, setEditing] = useState<Resident | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Resident | null>(null);
  const [form, setForm] = useState<ResidentFormData>(defaultForm);

  const filtered = useMemo(() => {
    return data.filter((r) => {
      const matchSearch = r.fullName.toLowerCase().includes(search.toLowerCase()) ||
        (r.nik || '').includes(search) || r.phone.includes(search);
      const matchStatus = statusFilter === '' ||
        (statusFilter === 'active' && r.status) ||
        (statusFilter === 'inactive' && !r.status);
      return matchSearch && matchStatus;
    });
  }, [search, statusFilter, data]);

  const rooms = useMemo(() => {
    const map = new Map<string, string>();
    data.forEach((r) => { if (r.room) map.set(r.roomId, `${r.room.roomNumber} - ${r.room.property?.name || ''}`); });
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [data]);

  const fetchResidents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      params.set('limit', '100');

      const res = await api.get<ApiResponse<Resident[]>>(`/residents?${params}`);
      setData(res.data.data || []);
    } catch (err: any) {
      if (err.response?.status !== 401) {
        toast.error('Gagal memuat data penyewa');
      }
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  const fetchRooms = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      params.set('limit', '200');
      const res = await api.get<ApiResponse<Room[]>>(`/rooms?${params}`);
      setAvailableRooms(res.data.data || []);
    } catch {
      // silently fail, rooms are non-critical for form
    }
  }, []);

  useEffect(() => {
    fetchResidents();
  }, [fetchResidents]);

  useEffect(() => {
    if (showModal) fetchRooms();
  }, [showModal, fetchRooms]);

  const openCreate = () => {
    setEditing(null);
    setForm(defaultForm);
    setShowModal(true);
  };

  const openEdit = (resident: Resident) => {
    setEditing(resident);
    setForm({
      fullName: resident.fullName,
      nik: resident.nik || '',
      phone: resident.phone,
      email: resident.email || '',
      address: resident.address || '',
      emergencyContact: resident.emergencyContact || '',
      emergencyPhone: resident.emergencyPhone || '',
      roomId: resident.roomId,
      checkInDate: resident.checkInDate.split('T')[0],
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        fullName: form.fullName,
        nik: form.nik || undefined,
        phone: form.phone,
        email: form.email || undefined,
        address: form.address || undefined,
        emergencyContact: form.emergencyContact || undefined,
        emergencyPhone: form.emergencyPhone || undefined,
        roomId: form.roomId,
        checkInDate: form.checkInDate,
      };

      if (editing) {
        await api.put(`/residents/${editing.id}`, payload);
        toast.success('Data penyewa berhasil diperbarui');
      } else {
        await api.post('/residents', payload);
        toast.success('Penyewa berhasil ditambahkan');
      }

      setShowModal(false);
      await fetchResidents();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan data penyewa');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await api.delete(`/residents/${deleteTarget.id}`);
      toast.success('Penyewa berhasil dihapus');
      setDeleteTarget(null);
      setShowDetail(null);
      await fetchResidents();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menghapus penyewa');
    } finally {
      setSubmitting(false);
    }
  };

  const roomOptions = useMemo(() => {
    if (availableRooms.length > 0) return availableRooms;
    return rooms.map((r) => ({ id: r.id, roomNumber: r.label, property: undefined }));
  }, [availableRooms, rooms]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Penyewa</h1>
          <p className="text-muted-foreground">Data penyewa kos.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" /> Tambah Penyewa
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Cari nama, NIK, atau no. telepon..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Tidak Aktif</option>
        </select>
      </div>

      {loading ? (
        <Card>
          <CardContent className="p-0">
            <div className="animate-pulse divide-y">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-4 flex gap-4">
                  <div className="h-10 w-10 bg-muted rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-1/3" />
                    <div className="h-3 bg-muted rounded w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Users className="h-16 w-16 text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-semibold">Belum Ada Penyewa</h3>
            <p className="text-sm text-muted-foreground mt-1 mb-6">
              {search || statusFilter ? 'Tidak ada penyewa yang cocok.' : 'Tambahkan penyewa pertama Anda.'}
            </p>
            {!search && !statusFilter && (
              <Button onClick={openCreate}><Plus className="h-4 w-4 mr-2" /> Tambah Penyewa</Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>NIK</TableHead>
                  <TableHead>No. Telepon</TableHead>
                  <TableHead>Kamar</TableHead>
                  <TableHead>Check In</TableHead>
                  <TableHead>Check Out</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((resident) => (
                  <TableRow key={resident.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                          {resident.fullName.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium">{resident.fullName}</p>
                          {resident.email && <p className="text-xs text-muted-foreground">{resident.email}</p>}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono">{resident.nik || '-'}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Phone className="h-3 w-3 text-muted-foreground" /> {resident.phone}
                      </div>
                    </TableCell>
                    <TableCell>{resident.room?.roomNumber || '-'}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(resident.checkInDate)}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {resident.checkOutDate ? formatDate(resident.checkOutDate) : '-'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={resident.status ? 'success' : 'secondary'}>
                        {resident.status ? 'Aktif' : 'Tidak Aktif'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setShowDetail(resident)}>
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => openEdit(resident)}>Edit</Button>
                        <Button variant="ghost" size="sm" className="text-red-500" onClick={() => setDeleteTarget(resident)}>Hapus</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => !submitting && setShowModal(false)}>
          <Card className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{editing ? 'Edit Penyewa' : 'Tambah Penyewa'}</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => !submitting && setShowModal(false)} disabled={submitting}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Nama Lengkap</label>
                    <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required disabled={submitting} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">NIK</label>
                    <Input value={form.nik} onChange={(e) => setForm({ ...form, nik: e.target.value })} disabled={submitting} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">No. Telepon</label>
                    <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required disabled={submitting} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Email</label>
                    <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} disabled={submitting} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Alamat</label>
                  <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} disabled={submitting} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Kontak Darurat</label>
                    <Input value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} disabled={submitting} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">No. Darurat</label>
                    <Input value={form.emergencyPhone} onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })} disabled={submitting} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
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
                      {roomOptions.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.roomNumber}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Check In</label>
                    <Input type="date" value={form.checkInDate} onChange={(e) => setForm({ ...form, checkInDate: e.target.value })} required disabled={submitting} />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setShowModal(false)} disabled={submitting}>Batal</Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    {editing ? 'Simpan' : 'Tambah'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {showDetail && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowDetail(null)}>
          <Card className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Detail Penyewa</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setShowDetail(null)}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-xl font-semibold text-primary">
                  {showDetail.fullName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{showDetail.fullName}</h3>
                  <p className="text-sm text-muted-foreground">{showDetail.room?.roomNumber || '-'}</p>
                </div>
                <Badge variant={showDetail.status ? 'success' : 'secondary'} className="ml-auto">
                  {showDetail.status ? 'Aktif' : 'Tidak Aktif'}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">NIK</span><p className="font-medium">{showDetail.nik || '-'}</p></div>
                <div><span className="text-muted-foreground">Telepon</span><p className="font-medium">{showDetail.phone}</p></div>
                <div><span className="text-muted-foreground">Email</span><p className="font-medium">{showDetail.email || '-'}</p></div>
                <div><span className="text-muted-foreground">Check In</span><p className="font-medium">{formatDate(showDetail.checkInDate)}</p></div>
                {showDetail.checkOutDate && (
                  <div><span className="text-muted-foreground">Check Out</span><p className="font-medium">{formatDate(showDetail.checkOutDate)}</p></div>
                )}
              </div>

              {(showDetail.emergencyContact || showDetail.emergencyPhone) && (
                <div className="text-sm">
                  <h4 className="font-semibold mb-2">Kontak Darurat</h4>
                  <p>{showDetail.emergencyContact || '-'} — {showDetail.emergencyPhone || '-'}</p>
                </div>
              )}

              {showDetail.contracts && showDetail.contracts.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-2">Kontrak</h4>
                  <div className="space-y-2">
                    {showDetail.contracts.map((c) => (
                      <div key={c.id} className="flex items-center justify-between p-3 rounded-lg border text-sm">
                        <div>
                          <p className="font-medium">{c.contractNumber}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(c.startDate)} - {formatDate(c.endDate)}</p>
                        </div>
                        <Badge variant={c.status === 'ACTIVE' ? 'success' : c.status === 'EXPIRED' ? 'secondary' : 'destructive'}>
                          {c.status === 'ACTIVE' ? 'Aktif' : c.status === 'EXPIRED' ? 'Kadaluarsa' : 'Dihentikan'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {showDetail.invoices && showDetail.invoices.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-2">Riwayat Tagihan</h4>
                  <div className="space-y-2">
                    {showDetail.invoices.map((inv) => (
                      <div key={inv.id} className="flex items-center justify-between p-3 rounded-lg border text-sm">
                        <div>
                          <p className="font-medium">{inv.invoiceNumber}</p>
                          <p className="text-xs text-muted-foreground">{formatCurrency(inv.amount)}</p>
                        </div>
                        <Badge variant={inv.status === 'PAID' ? 'success' : inv.status === 'PENDING' ? 'warning' : inv.status === 'OVERDUE' ? 'destructive' : 'secondary'}>
                          {inv.status === 'PAID' ? 'Lunas' : inv.status === 'PENDING' ? 'Menunggu' : inv.status === 'OVERDUE' ? 'Terlambat' : 'Dibatalkan'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button className="flex-1" variant="outline" onClick={() => { setShowDetail(null); setDeleteTarget(null); }}>Tutup</Button>
                <Button variant="destructive" onClick={() => { setDeleteTarget(showDetail); setShowDetail(null); }}>Hapus</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Hapus Penyewa"
        message={`Yakin ingin menghapus data penyewa "${deleteTarget?.fullName}"?`}
        variant="destructive"
        confirmLabel="Ya, Hapus"
        cancelLabel="Batal"
        loading={submitting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
