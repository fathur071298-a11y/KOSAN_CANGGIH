import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Plus, Search, CalendarCheck, Check, X, Eye, Calendar, Loader2,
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
import type { Booking, ApiResponse, Property, Room } from '@/types';
import toast from 'react-hot-toast';

const tabs = [
  { value: '', label: 'Semua' },
  { value: 'PENDING', label: 'Menunggu' },
  { value: 'APPROVED', label: 'Disetujui' },
  { value: 'CHECKED_IN', label: 'Check In' },
  { value: 'CHECKED_OUT', label: 'Check Out' },
  { value: 'CANCELLED', label: 'Dibatalkan' },
];

const statusConfig: Record<string, { label: string; variant: 'warning' | 'info' | 'success' | 'secondary' | 'destructive' }> = {
  PENDING: { label: 'Menunggu', variant: 'warning' },
  APPROVED: { label: 'Disetujui', variant: 'info' },
  CHECKED_IN: { label: 'Check In', variant: 'success' },
  CHECKED_OUT: { label: 'Check Out', variant: 'secondary' },
  CANCELLED: { label: 'Dibatalkan', variant: 'destructive' },
  EXPIRED: { label: 'Kadaluarsa', variant: 'secondary' },
};

interface BookingFormData {
  propertyId: string;
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: string;
  depositAmount: string;
  dpAmount: string;
  notes: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
}

const defaultForm: BookingFormData = {
  propertyId: '',
  roomId: '',
  checkInDate: '',
  checkOutDate: '',
  totalAmount: '',
  depositAmount: '',
  dpAmount: '',
  notes: '',
  customerName: '',
  customerPhone: '',
  customerEmail: '',
};

export default function BookingsPage() {
  const [activeTab, setActiveTab] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [data, setData] = useState<Booking[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<BookingFormData>(defaultForm);
  const [properties, setProperties] = useState<Property[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [confirmAction, setConfirmAction] = useState<{
    id: string;
    type: 'approve' | 'cancel' | 'check-in';
  } | null>(null);

  const filtered = useMemo(() => {
    return data.filter((b) => {
      const matchTab = !activeTab || b.status === activeTab;
      const matchSearch = b.bookingCode.toLowerCase().includes(search.toLowerCase()) ||
        (b.resident?.fullName || '').toLowerCase().includes(search.toLowerCase());
      return matchTab && matchSearch;
    });
  }, [activeTab, search, data]);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (activeTab) params.set('status', activeTab);
      const res = await api.get<ApiResponse<Booking[]>>(`/bookings?${params}`);
      setData(res.data.data || []);
    } catch (err: any) {
      if (err.response?.status !== 401) {
        toast.error('Gagal memuat data booking');
      }
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [search, activeTab]);

  const fetchProperties = useCallback(async () => {
    try {
      const res = await api.get<ApiResponse<Property[]>>('/properties?limit=200');
      setProperties(res.data.data || []);
    } catch {
      // non-critical
    }
  }, []);

  const fetchRooms = useCallback(async () => {
    try {
      const res = await api.get<ApiResponse<Room[]>>('/rooms?limit=500');
      setRooms(res.data.data || []);
    } catch {
      // non-critical
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useEffect(() => {
    if (showModal) {
      fetchProperties();
      fetchRooms();
    }
  }, [showModal, fetchProperties, fetchRooms]);

  const roomOptions = useMemo(() => {
    return form.propertyId
      ? rooms.filter((r) => r.propertyId === form.propertyId)
      : rooms;
  }, [form.propertyId, rooms]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        propertyId: form.propertyId,
        roomId: form.roomId,
        checkInDate: form.checkInDate,
        checkOutDate: form.checkOutDate || undefined,
        totalAmount: parseFloat(form.totalAmount) || 0,
        depositAmount: parseFloat(form.depositAmount) || 0,
        dpAmount: parseFloat(form.dpAmount) || 0,
        notes: form.notes || undefined,
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        customerEmail: form.customerEmail || undefined,
      };
      await api.post('/bookings', payload);
      toast.success('Booking berhasil ditambahkan');
      setShowModal(false);
      setForm(defaultForm);
      await fetchBookings();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal membuat booking');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    setSubmitting(true);
    try {
      const { id, type } = confirmAction;
      if (type === 'approve') {
        await api.patch(`/bookings/${id}/approve`);
        toast.success('Booking disetujui');
      } else if (type === 'cancel') {
        await api.patch(`/bookings/${id}/cancel`);
        toast.success('Booking dibatalkan');
      } else {
        await api.patch(`/bookings/${id}/check-in`);
        toast.success('Check in berhasil');
      }
      setConfirmAction(null);
      await fetchBookings();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal memproses booking');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Booking</h1>
          <p className="text-muted-foreground">Kelola pemesanan kamar.</p>
        </div>
        <Button onClick={() => { setForm(defaultForm); setShowModal(true); }}>
          <Plus className="h-4 w-4 mr-2" /> Tambah Booking
        </Button>
      </div>

      <div className="flex gap-1 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.value
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent'
            }`}
          >
            {tab.label}
            {tab.value && (
              <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${
                activeTab === tab.value ? 'bg-primary-foreground/20' : 'bg-muted'
              }`}>
                {data.filter((b) => b.status === tab.value).length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Cari kode booking atau nama tamu..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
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
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <CalendarCheck className="h-16 w-16 text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-semibold">Belum Ada Booking</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {search || activeTab ? 'Tidak ada booking yang cocok.' : 'Belum ada pemesanan kamar.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kode Booking</TableHead>
                  <TableHead>Tamu</TableHead>
                  <TableHead>Kamar</TableHead>
                  <TableHead>Check In</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((booking) => {
                  const cfg = statusConfig[booking.status];
                  return (
                    <TableRow key={booking.id}>
                      <TableCell className="font-medium font-mono">{booking.bookingCode}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{booking.resident?.fullName}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{booking.room?.roomNumber}</p>
                          <p className="text-xs text-muted-foreground">{booking.room?.property?.name || '-'}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {formatDate(booking.checkInDate)}
                        </div>
                      </TableCell>
                      <TableCell>{formatCurrency(booking.totalAmount)}</TableCell>
                      <TableCell>
                        <Badge variant={cfg?.variant || 'secondary'}>{cfg?.label || booking.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {booking.status === 'PENDING' && (
                            <>
                              <Button variant="ghost" size="sm" className="text-green-500" onClick={() => setConfirmAction({ id: booking.id, type: 'approve' })}>
                                <Check className="h-3.5 w-3.5 mr-1" /> Setujui
                              </Button>
                              <Button variant="ghost" size="sm" className="text-red-500" onClick={() => setConfirmAction({ id: booking.id, type: 'cancel' })}>
                                <X className="h-3.5 w-3.5 mr-1" /> Batal
                              </Button>
                            </>
                          )}
                          {booking.status === 'APPROVED' && (
                            <Button variant="ghost" size="sm" className="text-green-500" onClick={() => setConfirmAction({ id: booking.id, type: 'check-in' })}>
                              <Check className="h-3.5 w-3.5 mr-1" /> Check In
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

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => !submitting && setShowModal(false)}>
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Tambah Booking</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => !submitting && setShowModal(false)} disabled={submitting}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Nama Tamu</label>
                    <Input value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} required disabled={submitting} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">No. Telepon</label>
                    <Input value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} required disabled={submitting} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Email</label>
                    <Input type="email" value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} disabled={submitting} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Properti</label>
                    <select
                      value={form.propertyId}
                      onChange={(e) => { setForm({ ...form, propertyId: e.target.value, roomId: '' }); }}
                      className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      required
                      disabled={submitting}
                    >
                      <option value="">Pilih Properti</option>
                      {properties.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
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
                          {r.roomNumber} - {formatCurrency(r.price)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Check In</label>
                    <Input type="date" value={form.checkInDate} onChange={(e) => setForm({ ...form, checkInDate: e.target.value })} required disabled={submitting} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Check Out</label>
                    <Input type="date" value={form.checkOutDate} onChange={(e) => setForm({ ...form, checkOutDate: e.target.value })} disabled={submitting} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Total</label>
                    <Input type="number" min="0" value={form.totalAmount} onChange={(e) => setForm({ ...form, totalAmount: e.target.value })} required disabled={submitting} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Deposit</label>
                    <Input type="number" min="0" value={form.depositAmount} onChange={(e) => setForm({ ...form, depositAmount: e.target.value })} required disabled={submitting} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">DP</label>
                    <Input type="number" min="0" value={form.dpAmount} onChange={(e) => setForm({ ...form, dpAmount: e.target.value })} required disabled={submitting} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Catatan</label>
                  <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} disabled={submitting} />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setShowModal(false)} disabled={submitting}>Batal</Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Simpan
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      <ConfirmModal
        open={!!confirmAction}
        title={
          confirmAction?.type === 'approve' ? 'Setujui Booking' :
          confirmAction?.type === 'cancel' ? 'Batalkan Booking' :
          'Check In Booking'
        }
        message={
          confirmAction?.type === 'approve' ? 'Yakin ingin menyetujui booking ini?' :
          confirmAction?.type === 'cancel' ? 'Yakin ingin membatalkan booking ini?' :
          'Yakin ingin melakukan check in untuk booking ini?'
        }
        variant={confirmAction?.type === 'cancel' ? 'destructive' : 'default'}
        confirmLabel={
          confirmAction?.type === 'approve' ? 'Ya, Setujui' :
          confirmAction?.type === 'cancel' ? 'Ya, Batalkan' :
          'Ya, Check In'
        }
        loading={submitting}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
