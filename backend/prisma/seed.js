"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding database...');
    const roles = await Promise.all([
        prisma.role.create({
            data: {
                name: 'Super Admin',
                type: client_1.RoleType.SUPER_ADMIN,
                description: 'Full system access',
                permissions: ['*'],
                isDefault: false,
            },
        }),
        prisma.role.create({
            data: {
                name: 'Owner',
                type: client_1.RoleType.OWNER,
                description: 'Property owner',
                permissions: [
                    'property.*', 'room.*', 'resident.*', 'booking.*',
                    'contract.*', 'invoice.*', 'payment.*', 'expense.*',
                    'notification.*', 'whatsapp.*', 'smartlock.*',
                    'dashboard.*', 'report.*',
                ],
                isDefault: true,
            },
        }),
        prisma.role.create({
            data: {
                name: 'Staff',
                type: client_1.RoleType.STAFF,
                description: 'Operational staff',
                permissions: [
                    'property.read', 'room.*', 'resident.*', 'booking.*',
                    'contract.read', 'invoice.read', 'payment.read',
                    'notification.*',
                ],
                isDefault: false,
            },
        }),
        prisma.role.create({
            data: {
                name: 'Tenant',
                type: client_1.RoleType.TENANT,
                description: 'Boarder / tenant',
                permissions: [
                    'profile.*', 'booking.read', 'contract.read',
                    'invoice.read', 'payment.create',
                ],
                isDefault: false,
            },
        }),
    ]);
    await Promise.all([
        prisma.plan.create({
            data: {
                name: 'Starter',
                slug: 'starter',
                description: 'Perfect for small boarding houses',
                maxRooms: 50,
                maxProperties: 5,
                maxStaff: 2,
                features: [
                    'Basic dashboard', 'Room management', 'Tenant management',
                    'Invoice generation', 'Payment tracking', 'Basic reports',
                    'Email notifications', 'Single property',
                ],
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
                features: [
                    'Advanced dashboard', 'Multi property', 'Online booking',
                    'Digital contract', 'Midtrans payment', 'WhatsApp notification',
                    'Smart lock integration', 'Financial reports', 'Staff management',
                    'Priority support',
                ],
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
                features: [
                    'All Professional features', 'Unlimited rooms', 'Unlimited properties',
                    'Unlimited staff', 'API access', 'Custom integration',
                    'Dedicated support', 'SLA guarantee', 'White label',
                    'Advanced analytics', 'Custom reports',
                ],
                monthlyPrice: 499000,
                yearlyPrice: 4999000,
                sortOrder: 3,
            },
        }),
    ]);
    const hashedPassword = await bcryptjs.hash('Admin123!', 12);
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
    console.log('Seeding completed successfully!');
    console.log('Super admin: admin@koscanggih.com / Admin123!');
}
main()
    .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map