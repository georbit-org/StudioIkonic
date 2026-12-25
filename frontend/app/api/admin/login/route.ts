import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { createSessionToken, setAdminCookie, verifyPassword } from '@/lib/server/auth';
import { jsonFail, jsonOk } from '@/lib/server/http';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const emailInput = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!password) {
      return jsonFail('Password is required.', 400, 'VALIDATION_ERROR');
    }

    const admin = emailInput
      ? await prisma.adminUser.findUnique({ where: { email: emailInput } })
      : await prisma.adminUser.findFirst({ orderBy: { id: 'asc' } });

    if (!admin) {
      return jsonFail('Invalid credentials.', 401, 'INVALID_CREDENTIALS');
    }

    const isValid = await verifyPassword(password, admin.passwordHash);
    if (!isValid) {
      return jsonFail('Invalid credentials.', 401, 'INVALID_CREDENTIALS');
    }

    const token = createSessionToken({
      id: admin.id,
      email: admin.email,
      name: admin.name,
    });

    const res = jsonOk(
      {
        user: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
        },
      },
      'Logged in successfully.'
    );
    setAdminCookie(res, token);
    return res;
  } catch (err) {
    console.error('Admin login error:', err);
    return jsonFail('Authentication service unavailable. Check database connection.', 500, 'SERVER_ERROR');
  }
}
