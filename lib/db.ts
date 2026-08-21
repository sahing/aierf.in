import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const getPrismaClient = (): PrismaClient | null => {
  if (!process.env.DATABASE_URL || process.env.DATABASE_URL.trim() === '') {
    return null;
  }
  try {
    if (!globalForPrisma.prisma) {
      globalForPrisma.prisma = new PrismaClient({
        log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
      });
    }
    return globalForPrisma.prisma;
  } catch (err) {
    console.warn('Failed to initialize PrismaClient:', err);
    return null;
  }
};
