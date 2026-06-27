import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Pencil, Trash2, MapPin, Home, Wifi, Building2,
  ChevronLeft, ChevronRight, Calendar, Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate } from '@/lib/utils';
import api from '@/lib/api';
import type { Property, ApiResponse } from '@/types';
import { parseFacilities } from '@/types';
import toast from 'react-hot-toast';

const statusRoomLabel: Record<string, string> = {
  AVAILABLE: 'Tersedia', OCCUPIED: 'Terisi', BOOKED: 'Dipesan', MAINTENANCE: 'Perbaikan',
};
const statusRoomColor: Record<string, 'success' | 'info' | 'warning' | 'destructive'> = {
  AVAILABLE: 'success', OCCUPIED: 'info', BOOKED: 'warning', MAINTENANCE: 'destructive',
};

export default function PropertyDetailPage() {
  const { id } = useParams();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    api.get<ApiResponse<Property>>(`/properties/${id}`)
      .then((res) => {
        setProperty(parseFacilities(res.data.data));
      })
      .catch((err) => {
        const message = err?.response?.data?.message || 'Gagal memuat data properti';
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

  if (error || !property) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <Building2 className="h-12 w-12 mb-4 opacity-50" />
        <p className="text-lg font-medium mb-1">Properti tidak ditemukan</p>
        <p className="text-sm mb-4">{error || 'Data properti tidak tersedia'}</p>
        <Button asChild>
          <Link to="/dashboard/properties">Kembali ke Daftar</Link>
        </Button>
      </div>
    );
  }

  const propertyImages = property.images?.length > 0
    ? property.images.map((img) => img.url)
    : ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80'];

  const totalRooms = property._count?.rooms || 0;
  const occupiedRooms = property.rooms?.filter((r) => r.status === 'OCCUPIED').length || 0;
  const availableRooms = property.rooms?.filter((r) => r.status === 'AVAILABLE').length || 0;
  const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/dashboard/properties">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{property.name}</h1>
              <Badge variant={property.status ? 'success' : 'secondary'}>
                {property.status ? 'Aktif' : 'Nonaktif'}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">ID: {id}</p>
          </div>
        </div>
        <div className="sm:ml-auto flex gap-2">
          <Button variant="outline" size="sm">
            <Pencil className="h-4 w-4 mr-1.5" /> Edit
          </Button>
          <Button variant="destructive" size="sm" onClick={() => setShowDeleteConfirm(true)}>
            <Trash2 className="h-4 w-4 mr-1.5" /> Hapus
          </Button>
        </div>
      </div>

      {showDeleteConfirm && (
        <Card className="border-red-500/30">
          <CardContent className="p-4 flex items-center justify-between">
            <p className="text-sm font-medium">Yakin ingin menghapus properti ini? Semua data terkait akan ikut terhapus.</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowDeleteConfirm(false)}>Batal</Button>
              <Button variant="destructive" size="sm">Hapus</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardContent className="p-0">
              <div className="relative h-64 sm:h-80 bg-muted rounded-t-xl overflow-hidden">
                <img
                  src={propertyImages[currentImage]}
                  alt={property.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                {propertyImages.length > 1 && (
                  <>
                    <button
                      onClick={() => setCurrentImage((p) => (p === 0 ? propertyImages.length - 1 : p - 1))}
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/40 text-white hover:bg-black/60"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setCurrentImage((p) => (p === propertyImages.length - 1 ? 0 : p + 1))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/40 text-white hover:bg-black/60"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {propertyImages.map((_, i) => (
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
              <div className="flex gap-2 p-3 overflow-x-auto">
                {propertyImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImage(i)}
                    className={`shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-colors ${i === currentImage ? 'border-primary' : 'border-transparent'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Deskripsi</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">{property.description}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Fasilitas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {property.facilities.map((f) => (
                  <Badge key={f} variant="secondary" className="text-sm py-1.5 px-3">
                    <Wifi className="h-3.5 w-3.5 mr-1.5" /> {f}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Alamat</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                <span>{property.address}, {property.city}, {property.province}</span>
              </div>
              <div className="mt-4 h-48 bg-muted rounded-lg flex items-center justify-center text-sm text-muted-foreground">
                <MapPin className="h-5 w-5 mr-2" /> Peta Lokasi
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Daftar Kamar ({property.rooms?.length || 0})</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>No. Kamar</TableHead>
                    <TableHead>Lantai</TableHead>
                    <TableHead>Harga</TableHead>
                    <TableHead>Ukuran</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {property.rooms?.map((room) => (
                    <TableRow key={room.id}>
                      <TableCell className="font-medium">
                        <Link to={`/dashboard/rooms/${room.id}`} className="hover:text-primary transition-colors">
                          {room.roomNumber}
                        </Link>
                      </TableCell>
                      <TableCell className="text-muted-foreground">Lt. {room.floor}</TableCell>
                      <TableCell>{formatCurrency(room.price)}</TableCell>
                      <TableCell className="text-muted-foreground">{room.size}m²</TableCell>
                      <TableCell>
                        <Badge variant={statusRoomColor[room.status] || 'secondary'}>
                          {statusRoomLabel[room.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={`/dashboard/rooms/${room.id}`}>Detail</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Ringkasan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Kamar</span>
                  <span className="font-semibold">{totalRooms}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Terisi</span>
                  <span className="font-semibold text-blue-500">{occupiedRooms}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Kosong</span>
                  <span className="font-semibold text-green-500">{availableRooms}</span>
                </div>
                <div className="pt-3 border-t">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-muted-foreground">Okupansi</span>
                    <span className="font-semibold">{occupancyRate}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${occupancyRate}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Riwayat Booking</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <Calendar className="h-10 w-10 mb-3 opacity-50" />
                <p className="text-sm">Belum ada booking</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
