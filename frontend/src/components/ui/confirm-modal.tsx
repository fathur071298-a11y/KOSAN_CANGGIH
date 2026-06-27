import { AlertTriangle } from 'lucide-react';
import { Button } from './button';
import { Card, CardContent } from './card';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'default' | 'destructive';
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Ya',
  cancelLabel = 'Batal',
  variant = 'destructive',
  onConfirm,
  onCancel,
  loading,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onCancel} />
      <Card className="relative w-full max-w-sm mx-4 shadow-2xl animate-in fade-in zoom-in-95">
        <CardContent className="p-6 text-center">
          <div
            className={`mx-auto mb-4 h-12 w-12 rounded-full flex items-center justify-center ${
              variant === 'destructive' ? 'bg-destructive/10' : 'bg-primary/10'
            }`}
          >
            <AlertTriangle
              className={`h-6 w-6 ${variant === 'destructive' ? 'text-destructive' : 'text-primary'}`}
            />
          </div>
          <h3 className="text-lg font-semibold mb-2">{title}</h3>
          <p className="text-sm text-muted-foreground mb-6">{message}</p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={onCancel} disabled={loading}>
              {cancelLabel}
            </Button>
            <Button
              variant={variant === 'destructive' ? 'destructive' : 'default'}
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? 'Memproses...' : confirmLabel}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
