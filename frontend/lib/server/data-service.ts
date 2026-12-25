import { prisma } from './prisma';
import { PROJECTS, TESTIMONIALS, SITE, FOUNDER, SERVICES } from '@/lib/data';

export interface ServiceItem {
  icon: string;
  title: string;
  desc: string;
  color: string;
}

export interface PublicProject {
  id: number;
  title: string;
  location: string;
  date: string;
  category: string;
  status: string;
  budget: string;
  area: string;
  desc: string;
  cover_image: string;
  gallery: string[];
  images: { id: number; url: string; caption?: string | null }[];
  is_featured: boolean;
  highlights: string[];
}

export interface PublicTestimonial {
  id: number;
  stars: number;
  text: string;
  name: string;
  role: string;
  initials: string;
  avatar_url?: string | null;
  published: boolean;
  sort_order: number;
}

export interface PublicSiteSettings {
  name: string;
  tagline: string;
  phone: string;
  phoneClean: string;
  whatsapp: string;
  email: string;
  location: string;
  mapUrl: string;
  instagram: string;
  facebook: string;
  linkedin: string;
  stat1_value: string;
  stat1_label: string;
  stat2_value: string;
  stat2_label: string;
  stat3_value: string;
  stat3_label: string;
  stat4_value: string;
  stat4_label: string;
  founder_name: string;
  founder_title: string;
  founder_phone: string;
  founder_email: string;
  founder_location: string;
  founder_image: string;
  hero_badge: string;
  hero_title: string;
  hero_desc: string;
  about_subtitle: string;
  about_desc1: string;
  about_desc2: string;
  about_bullet1: string;
  about_bullet2: string;
  about_bullet3: string;
  services: ServiceItem[];
}

export function getDefaultSiteSettings(): PublicSiteSettings {
  return {
    name: SITE.name,
    tagline: SITE.tagline,
    phone: SITE.phone,
    phoneClean: SITE.phoneClean,
    whatsapp: SITE.whatsapp,
    email: SITE.email,
    location: SITE.location,
    mapUrl: SITE.mapUrl,
    instagram: SITE.instagram,
    facebook: SITE.facebook,
    linkedin: SITE.linkedin,
    stat1_value: '100+',
    stat1_label: 'Projects Delivered',
    stat2_value: '25',
    stat2_label: 'Years of Mastery',
    stat3_value: '50+',
    stat3_label: 'Expert Designers',
    stat4_value: '99%',
    stat4_label: 'Client Satisfaction',
    founder_name: FOUNDER.name,
    founder_title: FOUNDER.title,
    founder_phone: SITE.phone,
    founder_email: SITE.email,
    founder_location: SITE.location,
    founder_image: FOUNDER.image,
    hero_badge: "India's Premier Interior Designers",
    hero_title: 'Crafting Iconic Interiors',
    hero_desc:
      'With over 25 years of experience, Iconic Design delivers premium interior design, luxury decoration, and bespoke residential environments tailored to your lifestyle.',
    about_subtitle: 'Your Trusted Design Partner',
    about_desc1: FOUNDER.bio1,
    about_desc2: FOUNDER.bio2,
    about_bullet1: 'Bespoke Furniture & Curated Materials',
    about_bullet2: 'End-to-End Space Planning & Execution',
    about_bullet3: 'Master Craftsmanship with Guaranteed Timelines',
    services: SERVICES,
  };
}

export function mapDbSettings(row: any): PublicSiteSettings {
  const defaults = getDefaultSiteSettings();
  if (!row) return defaults;

  return {
    name: row.name ?? defaults.name,
    tagline: row.tagline ?? defaults.tagline,
    phone: row.phone ?? defaults.phone,
    phoneClean: row.phoneClean ?? defaults.phoneClean,
    whatsapp: row.whatsapp ?? defaults.whatsapp,
    email: row.email ?? defaults.email,
    location: row.location ?? defaults.location,
    mapUrl: row.mapUrl ?? defaults.mapUrl,
    instagram: row.instagram ?? defaults.instagram,
    facebook: row.facebook ?? defaults.facebook,
    linkedin: row.linkedin ?? defaults.linkedin,
    stat1_value: row.stat1Value ?? defaults.stat1_value,
    stat1_label: row.stat1Label ?? defaults.stat1_label,
    stat2_value: row.stat2Value ?? defaults.stat2_value,
    stat2_label: row.stat2Label ?? defaults.stat2_label,
    stat3_value: row.stat3Value ?? defaults.stat3_value,
    stat3_label: row.stat3Label ?? defaults.stat3_label,
    stat4_value: row.stat4Value ?? defaults.stat4_value,
    stat4_label: row.stat4Label ?? defaults.stat4_label,
    founder_name: row.founderName ?? defaults.founder_name,
    founder_title: row.founderTitle ?? defaults.founder_title,
    founder_phone: row.founderPhone ?? defaults.founder_phone,
    founder_email: row.founderEmail ?? defaults.founder_email,
    founder_location: row.founderLocation ?? defaults.founder_location,
    founder_image: row.founderImage ?? defaults.founder_image,
    hero_badge: row.heroBadge ?? defaults.hero_badge,
    hero_title: row.heroTitle ?? defaults.hero_title,
    hero_desc: row.heroDesc ?? defaults.hero_desc,
    about_subtitle: row.aboutSubtitle ?? defaults.about_subtitle,
    about_desc1: row.aboutDesc1 || defaults.about_desc1,
    about_desc2: row.aboutDesc2 || defaults.about_desc2,
    about_bullet1: row.aboutBullet1 ?? defaults.about_bullet1,
    about_bullet2: row.aboutBullet2 ?? defaults.about_bullet2,
    about_bullet3: row.aboutBullet3 ?? defaults.about_bullet3,
    services: Array.isArray(row.servicesJson) && row.servicesJson.length > 0
      ? (row.servicesJson as ServiceItem[])
      : defaults.services,
  };
}

export function mapDbProject(p: any): PublicProject {
  const images = Array.isArray(p.images)
    ? p.images.map((img: any) => ({
        id: img.id,
        url: img.url,
        caption: img.caption ?? null,
      }))
    : [];

  return {
    id: p.id,
    title: p.title,
    location: p.location,
    date: p.date,
    category: p.category,
    status: p.status,
    budget: p.budget,
    area: p.area,
    desc: p.desc,
    cover_image: p.coverImage,
    gallery: images.map((i: any) => i.url),
    images,
    is_featured: Boolean(p.isFeatured),
    highlights: Array.isArray(p.highlights) ? p.highlights : [],
  };
}

export function mapDbTestimonial(t: any): PublicTestimonial {
  return {
    id: t.id,
    stars: t.stars,
    text: t.text,
    name: t.name,
    role: t.role,
    initials: t.initials,
    avatar_url: t.avatarUrl ?? null,
    published: Boolean(t.published),
    sort_order: t.sortOrder ?? 0,
  };
}

export async function getSiteSettings(): Promise<PublicSiteSettings> {
  try {
    const row = await prisma.siteSettings.findUnique({ where: { id: 1 } });
    return mapDbSettings(row);
  } catch {
    return getDefaultSiteSettings();
  }
}

export async function getAllProjects(): Promise<PublicProject[]> {
  try {
    const rows = await prisma.project.findMany({
      include: { images: { orderBy: { sortOrder: 'asc' } } },
      orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    });
    if (rows.length === 0) {
      return PROJECTS.map((p) => ({
        ...p,
        images: (p.gallery || []).map((url, idx) => ({ id: idx + 1, url, caption: null })),
      }));
    }
    return rows.map(mapDbProject);
  } catch {
    return PROJECTS.map((p) => ({
      ...p,
      images: (p.gallery || []).map((url, idx) => ({ id: idx + 1, url, caption: null })),
    }));
  }
}

export async function getProjectById(id: number): Promise<PublicProject | null> {
  try {
    const row = await prisma.project.findUnique({
      where: { id },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
    });
    if (row) return mapDbProject(row);
    const fallback = PROJECTS.find((p) => p.id === id);
    if (!fallback) return null;
    return {
      ...fallback,
      images: (fallback.gallery || []).map((url, idx) => ({ id: idx + 1, url, caption: null })),
    };
  } catch {
    const fallback = PROJECTS.find((p) => p.id === id);
    if (!fallback) return null;
    return {
      ...fallback,
      images: (fallback.gallery || []).map((url, idx) => ({ id: idx + 1, url, caption: null })),
    };
  }
}

export async function getPublishedTestimonials(): Promise<PublicTestimonial[]> {
  try {
    const rows = await prisma.testimonial.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
    if (rows.length === 0) {
      return TESTIMONIALS.map((t, idx) => ({ ...t, published: true, sort_order: idx }));
    }
    return rows.map(mapDbTestimonial);
  } catch {
    return TESTIMONIALS.map((t, idx) => ({ ...t, published: true, sort_order: idx }));
  }
}
