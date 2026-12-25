import { getCurrentAdmin } from './auth';

export async function isRequestAdminAuthorized(): Promise<boolean> {
  const admin = await getCurrentAdmin();
  return admin !== null;
}
