import { useState, useEffect } from 'react';
import {
  BarChart3, PieChart, Download, FileText, TrendingUp, TrendingDown,
  DollarSign, Calendar,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import type { ApiResponse } from '@/types';

const COLOR_PALETTE = [
  { class: 'bg-blue-500', hex: '#3b82f6' },
  { class: 'bg-purple-500', hex: '#8b5cf6' },
  { class: 'bg-orange-500', hex: '#f97316' },
  { class: 'bg-gray-500', hex: '#6b7280' },
  { class: 'bg-green-500', hex: '#22c55e' },
  { class: 'bg-yellow-500', hex: '#eab308' },
  { class: 'bg-red-500', hex: '#ef4444' },
  { class: 'bg-teal-500', hex: '#14b8a6' },
];

const tabs = [
  { id: 'cashflow', label: 'Cashflow', icon: BarChart3 },
  { id: 'profitloss', label: 'Laba Rugi', icon: TrendingUp },
  { id: 'monthly', label: 'Pendapatan Bulanan', icon: Calendar },
  { id: 'yearly', label: 'Pendapatan Tahunan', icon: PieChart },
];

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState('cashflow');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [yearlyData, setYearlyData] = useState<any[]>([]);
  const [expenseBreakdown, setExpenseBreakdown] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    setError(false);
    try {
      const [statsRes, revenueRes, occRes] = await Promise.all([
        api.get<ApiResponse<any>>('/dashboard/stats'),
        api.get<ApiResponse<any>>('/dashboard/revenue/monthly'),
        api.get<ApiResponse<any>>('/dashboard/occupancy'),
      ]);

      const statsData = statsRes.data?.data ?? statsRes.data;
      const revenueData = revenueRes.data?.data ?? revenueRes.data;
      const occData = occRes.data?.data ?? occRes.data;

      const monthly = Array.isArray(revenueData)
        ? revenueData
        : statsData?.monthlyRevenue ?? [];
      if (monthly.length > 0) {
        setMonthlyData(
          monthly.map((item: any) => ({
            month: item.month ?? '',
            revenue: item.revenue ?? item.amount ?? 0,
            expenses: item.expenses ?? item.cost ?? 0,
          })),
        );
      }

      const yearly = statsData?.yearlyRevenue;
      if (Array.isArray(yearly) && yearly.length > 0) {
        setYearlyData(
          yearly.map((item: any) => ({
            year: item.year ?? '',
            revenue: item.revenue ?? 0,
            expenses: item.expenses ?? 0,
          })),
        );
      }

      const rawBreakdown = Array.isArray(occData)
        ? occData
        : occData?.categories ?? statsData?.expenseBreakdown ?? [];
      if (rawBreakdown.length > 0) {
        setExpenseBreakdown(
          rawBreakdown.map((item: any, i: number) => ({
            category: item.category ?? item.name ?? 'Lainnya',
            amount: item.amount ?? 0,
            percentage: item.percentage ?? 0,
            color: COLOR_PALETTE[i % COLOR_PALETTE.length].class,
            fill: COLOR_PALETTE[i % COLOR_PALETTE.length].hex,
          })),
        );
      }
    } catch (err) {
      console.error('Failed to fetch report data:', err);
      setError(true);
      toast.error('Gagal memuat data laporan');
    } finally {
      setLoading(false);
    }
  }

  const displayData = activeTab === 'yearly' ? yearlyData : monthlyData;

  const totalRevenue = monthlyData.reduce((s: number, m: any) => s + (m.revenue || 0), 0);
  const totalExpenses = monthlyData.reduce((s: number, m: any) => s + (m.expenses || 0), 0);
  const netProfit = totalRevenue - totalExpenses;

  const maxVal = Math.max(...displayData.map((d: any) => Math.max(d.revenue || 0, d.expenses || 0)), 1);

  function handleExportPDF() {
    toast.success('Laporan siap dicetak');
    window.print();
  }

  function handleExportExcel() {
    if (displayData.length === 0) {
      toast.error('Tidak ada data untuk diexport');
      return;
    }
    const labelKey = activeTab === 'yearly' ? 'Tahun' : 'Bulan';
    const headers = `${labelKey},Pendapatan,Pengeluaran`;
    const rows = displayData.map(
      (item: any) => `${item.month || item.year || ''},${item.revenue || 0},${item.expenses || 0}`,
    );
    const csv = `\uFEFF${headers}\n${rows.join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-${activeTab}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('File CSV berhasil diunduh');
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Laporan Keuangan</h1>
            <p className="text-muted-foreground">Analisis keuangan bisnis kos Anda.</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-4 sm:p-6">
                <div className="animate-pulse space-y-3">
                  <div className="h-10 w-10 rounded-lg bg-muted" />
                  <div className="h-4 w-24 bg-muted rounded" />
                  <div className="h-6 w-32 bg-muted rounded" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Laporan Keuangan</h1>
            <p className="text-muted-foreground">Analisis keuangan bisnis kos Anda.</p>
          </div>
        </div>
        <Card>
          <CardContent className="p-12 text-center space-y-4">
            <p className="text-muted-foreground">Gagal memuat data laporan</p>
            <Button onClick={fetchData}>Coba Lagi</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Laporan Keuangan</h1>
          <p className="text-muted-foreground">Analisis keuangan bisnis kos Anda.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExportPDF}>
            <Download className="h-4 w-4 mr-1.5" /> PDF
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportExcel}>
            <FileText className="h-4 w-4 mr-1.5" /> Excel
          </Button>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent'
            }`}
          >
            <tab.icon className="h-4 w-4" /> {tab.label}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-green-500/10">
                <TrendingUp className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Pendapatan</p>
                <p className="text-xl font-bold">{formatCurrency(totalRevenue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-red-500/10">
                <TrendingDown className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Pengeluaran</p>
                <p className="text-xl font-bold">{formatCurrency(totalExpenses)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-blue-500/10">
                <DollarSign className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Laba Bersih</p>
                <p className={`text-xl font-bold ${netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {formatCurrency(netProfit)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>
              {activeTab === 'cashflow' && 'Cashflow Bulanan'}
              {activeTab === 'profitloss' && 'Laba Rugi'}
              {activeTab === 'monthly' && 'Pendapatan Bulanan'}
              {activeTab === 'yearly' && 'Pendapatan Tahunan'}
            </CardTitle>
            <CardDescription>
              {activeTab === 'yearly' ? 'Data tahunan' : '6 bulan terakhir'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {displayData.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">Tidak ada data</p>
            ) : (
              <div className="space-y-3">
                {displayData.map((item: any, i: number) => (
                  <div key={i} className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{item.month || item.year}</span>
                      <span className="text-muted-foreground">{formatCurrency(item.revenue || 0)}</span>
                    </div>
                    {(activeTab === 'cashflow' || activeTab === 'profitloss') && (
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Pendapatan</span>
                        <span>Pengeluaran</span>
                      </div>
                    )}
                    <div className="flex gap-1">
                      <div className="h-3 flex-1 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-500 rounded-full transition-all"
                          style={{ width: `${((item.revenue || 0) / maxVal) * 100}%` }}
                        />
                      </div>
                      {(activeTab === 'cashflow' || activeTab === 'profitloss') && (
                        <div className="h-3 flex-1 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-red-500 rounded-full transition-all"
                            style={{ width: `${((item.expenses || 0) / maxVal) * 100}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rincian Pengeluaran</CardTitle>
            <CardDescription>Berdasarkan kategori</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {expenseBreakdown.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">Tidak ada data</p>
            ) : (
              <>
                <div className="flex justify-center py-4">
                  <div className="relative h-40 w-40">
                    <svg viewBox="0 0 100 100" className="transform -rotate-90">
                      {(() => {
                        let currentAngle = 0;
                        return expenseBreakdown.map((item) => {
                          const startAngle = currentAngle;
                          const angle = (item.percentage / 100) * 360;
                          const endAngle = startAngle + angle;
                          const x1 = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
                          const y1 = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
                          const x2 = 50 + 40 * Math.cos((endAngle * Math.PI) / 180);
                          const y2 = 50 + 40 * Math.sin((endAngle * Math.PI) / 180);
                          const largeArc = angle > 180 ? 1 : 0;
                          currentAngle = endAngle;
                          return (
                            <path
                              key={item.category}
                              d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`}
                              fill={item.fill}
                              className="opacity-80"
                            />
                          );
                        });
                      })()}
                    </svg>
                  </div>
                </div>
                <div className="space-y-2">
                  {expenseBreakdown.map((item) => (
                    <div key={item.category} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${item.color}`} />
                        <span>{item.category}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-muted-foreground">{item.percentage}%</span>
                        <span className="font-medium">{formatCurrency(item.amount)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
