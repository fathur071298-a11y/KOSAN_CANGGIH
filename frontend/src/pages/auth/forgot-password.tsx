import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Loader2, ArrowLeft, MailCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthLayout } from '@/components/auth-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import api from '@/lib/api';

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<{ email: string }>();

  const onSubmit = async (data: { email: string }) => {
    setIsLoading(true);
    try {
      await api.post('/auth/forgot-password', data);
      setIsSent(true);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal mengirim email reset');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSent) {
    return (
      <AuthLayout title="Cek Email Anda" subtitle="">
        <div className="text-center space-y-6">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
            <MailCheck className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-xl font-semibold">Email Terkirim</h2>
          <p className="text-muted-foreground">
            Kami telah mengirimkan link reset password ke email Anda. Silakan cek inbox atau folder spam.
          </p>
          <Link to="/login" className="inline-flex items-center gap-2 text-primary hover:underline">
            <ArrowLeft className="h-4 w-4" /> Kembali ke Login
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Lupa Password?" subtitle="Masukkan email Anda dan kami akan mengirimkan link reset password">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="nama@email.com" {...register('email', { required: 'Email wajib diisi' })} />
          {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
          {isLoading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
          Kirim Link Reset
        </Button>
      </form>
      <p className="mt-6 text-center">
        <Link to="/login" className="text-primary hover:underline inline-flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Login
        </Link>
      </p>
    </AuthLayout>
  );
}
