import { jsonFail } from '@/lib/server/http';

export async function POST() {
  return jsonFail(
    'Demo preview bypass is disabled in production. Please sign in with your admin credentials.',
    403,
    'PREVIEW_DISABLED'
  );
}
