import EditTestimonialClient from './EditTestimonialClient';

export const dynamic = 'force-dynamic';

export default async function AdminEditTestimonialPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditTestimonialClient id={id} />;
}
