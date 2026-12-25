import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { sendLeadNotificationEmail } from '@/lib/server/email';
import { jsonFail, jsonOk } from '@/lib/server/http';

export async function POST(req: NextRequest) {
  try {
    let name = '';
    let phone = '';
    let email = '';
    let service = 'Residential';
    let budget = 'Flexible';
    let message = '';

    const contentType = req.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const body = await req.json();
      name = body.name?.trim() || '';
      phone = body.phone?.trim() || '';
      email = body.email?.trim() || '';
      service = body.service?.trim() || 'Residential';
      budget = body.budget?.trim() || 'Flexible';
      message = body.message?.trim() || '';
    } else {
      const formData = await req.formData();
      name = (formData.get('name') as string)?.trim() || '';
      phone = (formData.get('phone') as string)?.trim() || '';
      email = (formData.get('email') as string)?.trim() || '';
      service = (formData.get('service') as string)?.trim() || 'Residential';
      budget = (formData.get('budget') as string)?.trim() || 'Flexible';
      message = (formData.get('message') as string)?.trim() || '';
    }

    if (!name) {
      return jsonFail('Your name is required.', 400, 'VALIDATION_ERROR');
    }
    if (!phone) {
      return jsonFail('Your phone number is required.', 400, 'VALIDATION_ERROR');
    }

    const createdLead = await prisma.lead.create({
      data: {
        name,
        phone,
        email,
        service,
        budget,
        message,
        status: 'new',
      },
    });

    const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
    const emailNotified = await sendLeadNotificationEmail(
      { name, phone, email, service, budget, message },
      settings?.email
    );

    return jsonOk(
      {
        lead: {
          id: createdLead.id,
          name: createdLead.name,
          phone: createdLead.phone,
          email: createdLead.email,
          service: createdLead.service,
          budget: createdLead.budget,
          message: createdLead.message,
          status: createdLead.status,
          created_at: createdLead.createdAt.toISOString().replace('T', ' ').substring(0, 16),
        },
        emailNotified,
      },
      'Thank you! Your enquiry has been received. Our team will contact you shortly.'
    );
  } catch (error) {
    console.error('Contact form error:', error);
    return jsonFail('Failed to process enquiry. Please try again.', 500, 'SERVER_ERROR');
  }
}
