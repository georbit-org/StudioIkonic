import { clearAdminCookie } from '@/lib/server/auth';
import { jsonOk } from '@/lib/server/http';

export async function POST() {
  const res = jsonOk({ loggedOut: true }, 'Logged out successfully.');
  clearAdminCookie(res);
  return res;
}
