import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { isRequestAdminAuthorized } from '@/lib/server/session';
import { jsonOk, jsonFail } from '@/lib/server/http';

export async function POST(
  req: NextRequest,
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

  const body = await req.json();
  const url = body.url?.trim();
  if (!url) return jsonFail('Image URL is required.', 400, 'VALIDATION_ERROR');

  const count = await prisma.projectImage.count({ where: { projectId } });
  const created = await prisma.projectImage.create({
    data: {
      projectId,
      url,
      caption: body.caption?.trim() || `${project.title} gallery view`,
      sortOrder: count,
    },
  });

  return jsonOk(created, 'Gallery image added!', { status: 201 });
}
