export const RoleType = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  OWNER: 'OWNER',
  STAFF: 'STAFF',
  TENANT: 'TENANT',
} as const;

export const RoomStatus = {
  AVAILABLE: 'AVAILABLE',
  OCCUPIED: 'OCCUPIED',
  BOOKED: 'BOOKED',
  MAINTENANCE: 'MAINTENANCE',
} as const;

export const BookingStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  CHECKED_IN: 'CHECKED_IN',
  CHECKED_OUT: 'CHECKED_OUT',
  CANCELLED: 'CANCELLED',
  EXPIRED: 'EXPIRED',
} as const;

export const PaymentStatus = {
  PENDING: 'PENDING',
  PAID: 'PAID',
  FAILED: 'FAILED',
  EXPIRED: 'EXPIRED',
  REFUNDED: 'REFUNDED',
} as const;

export const PaymentMethod = {
  QRIS: 'QRIS',
  VIRTUAL_ACCOUNT: 'VIRTUAL_ACCOUNT',
  E_WALLET: 'E_WALLET',
  BANK_TRANSFER: 'BANK_TRANSFER',
  CASH: 'CASH',
} as const;

export const InvoiceStatus = {
  PENDING: 'PENDING',
  PAID: 'PAID',
  OVERDUE: 'OVERDUE',
  CANCELLED: 'CANCELLED',
} as const;

export const ContractStatus = {
  ACTIVE: 'ACTIVE',
  EXPIRED: 'EXPIRED',
  TERMINATED: 'TERMINATED',
} as const;

export const SubscriptionStatus = {
  TRIAL: 'TRIAL',
  ACTIVE: 'ACTIVE',
  EXPIRED: 'EXPIRED',
  CANCELLED: 'CANCELLED',
  PAST_DUE: 'PAST_DUE',
} as const;

export const NotificationType = {
  BOOKING_NEW: 'BOOKING_NEW',
  PAYMENT_NEW: 'PAYMENT_NEW',
  INVOICE_NEW: 'INVOICE_NEW',
  CONTRACT_EXPIRING: 'CONTRACT_EXPIRING',
  CONTRACT_EXPIRED: 'CONTRACT_EXPIRED',
  SYSTEM: 'SYSTEM',
} as const;

export const RoleTypeList = Object.values(RoleType);
export const RoomStatusList = Object.values(RoomStatus);
export const BookingStatusList = Object.values(BookingStatus);
export const PaymentStatusList = Object.values(PaymentStatus);
export const PaymentMethodList = Object.values(PaymentMethod);
export const InvoiceStatusList = Object.values(InvoiceStatus);
export const ContractStatusList = Object.values(ContractStatus);
export const SubscriptionStatusList = Object.values(SubscriptionStatus);
export const NotificationTypeList = Object.values(NotificationType);

export type RoleType = (typeof RoleType)[keyof typeof RoleType];
export type RoomStatus = (typeof RoomStatus)[keyof typeof RoomStatus];
export type BookingStatus = (typeof BookingStatus)[keyof typeof BookingStatus];
export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];
export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];
export type InvoiceStatus = (typeof InvoiceStatus)[keyof typeof InvoiceStatus];
export type ContractStatus = (typeof ContractStatus)[keyof typeof ContractStatus];
export type SubscriptionStatus = (typeof SubscriptionStatus)[keyof typeof SubscriptionStatus];
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];
