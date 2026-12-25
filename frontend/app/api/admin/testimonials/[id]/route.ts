import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { isRequestAdminAuthorized } from '@/lib/server/session';
import { mapDbTestimonial } from '@/lib/server/data-service';
import { jsonOk, jsonFail } from '@/lib/server/http';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { id } = await context.params;
  const item = await prisma.testimonial.findUnique({ where: { id: Number(id) } });
  if (!item) return jsonFail('Testimonial not found', 404, 'NOT_FOUND');

  return jsonOk(mapDbTestimonial(item));
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { id } = await context.params;
  const tId = Number(id);
  const existing = await prisma.testimonial.findUnique({ where: { id: tId } });
  if (!existing) return jsonFail('Testimonial not found', 404, 'NOT_FOUND');

  const body = await req.json();
  const updated = await prisma.testimonial.update({
    where: { id: tId },
    data: {
      name: body.name !== undefined ? String(body.name).trim() : existing.name,
      role: body.role !== undefined ? String(body.role).trim() : existing.role,
      text: body.text !== undefined ? String(body.text).trim() : existing.text,
      stars: body.stars !== undefined ? Math.min(5, Math.max(1, Number(body.stars))) : existing.stars,
      initials: body.initials !== undefined ? String(body.initials).trim() : existing.initials,
      avatarUrl: body.avatar_url !== undefined ? (body.avatar_url?.trim() || null) : existing.avatarUrl,
      published: body.published !== undefined ? Boolean(body.published) : existing.published,
    },
  });

  return jsonOk(mapDbTestimonial(updated), 'Testimonial updated successfully!');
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
    await prisma.testimonial.delete({ where: { id: Number(id) } });
    return jsonOk({ deletedId: Number(id) }, 'Testimonial removed.');
  } catch {
    return jsonFail('Testimonial not found', 404, 'NOT_FOUND');
  }
}
