import { prisma } from '@/lib/server/prisma';
import { isRequestAdminAuthorized } from '@/lib/server/session';
import { jsonOk, jsonFail } from '@/lib/server/http';

export async function GET() {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const rows = await prisma.lead.findMany({
    orderBy: { createdAt: 'desc' },
  });

  const leads = rows.map((l) => ({
    id: l.id,
    name: l.name,
    phone: l.phone,
    email: l.email,
    service: l.service,
    budget: l.budget,
    message: l.message,
    status: l.status,
    notes: l.notes,
    created_at: l.createdAt.toISOString().replace('T', ' ').substring(0, 16),
  }));

  return jsonOk(leads);
}
