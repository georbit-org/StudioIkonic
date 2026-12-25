import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { isRequestAdminAuthorized } from '@/lib/server/session';
import { mapDbTestimonial } from '@/lib/server/data-service';
import { jsonOk, jsonFail } from '@/lib/server/http';

export async function POST(req: NextRequest) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { id, direction } = await req.json();
  const list = await prisma.testimonial.findMany({
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  });

  const index = list.findIndex((t) => t.id === Number(id));
  if (index === -1) return jsonFail('Testimonial not found', 404, 'NOT_FOUND');

  const targetIdx = direction === 'up' ? index - 1 : index + 1;
  if (targetIdx < 0 || targetIdx >= list.length) {
    return jsonOk(list.map(mapDbTestimonial));
  }

  const reordered = [...list];
  const temp = reordered[index];
  reordered[index] = reordered[targetIdx];
  reordered[targetIdx] = temp;

  await prisma.$transaction(
    reordered.map((item, idx) =>
      prisma.testimonial.update({
        where: { id: item.id },
        data: { sortOrder: idx },
      })
    )
  );

  const updated = await prisma.testimonial.findMany({
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  });

  return jsonOk(updated.map(mapDbTestimonial), 'Display order updated!');
}
