import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { isRequestAdminAuthorized } from '@/lib/server/session';
import { jsonOk, jsonFail } from '@/lib/server/http';

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string; imageId: string }> }
) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { id, imageId } = await context.params;
  const projectId = Number(id);
  const imgId = Number(imageId);

  if (Number.isNaN(projectId) || Number.isNaN(imgId)) {
    return jsonFail('Invalid ID', 400);
  }

  try {
    await prisma.projectImage.deleteMany({
      where: { id: imgId, projectId },
    });
    return jsonOk({ deletedImageId: imgId }, 'Gallery image removed.');
  } catch {
    return jsonFail('Gallery image not found', 404, 'NOT_FOUND');
  }
}
