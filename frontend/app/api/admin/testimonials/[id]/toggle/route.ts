import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { isRequestAdminAuthorized } from '@/lib/server/session';
import { mapDbTestimonial } from '@/lib/server/data-service';
import { jsonOk, jsonFail } from '@/lib/server/http';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { id } = await context.params;
  const tId = Number(id);
  const existing = await prisma.testimonial.findUnique({ where: { id: tId } });
  if (!existing) return jsonFail('Testimonial not found', 404, 'NOT_FOUND');

  const updated = await prisma.testimonial.update({
    where: { id: tId },
    data: { published: !existing.published },
  });

  return jsonOk(
    mapDbTestimonial(updated),
    updated.published ? 'Testimonial is now visible on site.' : 'Testimonial hidden from site.'
  );
}
