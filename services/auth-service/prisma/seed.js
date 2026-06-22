"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    const passwordHash = await bcryptjs_1.default.hash('Admin@123', 12);
    await prisma.user.upsert({
        where: { email: 'admin@auragems.com' },
        update: {},
        create: {
            email: 'admin@auragems.com',
            passwordHash,
            firstName: 'Aura',
            lastName: 'Admin',
            role: client_1.Role.SUPER_ADMIN,
            isEmailVerified: true,
        },
    });
    await prisma.user.upsert({
        where: { email: 'customer@auragems.com' },
        update: {},
        create: {
            email: 'customer@auragems.com',
            passwordHash: await bcryptjs_1.default.hash('Customer@123', 12),
            firstName: 'Jane',
            lastName: 'Doe',
            role: client_1.Role.CUSTOMER,
            isEmailVerified: true,
        },
    });
    const permissions = [
        { role: client_1.Role.CUSTOMER, permissions: ['read:products', 'write:orders', 'write:reviews'] },
        { role: client_1.Role.ADMIN, permissions: ['manage:products', 'manage:orders', 'read:analytics'] },
        { role: client_1.Role.SUPER_ADMIN, permissions: ['*'] },
    ];
    for (const p of permissions) {
        await prisma.rolePermission.upsert({
            where: { role: p.role },
            update: { permissions: p.permissions },
            create: p,
        });
    }
    console.log('Auth seed completed');
}
main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
