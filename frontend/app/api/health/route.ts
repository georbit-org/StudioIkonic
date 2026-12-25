import { prisma } from '@/lib/server/prisma';
import { jsonOk } from '@/lib/server/http';

export async function GET() {
  let dbStatus = 'disconnected';
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = 'connected';
  } catch {
    dbStatus = 'disconnected';
  }

  return jsonOk({
    status: 'ok',
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
}
