import EditProjectClient from './EditProjectClient';

export const dynamic = 'force-dynamic';

export default async function AdminEditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditProjectClient id={id} />;
}
