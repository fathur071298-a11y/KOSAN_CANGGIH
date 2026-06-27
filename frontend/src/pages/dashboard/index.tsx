import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, DoorOpen, Users, CalendarCheck, Receipt,
  IndianRupee, TrendingUp, TrendingDown, BarChart3,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import type { DashboardStats, Booking } from '@/types';

const COLORS = ['#22c55e', '#3b82f6', '#eab308', '#ef4444'];

interface RevenueItem {
  month: string;
  revenue: number;
}

interface OccupancyItem {
  name: string;
  value: number;
}

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse bg-muted rounded ${className ?? ''}`} />;
}

const statusLabel: Record<string, string> = {
  APPROVED: 'Disetujui',
  PENDING: 'Menunggu',
  CHECKED_IN: 'Check In',
  CHECKED_OUT: 'Check Out',
  CANCELLED: 'Dibatalkan',
  EXPIRED: 'Kadaluarsa',
};

const statusVariant: Record<string, 'success' | 'warning' | 'info' | 'destructive' | 'secondary'> = {
  APPROVED: 'success',
  PENDING: 'warning',
  CHECKED_IN: 'info',
  CHECKED_OUT: 'secondary',
  CANCELLED: 'destructive',
  EXPIRED: 'destructive',
};

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [greeting, setGreeting] = useState('');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [revenue, setRevenue] = useState<RevenueItem[]>([]);
  const [occupancy, setOccupancy] = useState<OccupancyItem[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Selamat Pagi');
    else if (hour < 15) setGreeting('Selamat Siang');
    else if (hour < 18) setGreeting('Selamat Sore');
    else setGreeting('Selamat Malam');
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [statsRes, revenueRes, occupancyRes, bookingsRes] = await Promise.all([
        api.get<{ success: boolean; data: DashboardStats }>('/dashboard/stats'),
        api.get<{ success: boolean; data: RevenueItem[] }>('/dashboard/revenue/monthly'),
        api.get<{ success: boolean; data: OccupancyItem[] }>('/dashboard/occupancy'),
        api.get<{ success: boolean; data: Booking[] }>('/dashboard/bookings/upcoming'),
      ]);
      setStats(statsRes.data.data);

      const rawRevenue = revenueRes.data.data;
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
      if (Array.isArray(rawRevenue)) {
        setRevenue(rawRevenue.map((item: any) => ({
          month: monthNames[(item.month || 1) - 1] || `Bln ${item.month}`,
          revenue: item.revenue ?? 0,
        })));
      }

      const rawOcc: unknown = occupancyRes.data.data;
      if (rawOcc && typeof rawOcc === 'object' && !Array.isArray(rawOcc)) {
        const o = rawOcc as Record<string, number>;
        setOccupancy([
          { name: 'Terisi', value: o.occupied ?? 0 },
          { name: 'Kosong', value: o.available ?? 0 },
          { name: 'Dipesan', value: o.booked ?? 0 },
          { name: 'Perbaikan', value: o.maintenance ?? 0 },
        ]);
      } else if (Array.isArray(rawOcc)) {
        setOccupancy(rawOcc as OccupancyItem[]);
      }

      const rawBookings = bookingsRes.data.data;
      setBookings(Array.isArray(rawBookings) ? rawBookings : []);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      toast.error('Gagal memuat data dashboard');
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">{greeting}, {user?.fullName?.split(' ')[0] || 'User'}!</h1>
          <p className="text-muted-foreground">Berikut ringkasan bisnis kos Anda hari ini.</p>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <p className="text-muted-foreground mb-4">Gagal memuat data dashboard</p>
            <Button onClick={fetchData}>Coba Lagi</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold">{greeting}, {user?.fullName?.split(' ')[0] || 'User'}!</h1>
        <p className="text-muted-foreground">Berikut ringkasan bisnis kos Anda hari ini.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <Link to="/dashboard/properties" className="block">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              {loading ? (
                <>
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-10 w-10" />
                    <Skeleton className="h-4 w-4" />
                  </div>
                  <Skeleton className="h-8 w-12 mt-3" />
                  <Skeleton className="h-4 w-24 mt-1" />
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                      <Building2 className="h-5 w-5 text-blue-500" />
                    </div>
                    {stats && stats.totalProperties > 0 ? (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                  </div>
                  <p className="text-2xl font-bold mt-3">{stats?.totalProperties ?? 0}</p>
                  <p className="text-sm text-muted-foreground">Total Properti</p>
                </>
              )}
            </CardContent>
          </Card>
        </Link>
        <Link to="/dashboard/rooms" className="block">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              {loading ? (
                <>
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-10 w-10" />
                    <Skeleton className="h-4 w-4" />
                  </div>
                  <Skeleton className="h-8 w-12 mt-3" />
                  <Skeleton className="h-4 w-24 mt-1" />
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                      <DoorOpen className="h-5 w-5 text-purple-500" />
                    </div>
                    {stats && stats.totalRooms > 0 ? (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                  </div>
                  <p className="text-2xl font-bold mt-3">{stats?.totalRooms ?? 0}</p>
                  <p className="text-sm text-muted-foreground">Total Kamar</p>
                </>
              )}
            </CardContent>
          </Card>
        </Link>
        <Link to="/dashboard/residents" className="block">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              {loading ? (
                <>
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-10 w-10" />
                    <Skeleton className="h-4 w-4" />
                  </div>
                  <Skeleton className="h-8 w-12 mt-3" />
                  <Skeleton className="h-4 w-24 mt-1" />
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-green-500" />
                    </div>
                    <TrendingUp className="h-4 w-4 text-green-500" />
                  </div>
                  <p className="text-2xl font-bold mt-3">{stats?.occupiedRooms ?? 0}</p>
                  <p className="text-sm text-muted-foreground">Kamar Terisi</p>
                </>
              )}
            </CardContent>
          </Card>
        </Link>
        <Link to="/dashboard/rooms" className="block">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              {loading ? (
                <>
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-10 w-10" />
                    <Skeleton className="h-4 w-4" />
                  </div>
                  <Skeleton className="h-8 w-12 mt-3" />
                  <Skeleton className="h-4 w-24 mt-1" />
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                      <DoorOpen className="h-5 w-5 text-orange-500" />
                    </div>
                    {stats && (stats.availableRooms ?? 0) > 0 ? (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    ) : (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    )}
                  </div>
                  <p className="text-2xl font-bold mt-3">{stats?.availableRooms ?? 0}</p>
                  <p className="text-sm text-muted-foreground">Kamar Kosong</p>
                </>
              )}
            </CardContent>
          </Card>
        </Link>
        <Link to="/dashboard/reports" className="block">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              {loading ? (
                <>
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-10 w-10" />
                    <Skeleton className="h-4 w-4" />
                  </div>
                  <Skeleton className="h-8 w-20 mt-3" />
                  <Skeleton className="h-4 w-28 mt-1" />
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                      <IndianRupee className="h-5 w-5 text-emerald-500" />
                    </div>
                    {stats && stats.monthlyRevenue > 0 ? (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                  </div>
                  <p className="text-2xl font-bold mt-3">{formatCurrency(stats?.monthlyRevenue ?? 0)}</p>
                  <p className="text-sm text-muted-foreground">Pendapatan Bulan Ini</p>
                </>
              )}
            </CardContent>
          </Card>
        </Link>
        <Link to="/dashboard/invoices" className="block">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              {loading ? (
                <>
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-10 w-10" />
                    <Skeleton className="h-4 w-4" />
                  </div>
                  <Skeleton className="h-8 w-12 mt-3" />
                  <Skeleton className="h-4 w-28 mt-1" />
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                      <Receipt className="h-5 w-5 text-red-500" />
                    </div>
                    {stats && stats.pendingPayments > 0 ? (
                      <TrendingUp className="h-4 w-4 text-red-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-green-500" />
                    )}
                  </div>
                  <p className="text-2xl font-bold mt-3">{stats?.pendingPayments ?? 0}</p>
                  <p className="text-sm text-muted-foreground">Tagihan Belum Bayar</p>
                </>
              )}
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Pendapatan Tahunan</CardTitle>
            <Link to="/dashboard/reports">
              <Button variant="ghost" size="sm">Lihat Detail</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenue}>
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `${(v / 1000000).toFixed(1)}jt`} />
                    <Tooltip
                      formatter={(value: number) => [formatCurrency(value), 'Pendapatan']}
                      contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                    />
                    <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Occupancy Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Status Kamar</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={occupancy}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {occupancy.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {occupancy.map((item, index) => (
                    <div key={item.name} className="flex items-center gap-2 text-sm">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                      <span className="text-muted-foreground">{item.name}</span>
                      <span className="font-medium ml-auto">{item.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Booking Terbaru</CardTitle>
            <Link to="/dashboard/bookings">
              <Button variant="ghost" size="sm">Lihat Semua</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-accent/50">
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </div>
                ))}
              </div>
            ) : bookings.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">Belum ada booking</p>
            ) : (
              <div className="space-y-3">
                {bookings.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between p-3 rounded-lg bg-accent/50">
                    <div>
                      <p className="text-sm font-medium">{booking.room?.roomNumber} - {booking.bookingCode}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(booking.createdAt, 'short')}</p>
                    </div>
                    <Badge variant={statusVariant[booking.status] ?? 'default'}>
                      {statusLabel[booking.status] ?? booking.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Aksi Cepat</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Link to="/dashboard/properties">
                <div className="p-4 rounded-lg bg-accent/50 hover:bg-accent transition-colors cursor-pointer">
                  <Building2 className="h-6 w-6 text-blue-500 mb-2" />
                  <p className="text-sm font-medium">Tambah Properti</p>
                  <p className="text-xs text-muted-foreground">Kelola properti baru</p>
                </div>
              </Link>
              <Link to="/dashboard/rooms">
                <div className="p-4 rounded-lg bg-accent/50 hover:bg-accent transition-colors cursor-pointer">
                  <DoorOpen className="h-6 w-6 text-purple-500 mb-2" />
                  <p className="text-sm font-medium">Tambah Kamar</p>
                  <p className="text-xs text-muted-foreground">Atur kamar baru</p>
                </div>
              </Link>
              <Link to="/dashboard/invoices">
                <div className="p-4 rounded-lg bg-accent/50 hover:bg-accent transition-colors cursor-pointer">
                  <Receipt className="h-6 w-6 text-orange-500 mb-2" />
                  <p className="text-sm font-medium">Buat Tagihan</p>
                  <p className="text-xs text-muted-foreground">Generate invoice baru</p>
                </div>
              </Link>
              <Link to="/dashboard/reports">
                <div className="p-4 rounded-lg bg-accent/50 hover:bg-accent transition-colors cursor-pointer">
                  <BarChart3 className="h-6 w-6 text-green-500 mb-2" />
                  <p className="text-sm font-medium">Lihat Laporan</p>
                  <p className="text-xs text-muted-foreground">Analisis keuangan</p>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
