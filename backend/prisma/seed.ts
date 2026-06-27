import { PrismaClient } from '@prisma/client';
import { RoleType } from '../src/common/enums';
import * as bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create roles
  const roles = await Promise.all([
    prisma.role.create({
      data: {
        name: 'Super Admin',
        type: RoleType.SUPER_ADMIN,
        description: 'Full system access',
        permissions: JSON.stringify(['*']),
        isDefault: false,
      },
    }),
    prisma.role.create({
      data: {
        name: 'Owner',
        type: RoleType.OWNER,
        description: 'Property owner',
        permissions: JSON.stringify([
          'property.*', 'room.*', 'resident.*', 'booking.*',
          'contract.*', 'invoice.*', 'payment.*', 'expense.*',
          'notification.*', 'whatsapp.*', 'smartlock.*',
          'dashboard.*', 'report.*',
        ]),
        isDefault: true,
      },
    }),
    prisma.role.create({
      data: {
        name: 'Staff',
        type: RoleType.STAFF,
        description: 'Operational staff',
        permissions: JSON.stringify([
          'property.read', 'room.*', 'resident.*', 'booking.*',
          'contract.read', 'invoice.read', 'payment.read',
          'notification.*',
        ]),
        isDefault: false,
      },
    }),
    prisma.role.create({
      data: {
        name: 'Tenant',
        type: RoleType.TENANT,
        description: 'Boarder / tenant',
        permissions: JSON.stringify([
          'profile.*', 'booking.read', 'contract.read',
          'invoice.read', 'payment.create',
        ]),
        isDefault: false,
      },
    }),
  ]);

  // Create plans
  await Promise.all([
    prisma.plan.create({
      data: {
        name: 'Starter',
        slug: 'starter',
        description: 'Perfect for small boarding houses',
        maxRooms: 50,
        maxProperties: 5,
        maxStaff: 2,
        features: JSON.stringify([
          'Basic dashboard', 'Room management', 'Tenant management',
          'Invoice generation', 'Payment tracking', 'Basic reports',
          'Email notifications', 'Single property',
        ]),
        monthlyPrice: 49000,
        yearlyPrice: 499000,
        sortOrder: 1,
      },
    }),
    prisma.plan.create({
      data: {
        name: 'Professional',
        slug: 'professional',
        description: 'For growing boarding house businesses',
        maxRooms: 500,
        maxProperties: 20,
        maxStaff: 10,
        features: JSON.stringify([
          'Advanced dashboard', 'Multi property', 'Online booking',
          'Digital contract', 'Midtrans payment', 'WhatsApp notification',
          'Smart lock integration', 'Financial reports', 'Staff management',
          'Priority support',
        ]),
        monthlyPrice: 149000,
        yearlyPrice: 1499000,
        sortOrder: 2,
      },
    }),
    prisma.plan.create({
      data: {
        name: 'Enterprise',
        slug: 'enterprise',
        description: 'For large boarding house networks',
        maxRooms: 999999,
        maxProperties: 999,
        maxStaff: 999,
        features: JSON.stringify([
          'All Professional features', 'Unlimited rooms', 'Unlimited properties',
          'Unlimited staff', 'API access', 'Custom integration',
          'Dedicated support', 'SLA guarantee', 'White label',
          'Advanced analytics', 'Custom reports',
        ]),
        monthlyPrice: 499000,
        yearlyPrice: 4999000,
        sortOrder: 3,
      },
    }),
  ]);

  const hashedPassword = await bcryptjs.hash('Admin123!', 12);

  // Create super admin
  await prisma.user.create({
    data: {
      email: 'admin@koscanggih.com',
      password: hashedPassword,
      fullName: 'Super Admin',
      phone: '6281234567890',
      isVerified: true,
      roleId: roles[0].id,
    },
  });

  // Create tenant & owner user
  const tenant = await prisma.tenant.create({
    data: {
      name: 'Kos Canggih Premium',
      slug: 'kos-canggih-premium',
    },
  });

  const ownerUser = await prisma.user.create({
    data: {
      email: 'owner@koscanggih.com',
      password: hashedPassword,
      fullName: 'Budi Santoso',
      phone: '6281234567891',
      isVerified: true,
      roleId: roles[1].id,
      tenantId: tenant.id,
    },
  });

  // Create properties
  const property1 = await prisma.property.create({
    data: {
      name: 'Kos Canggih Premium Diponegoro',
      slug: 'kos-canggih-premium-diponegoro',
      description: 'Kos premium eksklusif di pusat kota dengan fasilitas lengkap dan akses 24 jam.',
      address: 'Jl. Diponegoro No. 123',
      city: 'Surabaya',
      province: 'Jawa Timur',
      latitude: -7.2575,
      longitude: 112.7521,
      status: true,
      tenantId: tenant.id,
    },
  });

  const property2 = await prisma.property.create({
    data: {
      name: 'Kos Canggih Eksekutif Sudirman',
      slug: 'kos-canggih-eksekutif-sudirman',
      description: 'Kos eksekutif modern dengan fasilitas premium dan lingkungan asri.',
      address: 'Jl. Sudirman No. 45',
      city: 'Surabaya',
      province: 'Jawa Timur',
      latitude: -7.2645,
      longitude: 112.7458,
      status: true,
      tenantId: tenant.id,
    },
  });

  // Create rooms for property1
  const roomPrices = [1500000, 2000000, 3000000, 5000000];
  const roomStatuses = ['OCCUPIED', 'AVAILABLE', 'AVAILABLE', 'OCCUPIED', 'AVAILABLE', 'MAINTENANCE', 'AVAILABLE', 'BOOKED', 'OCCUPIED', 'AVAILABLE'];

  const rooms: any[] = [];
  for (let i = 1; i <= 10; i++) {
    const ri = (i - 1) % 4;
    const room = await prisma.room.create({
      data: {
        roomNumber: `A-${String(i).padStart(2, '0')}`,
        floor: Math.ceil(i / 4),
        price: roomPrices[ri],
        size: 18 + ri * 6,
        status: roomStatuses[i - 1],
        description: `Kamar lantai ${Math.ceil(i / 4)}, fasilitas lengkap.`,
        propertyId: property1.id,
      },
    });
    rooms.push(room);
  }

  // Create rooms for property2
  for (let i = 1; i <= 6; i++) {
    const ri = Math.min(i - 1, 3);
    await prisma.room.create({
      data: {
        roomNumber: `B-${String(i).padStart(2, '0')}`,
        floor: Math.ceil(i / 3),
        price: roomPrices[ri] + 500000,
        size: 20 + ri * 5,
        status: i <= 3 ? 'OCCUPIED' : 'AVAILABLE',
        description: `Kamar lantai ${Math.ceil(i / 3)}, view kota.`,
        propertyId: property2.id,
      },
    });
  }

  // Create residents (assign to rooms that are OCCUPIED or BOOKED)
  const residentData = [
    { fullName: 'Ahmad Fauzi', phone: '628111111111', email: 'ahmad@email.com', roomIdx: 0 },
    { fullName: 'Siti Nurhaliza', phone: '628222222222', email: 'siti@email.com', roomIdx: 3 },
    { fullName: 'Rudi Hartono', phone: '628333333333', email: 'rudi@email.com', roomIdx: 8 },
    { fullName: 'Dewi Lestari', phone: '628444444444', email: 'dewi@email.com', roomIdx: 7 },
    { fullName: 'Bambang Suprapto', phone: '628555555555', email: 'bambang@email.com', roomIdx: 0 },
  ];

  const residents: any[] = [];
  for (const r of residentData) {
    const resident = await prisma.resident.create({
      data: {
        fullName: r.fullName,
        phone: r.phone,
        email: r.email,
        emergencyContact: '628999999999',
        emergencyPhone: '628999999998',
        checkInDate: new Date(),
        status: true,
        roomId: rooms[r.roomIdx].id,
        tenantId: tenant.id,
      },
    });
    residents.push(resident);
  }

  const now = new Date();

  // Create bookings
  const bookingStatuses = ['APPROVED', 'CHECKED_IN', 'PENDING', 'CHECKED_IN', 'CANCELLED'];
  for (let i = 0; i < 5; i++) {
    await prisma.booking.create({
      data: {
        bookingCode: `BK-${String(1000 + i).padStart(4, '0')}`,
        status: bookingStatuses[i],
        checkInDate: new Date(now.getFullYear(), now.getMonth(), 1 + i),
        checkOutDate: new Date(now.getFullYear(), now.getMonth() + 1, 1 + i),
        duration: 12,
        totalAmount: roomPrices[i % 4] * 12,
        notes: 'Booking via aplikasi',
        tenantId: tenant.id,
        propertyId: property1.id,
        residentId: residents[i % residents.length].id,
        roomId: rooms[i * 2].id,
        createdById: ownerUser.id,
      },
    });
  }

  // Create contracts (3 active, 1 expired)
  const contractData = [
    { start: new Date(now.getFullYear() - 1, 0, 1), end: new Date(now.getFullYear(), 11, 31), signedByOwner: true, signedByTenant: true, status: 'ACTIVE', residentIdx: 0, roomIdx: 0 },
    { start: new Date(now.getFullYear() - 6, 3, 1), end: new Date(now.getFullYear() + 6, 2, 28), signedByOwner: true, signedByTenant: true, status: 'ACTIVE', residentIdx: 1, roomIdx: 3 },
    { start: new Date(now.getFullYear() - 2, 0, 1), end: new Date(now.getFullYear() - 1, 11, 31), signedByOwner: true, signedByTenant: true, status: 'EXPIRED', residentIdx: 2, roomIdx: 8 },
    { start: new Date(now.getFullYear() - 3, 6, 1), end: new Date(now.getFullYear(), 6, 1), signedByOwner: true, signedByTenant: false, status: 'ACTIVE', residentIdx: 3, roomIdx: 7 },
  ];

  for (const c of contractData) {
    await prisma.contract.create({
      data: {
        contractNumber: `KNT-${String(2000 + contractData.indexOf(c)).padStart(4, '0')}`,
        startDate: c.start,
        endDate: c.end,
        monthlyRent: roomPrices[c.roomIdx % 4],
        depositAmount: roomPrices[c.roomIdx % 4],
        status: c.status as any,
        signedByOwner: c.signedByOwner,
        signedByTenant: c.signedByTenant,
        terms: 'Sewa selama periode kontrak. Pembayaran setiap tanggal 1.',
        tenantId: tenant.id,
        residentId: residents[c.residentIdx].id,
        roomId: rooms[c.roomIdx].id,
      },
    });
  }

  // Create invoices
  const invoiceMonths = [now.getMonth() + 1, now.getMonth(), now.getMonth() - 1, now.getMonth() + 1, now.getMonth()];
  const invoiceStatuses = ['PENDING', 'PAID', 'PAID', 'OVERDUE', 'PENDING'];
  for (let i = 0; i < 5; i++) {
    const dueDate = new Date(now.getFullYear(), invoiceMonths[i] - 1, 10);
    const paidAt = invoiceStatuses[i] === 'PAID' ? new Date(dueDate.getTime() - 24 * 60 * 60 * 1000) : null;
    await prisma.invoice.create({
      data: {
        invoiceNumber: `INV-${now.getFullYear()}-${String(100 + i).padStart(3, '0')}`,
        month: invoiceMonths[i],
        year: now.getFullYear(),
        amount: roomPrices[i % 4],
        dueDate,
        paidAt,
        status: invoiceStatuses[i] as any,
        description: 'Sewa bulanan',
        tenantId: tenant.id,
        residentId: residents[i % residents.length].id,
      },
    });
  }

  // Create payments
  await prisma.payment.create({
    data: {
      paymentCode: `PMT-${String(100).padStart(4, '0')}`,
      method: 'BANK_TRANSFER',
      amount: roomPrices[1],
      status: 'PAID',
      paidAt: new Date(now.getFullYear(), now.getMonth(), 1),
      tenantId: tenant.id,
      residentId: residents[1].id,
    },
  });

  await prisma.payment.create({
    data: {
      paymentCode: `PMT-${String(101).padStart(4, '0')}`,
      method: 'QRIS',
      amount: roomPrices[0],
      status: 'PENDING',
      tenantId: tenant.id,
      residentId: residents[0].id,
    },
  });

  // Create expenses
  const expenseCategories = ['Listrik', 'Air', 'Kebersihan', 'Keamanan', 'Perawatan'];
  for (let i = 0; i < 5; i++) {
    await prisma.expense.create({
      data: {
        name: expenseCategories[i],
        description: `Biaya ${expenseCategories[i]} ${now.toLocaleString('id-ID', { month: 'long' })} ${now.getFullYear()}`,
        amount: 200000 + i * 100000,
        category: expenseCategories[i],
        date: new Date(now.getFullYear(), now.getMonth(), 1 + i),
        tenantId: tenant.id,
      },
    });
  }

  console.log('Seeding completed successfully!');
  console.log('Super admin: admin@koscanggih.com / Admin123!');
  console.log('Owner: owner@koscanggih.com / Admin123!');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
