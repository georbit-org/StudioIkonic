import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { isRequestAdminAuthorized } from '@/lib/server/session';
import { jsonOk, jsonFail } from '@/lib/server/http';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { id } = await context.params;
  const leadId = Number(id);
  const existing = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!existing) return jsonFail('Lead not found', 404, 'NOT_FOUND');

  const body = await req.json();
  const updated = await prisma.lead.update({
    where: { id: leadId },
    data: {
      status: body.status !== undefined ? String(body.status) : existing.status,
      notes: body.notes !== undefined ? String(body.notes) : existing.notes,
    },
  });

  return jsonOk(
    {
      id: updated.id,
      name: updated.name,
      phone: updated.phone,
      email: updated.email,
      service: updated.service,
      budget: updated.budget,
      message: updated.message,
      status: updated.status,
      notes: updated.notes,
      created_at: updated.createdAt.toISOString().replace('T', ' ').substring(0, 16),
    },
    'Lead updated!'
  );
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { id } = await context.params;
  try {
    await prisma.lead.delete({ where: { id: Number(id) } });
    return jsonOk({ deletedId: Number(id) }, 'Lead deleted.');
  } catch {
    return jsonFail('Lead not found', 404, 'NOT_FOUND');
  }
}
