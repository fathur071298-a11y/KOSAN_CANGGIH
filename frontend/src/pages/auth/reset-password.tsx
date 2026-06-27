import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import api from '@/lib/api';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const token = searchParams.get('token');

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = async (data: { password: string; confirmPassword: string }) => {
    if (data.password !== data.confirmPassword) {
      toast.error('Password tidak cocok');
      return;
    }
    setIsLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password: data.password });
      setIsSuccess(true);
      toast.success('Password berhasil direset!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal reset password');
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Token Tidak Valid</h1>
          <p className="text-muted-foreground">Link reset password tidak valid atau sudah kadaluarsa.</p>
          <Link to="/forgot-password" className="text-primary hover:underline">Minta link baru</Link>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="text-center space-y-4">
          <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto" />
          <h1 className="text-2xl font-bold">Password Berhasil Direset</h1>
          <p className="text-muted-foreground">Silakan login dengan password baru Anda.</p>
          <Link to="/login">
            <Button size="lg">Masuk Sekarang</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <Link to="/" className="text-primary font-bold text-xl">Kos Canggih</Link>
          <h1 className="text-3xl font-bold mt-6">Reset Password</h1>
          <p className="text-muted-foreground mt-2">Buat password baru untuk akun Anda</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label>Password Baru</Label>
            <div className="relative">
              <Input type={showPassword ? 'text' : 'password'} placeholder="Minimal 8 karakter" {...register('password', { required: true, minLength: 8 })} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Konfirmasi Password</Label>
            <Input type="password" placeholder="Ulangi password" {...register('confirmPassword', { required: true })} />
          </div>
          <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
            Reset Password
          </Button>
        </form>
      </div>
    </div>
  );
}
