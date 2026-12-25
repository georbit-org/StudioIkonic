import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  __IKONIC_PRISMA__?: PrismaClient;
};

export const prisma =
  globalForPrisma.__IKONIC_PRISMA__ ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__IKONIC_PRISMA__ = prisma;
}
