import { NextRequest } from 'next/server';
import { getCurrentAdmin, hashPassword, verifyPassword } from '@/lib/server/auth';
import { prisma } from '@/lib/server/prisma';
import { jsonFail, jsonOk } from '@/lib/server/http';

export async function POST(req: NextRequest) {
  const session = await getCurrentAdmin();
  if (!session) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  try {
    const { currentPassword, newPassword, confirmPassword } = await req.json();

    if (!currentPassword || typeof currentPassword !== 'string') {
      return jsonFail('Current password is required.', 400, 'VALIDATION_ERROR');
    }

    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 8) {
      return jsonFail('New password must be at least 8 characters long.', 400, 'VALIDATION_ERROR');
    }

    if (newPassword !== confirmPassword) {
      return jsonFail('New password and confirmation do not match.', 400, 'VALIDATION_ERROR');
    }

    const admin = await prisma.adminUser.findUnique({ where: { id: session.userId } });
    if (!admin) {
      return jsonFail('Admin user not found.', 404, 'NOT_FOUND');
    }

    const matches = await verifyPassword(currentPassword, admin.passwordHash);
    if (!matches) {
      return jsonFail('Current password is incorrect.', 401, 'INVALID_CREDENTIALS');
    }

    const passwordHash = await hashPassword(newPassword);
    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { passwordHash },
    });

    return jsonOk({ updated: true }, 'Admin password updated successfully!');
  } catch (err) {
    console.error('Password update error:', err);
    return jsonFail('Failed to update password.', 500, 'SERVER_ERROR');
  }
}
