import { getAllProjects, getPublishedTestimonials, getSiteSettings } from '@/lib/server/data-service';
import { jsonOk } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [settings, projects, testimonials] = await Promise.all([
    getSiteSettings(),
    getAllProjects(),
    getPublishedTestimonials(),
  ]);

  return jsonOk({
    settings,
    projects,
    testimonials,
  });
}
