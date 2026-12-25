import { getCurrentAdmin } from '@/lib/server/auth';
import { jsonFail, jsonOk } from '@/lib/server/http';

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }
  return jsonOk({
    authenticated: true,
    user: {
      id: admin.userId,
      email: admin.email,
      name: admin.name,
    },
  });
}
