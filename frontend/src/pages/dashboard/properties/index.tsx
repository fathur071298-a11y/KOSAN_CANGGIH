import { useState, useMemo, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus, Search, MapPin, Home, Pencil, Trash2, Building2, SlidersHorizontal, Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import api from '@/lib/api';
import { parseFacilities } from '@/types';
import type { Property, ApiResponse } from '@/types';
import toast from 'react-hot-toast';
import { ConfirmModal } from '@/components/ui/confirm-modal';

function SkeletonCard() {
  return (
    <div className="rounded-xl border bg-card overflow-hidden animate-pulse">
      <div className="h-48 bg-muted" />
      <div className="p-5 space-y-3">
        <div className="h-5 bg-muted rounded w-3/4" />
        <div className="h-4 bg-muted rounded w-full" />
        <div className="h-4 bg-muted rounded w-1/2" />
        <div className="flex gap-2">
          <div className="h-6 bg-muted rounded-full w-16" />
          <div className="h-6 bg-muted rounded-full w-16" />
        </div>
      </div>
    </div>
  );
}

export default function PropertiesPage() {
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Property[]>([]);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [formName, setFormName] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formProvince, setFormProvince] = useState('');
  const [formFacilities, setFormFacilities] = useState('');
  const [formType, setFormType] = useState('PUTRA');
  const [formDescription, setFormDescription] = useState('');

  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (cityFilter) params.set('city', cityFilter);
      if (statusFilter) params.set('status', statusFilter);
      params.set('limit', '100');

      const res = await api.get<ApiResponse<Property[]>>(`/properties?${params}`);
      setData((res.data.data || []).map((p) => parseFacilities(p)));
    } catch (err: any) {
      if (err.response?.status !== 401) {
        setError('Gagal memuat data properti');
      }
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [cityFilter, statusFilter]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const cities = useMemo(() => [...new Set(data.map((p) => p.city))], [data]);

  const filtered = useMemo(() => {
    return data.filter((p) => {
      const q = search.toLowerCase();
      const matchSearch = !q ||
        p.name.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q);
      const matchCity = !cityFilter || p.city === cityFilter;
      const matchStatus = statusFilter === '' ||
        (statusFilter === 'active' && p.status) ||
        (statusFilter === 'inactive' && !p.status);
      return matchSearch && matchCity && matchStatus;
    });
  }, [search, cityFilter, statusFilter, data]);

  const resetForm = () => {
    setFormName('');
    setFormAddress('');
    setFormCity('');
    setFormProvince('');
    setFormFacilities('');
    setFormType('PUTRA');
    setFormDescription('');
    setEditingProperty(null);
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (property: Property) => {
    setEditingProperty(property);
    setFormName(property.name);
    setFormAddress(property.address);
    setFormCity(property.city);
    setFormProvince(property.province);
    setFormFacilities(property.facilities.join(', '));
    setFormDescription(property.description || '');
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const body: Record<string, any> = {
        name: formName,
        address: formAddress,
        city: formCity,
        province: formProvince,
        facilities: formFacilities.split(',').map((f) => f.trim()).filter(Boolean),
        description: formDescription || undefined,
      };

      if (editingProperty) {
        await api.put(`/properties/${editingProperty.id}`, body);
        toast.success('Properti berhasil diperbarui');
      } else {
        await api.post('/properties', body);
        toast.success('Properti berhasil ditambahkan');
      }

      setShowForm(false);
      resetForm();
      fetchProperties();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan properti');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/properties/${confirmDelete}`);
      toast.success('Properti berhasil dihapus');
      setConfirmDelete(null);
      fetchProperties();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menghapus properti');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Properti</h1>
          <p className="text-muted-foreground">Kelola properti kos Anda.</p>
        </div>
        <Button onClick={openCreateForm}>
          <Plus className="h-4 w-4 mr-2" /> Tambah Properti
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingProperty ? 'Edit Properti' : 'Tambah Properti Baru'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nama Properti</label>
                  <Input
                    placeholder="Contoh: Kos Putra Mawar"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Tipe</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value)}
                    className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="PUTRA">Putra</option>
                    <option value="PUTRI">Putri</option>
                    <option value="CAMPUR">Campur</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Alamat</label>
                  <Input
                    placeholder="Contoh: Jl. Mawar No. 10"
                    value={formAddress}
                    onChange={(e) => setFormAddress(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Kota</label>
                  <Input
                    placeholder="Contoh: Jakarta"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Provinsi</label>
                  <Input
                    placeholder="Contoh: DKI Jakarta"
                    value={formProvince}
                    onChange={(e) => setFormProvince(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Fasilitas (dipisah koma)</label>
                  <Input
                    placeholder="Contoh: WiFi, AC, Kamar Mandi Dalam"
                    value={formFacilities}
                    onChange={(e) => setFormFacilities(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Deskripsi (opsional)</label>
                <Input
                  placeholder="Deskripsi properti"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                />
              </div>
              <div className="flex gap-3">
                <Button type="submit" disabled={submitting}>
                  {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingProperty ? 'Simpan Perubahan' : 'Simpan Properti'}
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
            placeholder="Cari properti..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button variant="outline" size="icon" onClick={() => setShowFilters(!showFilters)} className="sm:hidden">
          <SlidersHorizontal className="h-4 w-4" />
        </Button>
        <div className={`gap-2 ${showFilters ? 'flex flex-col sm:flex-row' : 'hidden sm:flex'}`}>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Semua Kota</option>
            {cities.map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <p className="text-destructive mb-2">{error}</p>
            <Button variant="outline" onClick={fetchProperties}>Coba Lagi</Button>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Building2 className="h-16 w-16 text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-semibold">Belum Ada Properti</h3>
            <p className="text-sm text-muted-foreground mt-1 mb-6">
              {search || cityFilter ? 'Tidak ada properti yang cocok dengan filter.' : 'Tambahkan properti pertama Anda.'}
            </p>
            {!search && !cityFilter && (
              <Button onClick={openCreateForm}>
                <Plus className="h-4 w-4 mr-2" /> Tambah Properti
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((property) => (
              <Card key={property.id} className="group overflow-hidden hover:shadow-lg transition-all min-w-[320px]">
                <Link to={`/dashboard/properties/${property.id}`}>
                  <div className="h-48 bg-muted flex items-center justify-center relative overflow-hidden">
                    {property.images.length > 0 ? (
                      <img
                        src={property.images.find((i) => i.isPrimary)?.url || property.images[0].url}
                        alt={property.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <Building2 className="h-12 w-12 text-muted-foreground/40" />
                    )}
                    <Badge
                      variant={property.status ? 'success' : 'secondary'}
                      className="absolute top-3 right-3"
                    >
                      {property.status ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </div>
                </Link>
                <CardContent className="p-5">
                  <Link to={`/dashboard/properties/${property.id}`}>
                    <h3 className="font-semibold group-hover:text-primary transition-colors">{property.name}</h3>
                  </Link>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                    <MapPin className="h-3 w-3 shrink-0" /> {property.address}, {property.city}
                  </p>
                  <div className="flex items-center gap-2 mt-3">
                    <Home className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{property._count?.rooms || 0} kamar</span>
                  </div>
                  {property.facilities.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {property.facilities.slice(0, 3).map((f) => (
                        <Badge key={f} variant="secondary" className="text-xs">{f}</Badge>
                      ))}
                      {property.facilities.length > 3 && (
                        <Badge variant="secondary" className="text-xs">+{property.facilities.length - 3}</Badge>
                      )}
                    </div>
                  )}
                  <div className="flex items-center gap-2 mt-4 pt-3 border-t">
                    <Button variant="ghost" size="sm" onClick={() => openEditForm(property)}>
                      <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
                    </Button>
                    <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600" onClick={() => setConfirmDelete(property.id)}>
                      <Trash2 className="h-3.5 w-3.5 mr-1" /> Hapus
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!confirmDelete}
        title="Hapus Properti"
        message="Apakah Anda yakin ingin menghapus properti ini? Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Hapus"
        variant="destructive"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
        loading={deleting}
      />
    </div>
  );
}
