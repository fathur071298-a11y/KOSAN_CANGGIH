import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Pencil, Trash2, BedDouble, User, Ruler, Layers,
  CreditCard, MapPin, ChevronLeft, ChevronRight, Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate } from '@/lib/utils';
import api from '@/lib/api';
import { parseFacilities } from '@/types';
import type { Room, ApiResponse } from '@/types';
import toast from 'react-hot-toast';

const statusConfig = {
  AVAILABLE: { label: 'Tersedia', variant: 'success' as const },
  OCCUPIED: { label: 'Terisi', variant: 'info' as const },
  BOOKED: { label: 'Dipesan', variant: 'warning' as const },
  MAINTENANCE: { label: 'Perbaikan', variant: 'destructive' as const },
};

const methodLabels: Record<string, string> = {
  QRIS: 'QRIS', VIRTUAL_ACCOUNT: 'Virtual Account', E_WALLET: 'E-Wallet', BANK_TRANSFER: 'Transfer Bank', CASH: 'Tunai',
};

export default function RoomDetailPage() {
  const { id } = useParams();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    api.get<ApiResponse<Room>>(`/rooms/${id}`)
      .then((res) => {
        setRoom(parseFacilities(res.data.data));
      })
      .catch((err) => {
        const message = err?.response?.data?.message || 'Gagal memuat data kamar';
        setError(message);
        toast.error(message);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <BedDouble className="h-12 w-12 mb-4 opacity-50" />
        <p className="text-lg font-medium mb-1">Kamar tidak ditemukan</p>
        <p className="text-sm mb-4">{error || 'Data kamar tidak tersedia'}</p>
        <Button asChild>
          <Link to="/dashboard/rooms">Kembali ke Daftar</Link>
        </Button>
      </div>
    );
  }

  const cfg = statusConfig[room.status];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/dashboard/rooms">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">Kamar {room.roomNumber}</h1>
              <Badge variant={cfg?.variant || 'secondary'}>{cfg?.label || room.status}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{room.property?.name}</p>
          </div>
        </div>
        <div className="sm:ml-auto flex gap-2">
          <Button variant="outline" size="sm">
            <Pencil className="h-4 w-4 mr-1.5" /> Edit
          </Button>
          <Button variant="destructive" size="sm">
            <Trash2 className="h-4 w-4 mr-1.5" /> Hapus
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {room.images.length > 0 && (
            <Card>
              <CardContent className="p-0">
                <div className="relative h-64 sm:h-80 bg-muted rounded-t-xl overflow-hidden">
                  <img
                    src={room.images[currentImage]?.url}
                    alt={`Kamar ${room.roomNumber}`}
                    className="w-full h-full object-cover"
                  />
                  {room.images.length > 1 && (
                    <>
                      <button
                        onClick={() => setCurrentImage((p) => (p === 0 ? room.images.length - 1 : p - 1))}
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/40 text-white hover:bg-black/60"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => setCurrentImage((p) => (p === room.images.length - 1 ? 0 : p + 1))}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/40 text-white hover:bg-black/60"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {room.images.map((_, i) => (
                          <button
                            key={i}
                            onClick={() => setCurrentImage(i)}
                            className={`w-2 h-2 rounded-full transition-colors ${i === currentImage ? 'bg-white' : 'bg-white/50'}`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary/10 mx-auto mb-2">
                  <CreditCard className="h-4 w-4 text-primary" />
                </div>
                <p className="text-xs text-muted-foreground">Harga</p>
                <p className="font-semibold text-sm">{formatCurrency(room.price)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-blue-500/10 mx-auto mb-2">
                  <CreditCard className="h-4 w-4 text-blue-500" />
                </div>
                <p className="text-xs text-muted-foreground">Deposit</p>
                <p className="font-semibold text-sm">{formatCurrency(room.deposit)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-green-500/10 mx-auto mb-2">
                  <Ruler className="h-4 w-4 text-green-500" />
                </div>
                <p className="text-xs text-muted-foreground">Ukuran</p>
                <p className="font-semibold text-sm">{room.size || '-'} m²</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-purple-500/10 mx-auto mb-2">
                  <Layers className="h-4 w-4 text-purple-500" />
                </div>
                <p className="text-xs text-muted-foreground">Lantai</p>
                <p className="font-semibold text-sm">Lt. {room.floor || '-'}</p>
              </CardContent>
            </Card>
          </div>

          {room.description && (
            <Card>
              <CardHeader><CardTitle>Deskripsi</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{room.description}</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle>Fasilitas</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {room.facilities.map((f) => (
                  <Badge key={f} variant="secondary" className="text-sm py-1.5 px-3">{f}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Riwayat Pembayaran</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode</TableHead>
                    <TableHead>Metode</TableHead>
                    <TableHead>Jumlah</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(room as any).payments?.length > 0 ? (
                    (room as any).payments.map((pay: any) => (
                      <TableRow key={pay.id}>
                        <TableCell className="font-medium">{pay.paymentCode}</TableCell>
                        <TableCell className="text-muted-foreground">{methodLabels[pay.method]}</TableCell>
                        <TableCell>{formatCurrency(pay.amount)}</TableCell>
                        <TableCell className="text-muted-foreground">{formatDate(pay.paidAt)}</TableCell>
                        <TableCell><Badge variant="success">Lunas</Badge></TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        Belum ada riwayat pembayaran
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Penghuni Saat Ini</CardTitle></CardHeader>
            <CardContent>
              {(room as any).resident ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold">{(room as any).resident.fullName}</p>
                      <p className="text-sm text-muted-foreground">{(room as any).resident.phone}</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">NIK</span>
                      <span className="font-medium">{(room as any).resident.nik || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Email</span>
                      <span className="font-medium">{(room as any).resident.email || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Check In</span>
                      <span className="font-medium">{formatDate((room as any).resident.checkInDate)}</span>
                    </div>
                  </div>
                  <Button className="w-full" variant="outline" size="sm">Lihat Detail</Button>
                </div>
              ) : (
                <div className="flex flex-col items-center py-6 text-muted-foreground">
                  <BedDouble className="h-10 w-10 mb-3 opacity-50" />
                  <p className="text-sm">Kamar kosong</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Status Timeline</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { status: 'Tersedia', date: room.createdAt ? formatDate(room.createdAt) : '-', active: false },
                  { status: room.status === 'BOOKED' ? 'Dipesan' : '-', date: '-', active: false },
                  { status: 'Terisi', date: '-', active: room.status === 'OCCUPIED' },
                ].filter((s) => s.status !== '-').map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full ${item.active ? 'bg-primary' : 'bg-muted-foreground/30'}`} />
                      {i < 2 && <div className="w-0.5 h-8 bg-border" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{item.status}</p>
                      <p className="text-xs text-muted-foreground">{item.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Lokasi Properti</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-start gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                <span className="text-muted-foreground">{room.property?.address}, {room.property?.city}</span>
              </div>
              <Button variant="link" size="sm" asChild className="px-0 mt-1">
                <Link to={`/dashboard/properties/${room.propertyId}`}>Lihat Properti</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
