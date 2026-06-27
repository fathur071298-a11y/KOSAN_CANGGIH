import { useState } from 'react';
import {
  User, Shield, Bell, Building2, Save, Camera, Eye, EyeOff, Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import toast from 'react-hot-toast';

const tabs = [
  { id: 'profile', label: 'Profil', icon: User },
  { id: 'tenant', label: 'Perusahaan', icon: Building2 },
  { id: 'notifications', label: 'Notifikasi', icon: Bell },
  { id: 'security', label: 'Keamanan', icon: Shield },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const handleSave = () => {
    toast.success('Pengaturan berhasil disimpan');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Pengaturan</h1>
        <p className="text-muted-foreground">Kelola pengaturan akun dan aplikasi.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-56 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              }`}
            >
              <tab.icon className="h-4 w-4" /> {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1">
          {activeTab === 'profile' && (
            <Card>
              <CardHeader>
                <CardTitle>Informasi Profil</CardTitle>
                <CardDescription>Kelola informasi profil akun Anda.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                  <div className="relative">
                    <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-semibold text-primary overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&q=80"
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-primary text-primary-foreground shadow">
                      <Camera className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div>
                    <p className="font-semibold">Admin Kos</p>
                    <p className="text-sm text-muted-foreground">admin@koscanggih.com</p>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Nama Lengkap</label>
                    <Input defaultValue="Admin Kos" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Email</label>
                    <Input type="email" defaultValue="admin@koscanggih.com" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">No. Telepon</label>
                    <Input type="tel" defaultValue="08123456789" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Jabatan</label>
                    <Input defaultValue="Pemilik" />
                  </div>
                </div>
                <Button onClick={handleSave}>
                  <Save className="h-4 w-4 mr-2" /> Simpan Perubahan
                </Button>
              </CardContent>
            </Card>
          )}

          {activeTab === 'tenant' && (
            <Card>
              <CardHeader>
                <CardTitle>Informasi Perusahaan</CardTitle>
                <CardDescription>Kelola informasi bisnis kos Anda.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-xl bg-primary/10 flex items-center justify-center text-xl font-bold text-primary">
                    KC
                  </div>
                  <Button variant="outline" size="sm">
                    <Camera className="h-4 w-4 mr-1.5" /> Ganti Logo
                  </Button>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Nama Bisnis</label>
                    <Input defaultValue="Kos Canggih" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Slug</label>
                    <Input defaultValue="koscanggih" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Alamat</label>
                    <Input defaultValue="Jl. Mawar No. 10, Jakarta" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">No. Telepon</label>
                    <Input defaultValue="021-12345678" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Website</label>
                    <Input defaultValue="https://koscanggih.com" />
                  </div>
                </div>
                <Button onClick={handleSave}>
                  <Save className="h-4 w-4 mr-2" /> Simpan Perubahan
                </Button>
              </CardContent>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card>
              <CardHeader>
                <CardTitle>Pengaturan Notifikasi</CardTitle>
                <CardDescription>Atur notifikasi yang ingin Anda terima.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {[
                  { label: 'Pembayaran', desc: 'Notifikasi saat pembayaran diterima' },
                  { label: 'Booking Baru', desc: 'Notifikasi saat ada booking baru' },
                  { label: 'Tagihan Jatuh Tempo', desc: 'Notifikasi pengingat tagihan' },
                  { label: 'Kontrak Berakhir', desc: 'Notifikasi saat kontrak akan berakhir' },
                  { label: 'Pengeluaran', desc: 'Notifikasi saat mencatat pengeluaran' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-10 h-6 bg-muted rounded-full peer peer-checked:bg-primary after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-4" />
                    </label>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card>
              <CardHeader>
                <CardTitle>Keamanan Akun</CardTitle>
                <CardDescription>Ubah password akun Anda.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Password Saat Ini</label>
                  <div className="relative">
                    <Input type={showPassword ? 'text' : 'password'} placeholder="Masukkan password saat ini" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Password Baru</label>
                    <div className="relative">
                      <Input type={showNewPassword ? 'text' : 'password'} placeholder="Password baru" />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Konfirmasi Password</label>
                    <Input type="password" placeholder="Konfirmasi password baru" />
                  </div>
                </div>
                <Button onClick={handleSave}>
                  <Save className="h-4 w-4 mr-2" /> Update Password
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
