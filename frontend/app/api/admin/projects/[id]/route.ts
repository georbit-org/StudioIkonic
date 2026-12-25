import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { isRequestAdminAuthorized } from '@/lib/server/session';
import { mapDbProject } from '@/lib/server/data-service';
import { jsonOk, jsonFail } from '@/lib/server/http';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { id } = await context.params;
  const projectId = Number(id);
  if (Number.isNaN(projectId)) return jsonFail('Invalid project ID', 400);

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { images: { orderBy: { sortOrder: 'asc' } } },
  });

  if (!project) return jsonFail('Project not found', 404, 'NOT_FOUND');
  return jsonOk(mapDbProject(project));
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { id } = await context.params;
  const projectId = Number(id);
  if (Number.isNaN(projectId)) return jsonFail('Invalid project ID', 400);

  try {
    const body = await req.json();

    const existing = await prisma.project.findUnique({ where: { id: projectId } });
    if (!existing) return jsonFail('Project not found', 404, 'NOT_FOUND');

    if (body.is_featured === true && !existing.isFeatured) {
      const currentFeatured = await prisma.project.count({ where: { isFeatured: true } });
      if (currentFeatured >= 6) {
        return jsonFail('Cannot feature more than 6 projects on homepage.', 400, 'MAX_FEATURED_REACHED');
      }
    }

    const galleryInput: string[] | null = Array.isArray(body.gallery)
      ? body.gallery.map((g: any) => (typeof g === 'string' ? g : g.url)).filter(Boolean)
      : null;

    const updated = await prisma.$transaction(async (tx) => {
      if (galleryInput !== null) {
        await tx.projectImage.deleteMany({ where: { projectId } });
        if (galleryInput.length > 0) {
          await tx.projectImage.createMany({
            data: galleryInput.map((url, idx) => ({
              projectId,
              url,
              caption: `${body.title || existing.title} view ${idx + 1}`,
              sortOrder: idx,
            })),
          });
        }
      }

      return tx.project.update({
        where: { id: projectId },
        data: {
          title: body.title !== undefined ? String(body.title).trim() : existing.title,
          location: body.location !== undefined ? String(body.location).trim() : existing.location,
          date: body.date !== undefined ? String(body.date).trim() : existing.date,
          category: body.category !== undefined ? String(body.category).trim() : existing.category,
          status: body.status !== undefined ? String(body.status).trim() : existing.status,
          budget: body.budget !== undefined ? String(body.budget).trim() : existing.budget,
          area: body.area !== undefined ? String(body.area).trim() : existing.area,
          desc: body.desc !== undefined ? String(body.desc).trim() : existing.desc,
          coverImage: body.cover_image !== undefined ? String(body.cover_image).trim() : existing.coverImage,
          isFeatured: body.is_featured !== undefined ? Boolean(body.is_featured) : existing.isFeatured,
          highlights: Array.isArray(body.highlights) ? body.highlights : existing.highlights,
        },
        include: { images: { orderBy: { sortOrder: 'asc' } } },
      });
    });

    return jsonOk(mapDbProject(updated), 'Project updated successfully!');
  } catch (err) {
    console.error('PUT /api/admin/projects/[id] error:', err);
    return jsonFail('Failed to update project.', 500, 'SERVER_ERROR');
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { id } = await context.params;
  const projectId = Number(id);
  if (Number.isNaN(projectId)) return jsonFail('Invalid project ID', 400);

  try {
    await prisma.project.delete({ where: { id: projectId } });
    return jsonOk({ deletedId: projectId }, 'Project deleted successfully.');
  } catch {
    return jsonFail('Project not found', 404, 'NOT_FOUND');
  }
}
