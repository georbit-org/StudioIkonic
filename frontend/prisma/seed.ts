import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { PROJECTS, TESTIMONIALS, SITE, FOUNDER, INITIAL_LEADS, SERVICES } from '../lib/data';

const prisma = new PrismaClient();

export async function seedDatabase() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@iconicdesign.in').trim().toLowerCase();
  const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || 'ChangeMe123!';

  const existingAdmin = await prisma.adminUser.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(initialPassword, 12);
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        name: 'Shakir Ali (Admin)',
        passwordHash,
      },
    });
    console.log(`Created admin user: ${adminEmail}`);
  }

  const existingSettings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  if (!existingSettings) {
    await prisma.siteSettings.create({
      data: {
        id: 1,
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
        stat1Value: '100+',
        stat1Label: 'Projects Delivered',
        stat2Value: '25',
        stat2Label: 'Years of Mastery',
        stat3Value: '50+',
        stat3Label: 'Expert Designers',
        stat4Value: '99%',
        stat4Label: 'Client Satisfaction',
        founderName: FOUNDER.name,
        founderTitle: FOUNDER.title,
        founderPhone: SITE.phone,
        founderEmail: SITE.email,
        founderLocation: SITE.location,
        founderImage: FOUNDER.image,
        heroBadge: "India's Premier Interior Designers",
        heroTitle: 'Crafting Iconic Interiors',
        heroDesc:
          'With over 25 years of experience, Iconic Design delivers premium interior design, luxury decoration, and bespoke residential environments tailored to your lifestyle.',
        aboutSubtitle: 'Your Trusted Design Partner',
        aboutDesc1: FOUNDER.bio1,
        aboutDesc2: FOUNDER.bio2,
        aboutBullet1: 'Bespoke Furniture & Curated Materials',
        aboutBullet2: 'End-to-End Space Planning & Execution',
        aboutBullet3: 'Master Craftsmanship with Guaranteed Timelines',
        servicesJson: SERVICES,
      },
    });
    console.log('Seeded site settings.');
  }

  const projectCount = await prisma.project.count();
  if (projectCount === 0) {
    for (let idx = 0; idx < PROJECTS.length; idx++) {
      const p = PROJECTS[idx];
      await prisma.project.create({
        data: {
          title: p.title,
          location: p.location,
          date: p.date,
          category: p.category,
          status: p.status,
          budget: p.budget,
          area: p.area,
          desc: p.desc,
          coverImage: p.cover_image,
          isFeatured: Boolean(p.is_featured),
          highlights: p.highlights || [],
          sortOrder: idx,
          images: {
            create: (p.gallery || []).map((url, imgIdx) => ({
              url,
              caption: `${p.title} view ${imgIdx + 1}`,
              sortOrder: imgIdx,
            })),
          },
        },
      });
    }
    console.log(`Seeded ${PROJECTS.length} projects.`);
  }

  const testimonialCount = await prisma.testimonial.count();
  if (testimonialCount === 0) {
    for (let idx = 0; idx < TESTIMONIALS.length; idx++) {
      const t = TESTIMONIALS[idx];
      await prisma.testimonial.create({
        data: {
          stars: t.stars,
          text: t.text,
          name: t.name,
          role: t.role,
          initials: t.initials,
          published: true,
          sortOrder: idx,
        },
      });
    }
    console.log(`Seeded ${TESTIMONIALS.length} testimonials.`);
  }

  const leadCount = await prisma.lead.count();
  if (leadCount === 0) {
    for (const l of INITIAL_LEADS) {
      await prisma.lead.create({
        data: {
          name: l.name,
          phone: l.phone,
          email: l.email || '',
          service: l.service || 'Residential',
          budget: l.budget || 'Flexible',
          message: l.message || '',
          status: l.status || 'new',
        },
      });
    }
    console.log(`Seeded ${INITIAL_LEADS.length} initial leads.`);
  }
}

if (require.main === module) {
  seedDatabase()
    .then(async () => {
      await prisma.$disconnect();
      console.log('Database seed complete.');
    })
    .catch(async (err) => {
      console.error('Database seed failed:', err);
      await prisma.$disconnect();
      process.exit(1);
    });
}
