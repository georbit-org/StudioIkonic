import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { isRequestAdminAuthorized } from '@/lib/server/session';
import { mapDbTestimonial } from '@/lib/server/data-service';
import { jsonOk, jsonFail } from '@/lib/server/http';

export async function GET() {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const rows = await prisma.testimonial.findMany({
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  });
  return jsonOk(rows.map(mapDbTestimonial));
}

export async function POST(req: NextRequest) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  try {
    const body = await req.json();
    const name = body.name?.trim();
    const text = body.text?.trim();

    if (!name || !text) {
      return jsonFail('Client name and review text are required.', 400, 'VALIDATION_ERROR');
    }

    const initials =
      body.initials?.trim() ||
      name
        .split(' ')
        .map((n: string) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    const maxSort = await prisma.testimonial.aggregate({ _max: { sortOrder: true } });
    const created = await prisma.testimonial.create({
      data: {
        name,
        role: body.role?.trim() || 'Residential Client, Gurgaon',
        text,
        stars: Math.min(5, Math.max(1, Number(body.stars) || 5)),
        initials,
        avatarUrl: body.avatar_url?.trim() || null,
        published: body.published !== undefined ? Boolean(body.published) : true,
        sortOrder: (maxSort._max.sortOrder ?? -1) + 1,
      },
    });

    return jsonOk(mapDbTestimonial(created), 'Client testimonial added!', { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/testimonials error:', err);
    return jsonFail('Failed to create testimonial.', 500, 'SERVER_ERROR');
  }
}
