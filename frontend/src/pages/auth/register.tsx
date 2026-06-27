import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthLayout } from '@/components/auth-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';

interface RegisterForm {
  fullName: string;
  email: string;
  phone: string;
  tenantName: string;
  password: string;
  confirmPassword: string;
}

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { register: registerUser } = useAuth();
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>();

  const password = watch('password');

  const passwordChecks = [
    { label: 'Minimal 8 karakter', check: (p: string) => p?.length >= 8 },
    { label: 'Mengandung huruf besar', check: (p: string) => /[A-Z]/.test(p) },
    { label: 'Mengandung angka', check: (p: string) => /\d/.test(p) },
  ];

  const onSubmit = async (data: RegisterForm) => {
    if (data.password !== data.confirmPassword) {
      toast.error('Password tidak cocok');
      return;
    }
    setIsLoading(true);
    try {
      await registerUser({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        password: data.password,
        tenantName: data.tenantName,
      });
      toast.success('Pendaftaran berhasil! Silakan cek email untuk verifikasi.');
      window.location.href = '/login';
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Pendaftaran gagal');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Buat Akun Baru" subtitle="Mulai kelola properti kos Anda dengan mudah">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Nama Lengkap</Label>
            <Input id="fullName" placeholder="Nama Anda" {...register('fullName', { required: 'Nama wajib diisi' })} />
            {errors.fullName && <p className="text-sm text-destructive">{errors.fullName.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Nomor WhatsApp</Label>
            <Input id="phone" placeholder="08123456789" {...register('phone', { required: 'Nomor WA wajib diisi' })} />
            {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="nama@email.com" {...register('email', { required: 'Email wajib diisi' })} />
          {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="tenantName">Nama Bisnis Kos</Label>
          <Input id="tenantName" placeholder="Contoh: Kos Canggih Harmoni" {...register('tenantName', { required: 'Nama bisnis wajib diisi' })} />
          {errors.tenantName && <p className="text-sm text-destructive">{errors.tenantName.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Buat password"
              {...register('password', { required: 'Password wajib diisi' })}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <div className="space-y-1 mt-2">
            {passwordChecks.map((check) => (
              <div key={check.label} className="flex items-center gap-2 text-xs">
                {check.check(password) ? (
                  <CheckCircle2 className="h-3 w-3 text-green-500" />
                ) : (
                  <XCircle className="h-3 w-3 text-muted-foreground" />
                )}
                <span className={check.check(password) ? 'text-green-500' : 'text-muted-foreground'}>{check.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
          <Input id="confirmPassword" type="password" placeholder="Ulangi password" {...register('confirmPassword', { required: 'Konfirmasi password wajib diisi' })} />
          {errors.confirmPassword && <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
          {isLoading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
          Daftar Gratis
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          Dengan mendaftar, Anda menyetujui{' '}
          <Link to="/" className="text-primary hover:underline">Syarat & Ketentuan</Link> dan{' '}
          <Link to="/" className="text-primary hover:underline">Kebijakan Privasi</Link> kami
        </p>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Sudah punya akun?{' '}
        <Link to="/login" className="text-primary font-medium hover:underline">Masuk</Link>
      </p>
    </AuthLayout>
  );
}
