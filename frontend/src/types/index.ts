export function parseFacilities<T>(item: T, fields: (keyof T)[] = ['facilities' as keyof T]): T {
  const result = { ...item };
  for (const field of fields) {
    const val = (result as any)[field];
    if (typeof val === 'string') {
      try { (result as any)[field] = JSON.parse(val); } catch { (result as any)[field] = []; }
    }
  }
  return result;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Property {
  id: string;
  name: string;
  slug: string;
  description?: string;
  address: string;
  city: string;
  province: string;
  latitude?: number;
  longitude?: number;
  facilities: string[];
  status: boolean;
  tenantId: string;
  images: PropertyImage[];
  rooms?: Room[];
  _count?: { rooms: number };
  createdAt: string;
  updatedAt: string;
}

export interface PropertyImage {
  id: string;
  url: string;
  isPrimary: boolean;
}

export interface Room {
  id: string;
  roomNumber: string;
  price: number;
  deposit: number;
  description?: string;
  facilities: string[];
  size?: number;
  floor?: number;
  status: 'AVAILABLE' | 'OCCUPIED' | 'BOOKED' | 'MAINTENANCE';
  propertyId: string;
  property?: Property;
  images: RoomImage[];
  createdAt: string;
}

export interface RoomImage {
  id: string;
  url: string;
  isPrimary: boolean;
}

export interface Resident {
  id: string;
  fullName: string;
  nik?: string;
  phone: string;
  email?: string;
  address?: string;
  ktpPhoto?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  checkInDate: string;
  checkOutDate?: string;
  status: boolean;
  roomId: string;
  room?: Room;
  tenantId: string;
  contracts?: Contract[];
  invoices?: Invoice[];
  payments?: Payment[];
}

export interface Booking {
  id: string;
  bookingCode: string;
  status: 'PENDING' | 'APPROVED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED' | 'EXPIRED';
  checkInDate: string;
  checkOutDate?: string;
  totalAmount: number;
  depositAmount: number;
  dpAmount: number;
  notes?: string;
  expiresAt?: string;
  roomId: string;
  room?: Room;
  propertyId: string;
  property?: Property;
  residentId?: string;
  resident?: Resident;
  payments?: Payment[];
  createdAt: string;
}

export interface Contract {
  id: string;
  contractNumber: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  depositAmount: number;
  status: 'ACTIVE' | 'EXPIRED' | 'TERMINATED';
  pdfUrl?: string;
  signedByOwner: boolean;
  signedByTenant: boolean;
  residentId: string;
  resident?: Resident;
  roomId: string;
  room?: Room;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  amount: number;
  dueDate: string;
  month: number;
  year: number;
  status: 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  description?: string;
  penaltyAmount: number;
  paidAt?: string;
  residentId: string;
  resident?: Resident;
  contractId?: string;
  items?: InvoiceItem[];
  payments?: Payment[];
}

export interface InvoiceItem {
  id: string;
  name: string;
  amount: number;
  type: string;
}

export interface Payment {
  id: string;
  paymentCode: string;
  amount: number;
  method: 'QRIS' | 'VIRTUAL_ACCOUNT' | 'E_WALLET' | 'BANK_TRANSFER' | 'CASH';
  status: 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED' | 'REFUNDED';
  snapToken?: string;
  redirectUrl?: string;
  transactionId?: string;
  paidAt?: string;
  bookingId?: string;
  invoiceId?: string;
  invoice?: Invoice;
  residentId?: string;
  resident?: Resident;
}

export interface Expense {
  id: string;
  name: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
  receiptUrl?: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  createdAt: string;
}

export interface Plan {
  id: string;
  name: string;
  slug: string;
  description?: string;
  maxRooms: number;
  maxProperties: number;
  maxStaff: number;
  features: string[];
  monthlyPrice: number;
  yearlyPrice: number;
  sortOrder: number;
}

export interface DashboardStats {
  totalProperties: number;
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  occupancyRate: number;
  monthlyRevenue: number;
  pendingPayments: number;
  todayBookings: number;
  activeResidents: number;
}
