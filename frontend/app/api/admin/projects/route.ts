import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { isRequestAdminAuthorized } from '@/lib/server/session';
import { mapDbProject } from '@/lib/server/data-service';
import { jsonOk, jsonFail } from '@/lib/server/http';

export async function GET(req: NextRequest) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized. Please log in as administrator.', 401, 'UNAUTHORIZED');
  }

  try {
    const searchParams = req.nextUrl.searchParams;
    const category = searchParams.get('category') || 'All';
    const query = searchParams.get('q')?.trim() || '';

    const where: any = {};
    if (category !== 'All') {
      where.category = { equals: category, mode: 'insensitive' };
    }
    if (query) {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { location: { contains: query, mode: 'insensitive' } },
        { desc: { contains: query, mode: 'insensitive' } },
      ];
    }

    const rows = await prisma.project.findMany({
      where,
      include: { images: { orderBy: { sortOrder: 'asc' } } },
      orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    });

    const projects = rows.map(mapDbProject);
    const featuredCount = projects.filter((p) => p.is_featured).length;

    return jsonOk({
      projects,
      featuredCount,
    });
  } catch (err) {
    console.error('GET /api/admin/projects error:', err);
    return jsonFail('Failed to load projects.', 500, 'SERVER_ERROR');
  }
}

export async function POST(req: NextRequest) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized. Please log in as administrator.', 401, 'UNAUTHORIZED');
  }

  try {
    const body = await req.json();
    const title = body.title?.trim();
    if (!title) {
      return jsonFail('Project title is required.', 400, 'VALIDATION_ERROR');
    }

    const isFeatured = Boolean(body.is_featured);
    if (isFeatured) {
      const currentFeatured = await prisma.project.count({ where: { isFeatured: true } });
      if (currentFeatured >= 6) {
        return jsonFail('Cannot feature more than 6 projects on homepage.', 400, 'MAX_FEATURED_REACHED');
      }
    }

    const galleryInput: string[] = Array.isArray(body.gallery)
      ? body.gallery.map((g: any) => (typeof g === 'string' ? g : g.url)).filter(Boolean)
      : [];

    const created = await prisma.project.create({
      data: {
        title,
        location: body.location?.trim() || 'Sector 56, Gurgaon',
        date: body.date?.trim() || String(new Date().getFullYear()),
        category: body.category?.trim() || 'Residential',
        status: body.status?.trim() || 'Completed',
        budget: body.budget?.trim() || '₹75L',
        area: body.area?.trim() || '3,500 sq ft',
        desc: body.desc?.trim() || 'Custom luxury interior transformation crafted by Iconic Design.',
        coverImage: body.cover_image?.trim() || '/uploads/interior3.jpg',
        isFeatured,
        highlights: Array.isArray(body.highlights) ? body.highlights : ['Bespoke Finishes', 'Custom Millwork'],
        images: {
          create: galleryInput.map((url, idx) => ({
            url,
            caption: `${title} view ${idx + 1}`,
            sortOrder: idx,
          })),
        },
      },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
    });

    return jsonOk(mapDbProject(created), 'Project successfully added!', { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/projects error:', err);
    return jsonFail('Failed to create project.', 500, 'SERVER_ERROR');
  }
}
