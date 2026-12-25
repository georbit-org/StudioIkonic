import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { isRequestAdminAuthorized } from '@/lib/server/session';
import { mapDbProject } from '@/lib/server/data-service';
import { jsonOk, jsonFail } from '@/lib/server/http';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { id } = await context.params;
  const projectId = Number(id);
  if (Number.isNaN(projectId)) return jsonFail('Invalid project ID', 400);

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) return jsonFail('Project not found', 404, 'NOT_FOUND');

  if (!project.isFeatured) {
    const featuredCount = await prisma.project.count({ where: { isFeatured: true } });
    if (featuredCount >= 6) {
      return jsonFail(
        'Cannot feature more than 6 projects on homepage. Please unfeature another project first.',
        400,
        'MAX_FEATURED_REACHED'
      );
    }
  }

  const updated = await prisma.project.update({
    where: { id: projectId },
    data: { isFeatured: !project.isFeatured },
    include: { images: { orderBy: { sortOrder: 'asc' } } },
  });

  const msg = updated.isFeatured
    ? `"${updated.title}" is now featured on homepage.`
    : `"${updated.title}" unfeatured.`;

  return jsonOk(mapDbProject(updated), msg);
}
