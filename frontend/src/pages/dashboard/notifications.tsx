import { useState, useMemo } from 'react';
import {
  Bell, CheckCheck, DollarSign, AlertTriangle, Calendar, Info,
  Mail, MailOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { Notification } from '@/types';

const mockNotifications: Notification[] = [
  { id: '1', type: 'payment', title: 'Pembayaran Diterima', message: 'Ahmad Fauzi membayar tagihan Rp 1.500.000', isRead: false, createdAt: '2026-06-18T10:00:00Z' },
  { id: '2', type: 'warning', title: 'Tagihan Jatuh Tempo', message: '3 tagihan belum dibayar, total Rp 4.500.000', isRead: false, createdAt: '2026-06-18T05:00:00Z' },
  { id: '3', type: 'booking', title: 'Booking Baru', message: 'Dodi Prasetyo booking kamar A-03', isRead: false, createdAt: '2026-06-17T14:00:00Z' },
  { id: '4', type: 'info', title: 'Kontrak Berakhir', message: 'Kontrak Citra Dewi akan berakhir dalam 7 hari', isRead: true, createdAt: '2026-06-16T09:00:00Z' },
  { id: '5', type: 'payment', title: 'Pembayaran Diterima', message: 'Budi Santoso membayar tagihan Rp 1.500.000', isRead: true, createdAt: '2026-06-15T11:00:00Z' },
  { id: '6', type: 'info', title: 'Kamar Tersedia', message: 'Kamar A-02 sudah tersedia setelah check out', isRead: true, createdAt: '2026-06-14T08:00:00Z' },
];

const typeConfig: Record<string, { icon: any; color: string }> = {
  payment: { icon: DollarSign, color: 'text-green-500 bg-green-500/10' },
  warning: { icon: AlertTriangle, color: 'text-red-500 bg-red-500/10' },
  booking: { icon: Calendar, color: 'text-blue-500 bg-blue-500/10' },
  info: { icon: Info, color: 'text-yellow-500 bg-yellow-500/10' },
};

const typeTabs = [
  { value: '', label: 'Semua' },
  { value: 'payment', label: 'Pembayaran' },
  { value: 'booking', label: 'Booking' },
  { value: 'warning', label: 'Peringatan' },
  { value: 'info', label: 'Info' },
];

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} menit lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} hari lalu`;
  return `${Math.floor(days / 30)} bulan lalu`;
}

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState('');
  const [data, setData] = useState<Notification[]>(mockNotifications);

  const filtered = useMemo(() => {
    return activeTab ? data.filter((n) => n.type === activeTab) : data;
  }, [activeTab, data]);

  const unreadCount = data.filter((n) => !n.isRead).length;

  const handleMarkAllRead = () => {
    setData((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleToggleRead = (id: string) => {
    setData((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: !n.isRead } : n)));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">Notifikasi</h1>
            {unreadCount > 0 && (
              <Badge variant="default" className="rounded-full px-2">{unreadCount}</Badge>
            )}
          </div>
          <p className="text-muted-foreground">Semua notifikasi dan aktivitas.</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
            <CheckCheck className="h-4 w-4 mr-1.5" /> Tandai Semua Dibaca
          </Button>
        )}
      </div>

      <div className="flex gap-1 overflow-x-auto pb-1">
        {typeTabs.map((tab) => (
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
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Bell className="h-16 w-16 text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-semibold">Tidak Ada Notifikasi</h3>
            <p className="text-sm text-muted-foreground mt-1">Semua notifikasi akan muncul di sini.</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0 divide-y">
            {filtered.map((notification) => {
              const cfg = typeConfig[notification.type] || typeConfig.info;
              const Icon = cfg.icon;
              return (
                <button
                  key={notification.id}
                  onClick={() => handleToggleRead(notification.id)}
                  className={`w-full flex items-start gap-4 p-4 text-left transition-colors hover:bg-accent/50 ${
                    !notification.isRead ? 'bg-primary/5' : ''
                  }`}
                >
                  <div className={`p-2.5 rounded-full shrink-0 ${cfg.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium">{notification.title}</p>
                      <div className="flex items-center gap-2 shrink-0">
                        {!notification.isRead && <span className="h-2 w-2 rounded-full bg-primary" />}
                        {notification.isRead ? (
                          <MailOpen className="h-3.5 w-3.5 text-muted-foreground" />
                        ) : (
                          <Mail className="h-3.5 w-3.5 text-primary" />
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">{notification.message}</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">{timeAgo(notification.createdAt)}</p>
                  </div>
                </button>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
