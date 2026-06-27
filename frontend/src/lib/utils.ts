import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date, format: 'short' | 'long' | 'full' = 'short'): string {
  const d = new Date(date);
  const options: Intl.DateTimeFormatOptions = {
    ...(format === 'short' && { dateStyle: 'short' }),
    ...(format === 'long' && { dateStyle: 'long' }),
    ...(format === 'full' && { dateStyle: 'full', timeStyle: 'short' }),
  };
  return d.toLocaleDateString('id-ID', options);
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    active: 'text-green-500 bg-green-500/10',
    inactive: 'text-gray-500 bg-gray-500/10',
    pending: 'text-yellow-500 bg-yellow-500/10',
    paid: 'text-green-500 bg-green-500/10',
    failed: 'text-red-500 bg-red-500/10',
    expired: 'text-orange-500 bg-orange-500/10',
    available: 'text-green-500 bg-green-500/10',
    occupied: 'text-blue-500 bg-blue-500/10',
    booked: 'text-yellow-500 bg-yellow-500/10',
    maintenance: 'text-red-500 bg-red-500/10',
    overdue: 'text-red-500 bg-red-500/10',
    cancelled: 'text-gray-500 bg-gray-500/10',
    approved: 'text-blue-500 bg-blue-500/10',
    checked_in: 'text-green-500 bg-green-500/10',
    checked_out: 'text-gray-500 bg-gray-500/10',
  };
  return colors[status.toLowerCase()] || 'text-gray-500 bg-gray-500/10';
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}
