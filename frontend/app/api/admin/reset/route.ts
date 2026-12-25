import { isRequestAdminAuthorized } from '@/lib/server/session';
import { jsonFail } from '@/lib/server/http';

export async function POST() {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  return jsonFail(
    'Factory reset is disabled in production to protect live customer data.',
    403,
    'RESET_DISABLED'
  );
}
