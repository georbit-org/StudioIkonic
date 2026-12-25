import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { isRequestAdminAuthorized } from '@/lib/server/session';
import { getSiteSettings, mapDbSettings } from '@/lib/server/data-service';
import { jsonOk, jsonFail } from '@/lib/server/http';

export async function GET() {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const settings = await getSiteSettings();
  return jsonOk(settings);
}

export async function PUT(req: NextRequest) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  try {
    const u = await req.json();
    const current = await getSiteSettings();

    const data = {
      name: u.name ?? current.name,
      tagline: u.tagline ?? current.tagline,
      phone: u.phone ?? current.phone,
      phoneClean: u.phoneClean ?? current.phoneClean,
      whatsapp: u.whatsapp ?? current.whatsapp,
      email: u.email ?? current.email,
      location: u.location ?? current.location,
      mapUrl: u.mapUrl ?? current.mapUrl,
      instagram: u.instagram ?? current.instagram,
      facebook: u.facebook ?? current.facebook,
      linkedin: u.linkedin ?? current.linkedin,
      stat1Value: u.stat1_value ?? current.stat1_value,
      stat1Label: u.stat1_label ?? current.stat1_label,
      stat2Value: u.stat2_value ?? current.stat2_value,
      stat2Label: u.stat2_label ?? current.stat2_label,
      stat3Value: u.stat3_value ?? current.stat3_value,
      stat3Label: u.stat3_label ?? current.stat3_label,
      stat4Value: u.stat4_value ?? current.stat4_value,
      stat4Label: u.stat4_label ?? current.stat4_label,
      founderName: u.founder_name ?? current.founder_name,
      founderTitle: u.founder_title ?? current.founder_title,
      founderPhone: u.founder_phone ?? current.founder_phone,
      founderEmail: u.founder_email ?? current.founder_email,
      founderLocation: u.founder_location ?? current.founder_location,
      founderImage: u.founder_image ?? current.founder_image,
      heroBadge: u.hero_badge ?? current.hero_badge,
      heroTitle: u.hero_title ?? current.hero_title,
      heroDesc: u.hero_desc ?? current.hero_desc,
      aboutSubtitle: u.about_subtitle ?? current.about_subtitle,
      aboutDesc1: u.about_desc1 ?? current.about_desc1,
      aboutDesc2: u.about_desc2 ?? current.about_desc2,
      aboutBullet1: u.about_bullet1 ?? current.about_bullet1,
      aboutBullet2: u.about_bullet2 ?? current.about_bullet2,
      aboutBullet3: u.about_bullet3 ?? current.about_bullet3,
      servicesJson: Array.isArray(u.services) ? u.services : current.services,
    };

    const saved = await prisma.siteSettings.upsert({
      where: { id: 1 },
      update: data,
      create: { id: 1, ...data },
    });

    return jsonOk(mapDbSettings(saved), 'Studio settings updated successfully!');
  } catch (err) {
    console.error('PUT /api/admin/settings error:', err);
    return jsonFail('Failed to update settings.', 500, 'SERVER_ERROR');
  }
}
