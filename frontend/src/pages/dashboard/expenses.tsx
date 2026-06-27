import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Plus, Search, TrendingDown, Pencil, Trash2, X, Wallet, Loader2,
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
import type { Expense, ApiResponse } from '@/types';
import toast from 'react-hot-toast';

const categoryColors: Record<string, string> = {
  Utilitas: 'text-blue-500 bg-blue-500/10',
  Gaji: 'text-purple-500 bg-purple-500/10',
  Perawatan: 'text-orange-500 bg-orange-500/10',
  Lainnya: 'text-gray-500 bg-gray-500/10',
};

interface ExpenseFormData {
  name: string;
  amount: string;
  category: string;
  date: string;
  description: string;
}

const defaultForm: ExpenseFormData = {
  name: '',
  amount: '',
  category: 'Utilitas',
  date: '',
  description: '',
};

export default function ExpensesPage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Expense[]>([]);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [form, setForm] = useState<ExpenseFormData>(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const categories = useMemo(() => [...new Set(data.map((e) => e.category))], [data]);

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (categoryFilter) params.set('category', categoryFilter);
      params.set('limit', '50');

      const res = await api.get<ApiResponse<Expense[]>>(`/expenses?${params}`);
      setData(res.data.data || []);
    } catch (err: any) {
      if (err.response?.status !== 401) {
        setError('Gagal memuat data pengeluaran');
      }
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const totalExpenses = useMemo(
    () => data.reduce((sum, e) => sum + e.amount, 0),
    [data],
  );

  const filtered = useMemo(() => {
    if (!search && !categoryFilter) return data;
    const q = search.toLowerCase();
    return data.filter((e) => {
      const matchSearch = !search
        || e.name.toLowerCase().includes(q)
        || e.description?.toLowerCase().includes(q);
      const matchCategory = !categoryFilter || e.category === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [search, categoryFilter, data]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...defaultForm, date: new Date().toISOString().split('T')[0] });
    setShowModal(true);
  };

  const openEdit = (expense: Expense) => {
    setEditing(expense);
    setForm({
      name: expense.name,
      amount: expense.amount.toString(),
      category: expense.category,
      date: expense.date.split('T')[0],
      description: expense.description || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const body = {
        name: form.name,
        amount: Number(form.amount),
        category: form.category,
        date: form.date,
        description: form.description || undefined,
      };

      if (editing) {
        await api.put(`/expenses/${editing.id}`, body);
        toast.success('Pengeluaran berhasil diperbarui');
      } else {
        await api.post('/expenses', body);
        toast.success('Pengeluaran berhasil ditambahkan');
      }

      setShowModal(false);
      fetchExpenses();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan pengeluaran');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/expenses/${confirmDelete}`);
      toast.success('Pengeluaran berhasil dihapus');
      setConfirmDelete(null);
      fetchExpenses();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menghapus pengeluaran');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Pengeluaran</h1>
          <p className="text-muted-foreground">Catat pengeluaran operasional kos.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" /> Tambah Pengeluaran
        </Button>
      </div>

      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-destructive/10">
              <TrendingDown className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                {search || categoryFilter ? 'Total (filtered)' : 'Total Pengeluaran'}
              </p>
              <p className="text-2xl font-bold">{formatCurrency(totalExpenses)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari pengeluaran..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Semua Kategori</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <Card>
          <CardContent className="p-0">
            <div className="animate-pulse divide-y">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-4 flex gap-4">
                  <div className="h-4 bg-muted rounded w-32" />
                  <div className="h-6 bg-muted rounded-full w-20" />
                  <div className="h-4 bg-muted rounded w-24" />
                  <div className="h-4 bg-muted rounded w-24" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <p className="text-destructive mb-2">{error}</p>
            <Button variant="outline" onClick={fetchExpenses}>Coba Lagi</Button>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Wallet className="h-16 w-16 text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-semibold">Belum Ada Pengeluaran</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {search || categoryFilter
                ? 'Tidak ada pengeluaran yang cocok.'
                : 'Catat pengeluaran pertama Anda.'}
            </p>
            {!search && !categoryFilter && (
              <Button className="mt-6" onClick={openCreate}>
                <Plus className="h-4 w-4 mr-2" /> Tambah Pengeluaran
              </Button>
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
                  <TableHead>Kategori</TableHead>
                  <TableHead>Jumlah</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Keterangan</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell className="font-medium whitespace-nowrap">{expense.name}</TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={categoryColors[expense.category] || 'text-gray-500 bg-gray-500/10'}
                      >
                        {expense.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap">
                      {formatCurrency(expense.amount)}
                    </TableCell>
                    <TableCell className="text-muted-foreground whitespace-nowrap">
                      {formatDate(expense.date)}
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-[200px] truncate">
                      {expense.description || '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => openEdit(expense)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500"
                          onClick={() => setConfirmDelete(expense.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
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
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <Card className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{editing ? 'Edit Pengeluaran' : 'Tambah Pengeluaran'}</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setShowModal(false)}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Nama</label>
                    <Input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                      placeholder="Listrik"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Kategori</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Jumlah</label>
                    <Input
                      type="number"
                      value={form.amount}
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      required
                      placeholder="100000"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Tanggal</label>
                    <Input
                      type="date"
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Keterangan</label>
                  <Input
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Deskripsi pengeluaran"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                    Batal
                  </Button>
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

      <ConfirmModal
        open={!!confirmDelete}
        title="Hapus Pengeluaran"
        message="Yakin ingin menghapus pengeluaran ini? Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Hapus"
        variant="destructive"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
