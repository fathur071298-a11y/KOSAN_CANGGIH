import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus, Search, DoorOpen, Pencil, Trash2, X, Check,
  BedDouble, Wrench, CalendarCheck, Building2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { parseFacilities } from '@/types';
import type { Room, Property, ApiResponse } from '@/types';

const statusConfig: Record<string, { label: string; variant: 'success' | 'info' | 'warning' | 'destructive'; icon: any }> = {
  AVAILABLE: { label: 'Tersedia', variant: 'success', icon: Check },
  OCCUPIED: { label: 'Terisi', variant: 'info', icon: BedDouble },
  BOOKED: { label: 'Dipesan', variant: 'warning', icon: CalendarCheck },
  MAINTENANCE: { label: 'Perbaikan', variant: 'destructive', icon: Wrench },
};

const roomTypes = ['STANDARD', 'VIP', 'PREMIUM'] as const;

interface RoomFormData {
  roomNumber: string;
  price: string;
  deposit: string;
  floor: string;
  size: string;
  propertyId: string;
  status: Room['status'];
  facilities: string;
  description: string;
  type: string;
}

const defaultForm: RoomFormData = {
  roomNumber: '',
  price: '',
  deposit: '',
  floor: '1',
  size: '',
  propertyId: '',
  status: 'AVAILABLE',
  facilities: '',
  description: '',
  type: 'STANDARD',
};

export default function RoomsPage() {
  const [search, setSearch] = useState('');
  const [propertyFilter, setPropertyFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<Room[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [form, setForm] = useState<RoomFormData>(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRooms = async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (propertyFilter) params.propertyId = propertyFilter;
      if (statusFilter) params.status = statusFilter;
      const response = await api.get<ApiResponse<Room[]>>('/rooms', { params });
      setData((response.data.data || []).map((r) => parseFacilities(r)));
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Gagal memuat data kamar';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const fetchProperties = async () => {
    try {
      const response = await api.get<ApiResponse<Property[]>>('/properties', { params: { limit: 100 } });
      setProperties(response.data.data || []);
    } catch {
      // fallback derived from rooms
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [search, propertyFilter, statusFilter]);

  const propertyOptions = useMemo(() => {
    if (properties.length > 0) return properties;
    const map = new Map<string, string>();
    data.forEach((r) => { if (r.property) map.set(r.property.id, r.property.name); });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name } as Property));
  }, [properties, data]);

  const openCreate = () => {
    setEditingRoom(null);
    setForm({ ...defaultForm, propertyId: propertyOptions[0]?.id || '' });
    setShowModal(true);
  };

  const openEdit = (room: Room) => {
    setEditingRoom(room);
    setForm({
      roomNumber: room.roomNumber,
      price: room.price.toString(),
      deposit: room.deposit.toString(),
      floor: (room.floor || 1).toString(),
      size: (room.size || 0).toString(),
      propertyId: room.propertyId,
      status: room.status,
      facilities: room.facilities.join(', '),
      description: room.description || '',
      type: (room as any).type || 'STANDARD',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const body: Record<string, unknown> = {
        roomNumber: form.roomNumber,
        price: Number(form.price),
        deposit: Number(form.deposit),
        floor: Number(form.floor),
        size: Number(form.size),
        propertyId: form.propertyId,
        status: form.status,
        facilities: form.facilities.split(',').map((f) => f.trim()).filter(Boolean),
        description: form.description || undefined,
        type: form.type,
      };

      if (editingRoom) {
        await api.put<ApiResponse<Room>>(`/rooms/${editingRoom.id}`, body);
        toast.success('Kamar berhasil diperbarui');
      } else {
        await api.post<ApiResponse<Room>>('/rooms', body);
        toast.success('Kamar berhasil ditambahkan');
      }

      setShowModal(false);
      fetchRooms();
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Terjadi kesalahan';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClick = (id: string) => {
    setDeleteTarget(id);
    setConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/rooms/${deleteTarget}`);
      toast.success('Kamar berhasil dihapus');
      setData((prev) => prev.filter((r) => r.id !== deleteTarget));
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Gagal menghapus kamar';
      toast.error(message);
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
      setDeleteTarget(null);
    }
  };

  const filtered = useMemo(() => {
    return data.filter((r) => {
      const matchSearch = r.roomNumber.toLowerCase().includes(search.toLowerCase());
      const matchProperty = !propertyFilter || r.propertyId === propertyFilter;
      const matchStatus = !statusFilter || r.status === statusFilter;
      return matchSearch && matchProperty && matchStatus;
    });
  }, [search, propertyFilter, statusFilter, data]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Kamar</h1>
          <p className="text-muted-foreground">Kelola semua kamar kos.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" /> Tambah Kamar
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Cari nomor kamar..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <select
          value={propertyFilter}
          onChange={(e) => setPropertyFilter(e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Semua Properti</option>
          {propertyOptions.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Semua Status</option>
          {Object.entries(statusConfig).map(([key, cfg]) => (
            <option key={key} value={key}>{cfg.label}</option>
          ))}
        </select>
      </div>

      {/* ── Summary Bar ── */}
      {!loading && !error && data.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { status: 'AVAILABLE' as const, icon: Check, color: 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800' },
            { status: 'OCCUPIED' as const, icon: BedDouble, color: 'text-blue-600 bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800' },
            { status: 'BOOKED' as const, icon: CalendarCheck, color: 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800' },
            { status: 'MAINTENANCE' as const, icon: Wrench, color: 'text-red-600 bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800' },
          ].map((s) => {
            const count = data.filter((r) => r.status === s.status).length;
            const cfg = statusConfig[s.status];
            const Icon = s.icon;
            return (
              <div key={s.status} className={`rounded-xl border p-3 ${s.color}`}>
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="text-xs font-medium">{cfg?.label}</span>
                </div>
                <p className="text-2xl font-bold mt-1">{count}</p>
              </div>
            );
          })}
        </div>
      )}

      {loading ? (
        <Card>
          <CardContent className="p-0">
            <div className="animate-pulse divide-y">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="p-4 flex gap-4">
                  <div className="h-4 bg-muted rounded w-20" />
                  <div className="h-4 bg-muted rounded w-32" />
                  <div className="h-4 bg-muted rounded w-24" />
                  <div className="h-4 bg-muted rounded w-16" />
                  <div className="h-6 bg-muted rounded-full w-20" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <DoorOpen className="h-16 w-16 text-destructive/40 mb-4" />
            <h3 className="text-lg font-semibold">Gagal Memuat Data</h3>
            <p className="text-sm text-muted-foreground mt-1 mb-6">{error}</p>
            <Button onClick={fetchRooms}>Coba Lagi</Button>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <DoorOpen className="h-16 w-16 text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-semibold">Belum Ada Kamar</h3>
            <p className="text-sm text-muted-foreground mt-1 mb-6">
              {search || propertyFilter || statusFilter ? 'Tidak ada kamar yang cocok.' : 'Tambahkan kamar pertama Anda.'}
            </p>
            {!search && !propertyFilter && !statusFilter && (
              <Button onClick={openCreate}><Plus className="h-4 w-4 mr-2" /> Tambah Kamar</Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>No. Kamar</TableHead>
                  <TableHead>Properti</TableHead>
                  <TableHead>Harga</TableHead>
                  <TableHead>Deposit</TableHead>
                  <TableHead>Lantai</TableHead>
                  <TableHead>Fasilitas</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((room) => {
                  const cfg = statusConfig[room.status];
                  const Icon = cfg?.icon || DoorOpen;
                  const isAvailable = room.status === 'AVAILABLE';
                  return (
                    <TableRow
                      key={room.id}
                      className={`${isAvailable ? 'bg-emerald-50/40 dark:bg-emerald-950/10' : ''} transition-colors`}
                    >
                      <TableCell className="font-medium">
                        <Link to={`/dashboard/rooms/${room.id}`} className="hover:text-primary transition-colors">
                          {room.roomNumber}
                        </Link>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 shrink-0" />
                          {room.property?.name || '-'}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium">{formatCurrency(room.price)}</TableCell>
                      <TableCell className="text-muted-foreground">{formatCurrency(room.deposit)}</TableCell>
                      <TableCell className="text-muted-foreground">Lt. {room.floor || '-'}</TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap max-w-[140px]">
                          {room.facilities.slice(0, 2).map((f) => (
                            <Badge key={f} variant="secondary" className="text-xs">{f}</Badge>
                          ))}
                          {room.facilities.length > 2 && (
                            <Badge variant="secondary" className="text-xs">+{room.facilities.length - 2}</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={cfg?.variant || 'secondary'} className="gap-1 min-w-[80px] justify-center">
                          <Icon className="h-3 w-3" /> {cfg?.label || room.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(room)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => handleDeleteClick(room.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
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

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => !submitting && setShowModal(false)}>
          <Card className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{editingRoom ? 'Edit Kamar' : 'Tambah Kamar'}</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => !submitting && setShowModal(false)} disabled={submitting}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">No. Kamar</label>
                    <Input value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value })} required placeholder="A-01" disabled={submitting} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Properti</label>
                    <select
                      value={form.propertyId}
                      onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
                      className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      required
                      disabled={submitting}
                    >
                      <option value="">Pilih Properti</option>
                      {propertyOptions.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Harga/Bulan</label>
                    <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required placeholder="1500000" disabled={submitting} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Deposit</label>
                    <Input type="number" value={form.deposit} onChange={(e) => setForm({ ...form, deposit: e.target.value })} required placeholder="1500000" disabled={submitting} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Lantai</label>
                    <Input type="number" value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} placeholder="1" disabled={submitting} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Ukuran (m²)</label>
                    <Input type="number" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} placeholder="16" disabled={submitting} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Deskripsi</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full min-h-[80px] rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="Deskripsi kamar..."
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Fasilitas</label>
                  <Input value={form.facilities} onChange={(e) => setForm({ ...form, facilities: e.target.value })} placeholder="AC, Kamar Mandi Dalam, WiFi" disabled={submitting} />
                  <p className="text-xs text-muted-foreground">Pisahkan dengan koma</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Tipe Kamar</label>
                    <select
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value })}
                      className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      disabled={submitting}
                    >
                      {roomTypes.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value as Room['status'] })}
                      className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      disabled={submitting}
                    >
                      {Object.entries(statusConfig).map(([key, cfg]) => (
                        <option key={key} value={key}>{cfg.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => !submitting && setShowModal(false)} disabled={submitting}>Batal</Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'Memproses...' : (editingRoom ? 'Simpan' : 'Tambah')}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        title="Hapus Kamar"
        message="Apakah Anda yakin ingin menghapus kamar ini? Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Hapus"
        cancelLabel="Batal"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setConfirmOpen(false); setDeleteTarget(null); }}
        loading={deleting}
      />
    </div>
  );
}
