import nodemailer from 'nodemailer';

export interface LeadNotificationPayload {
  name: string;
  phone: string;
  email: string;
  service: string;
  budget: string;
  message: string;
}

export async function sendLeadNotificationEmail(
  lead: LeadNotificationPayload,
  fallbackRecipient?: string
): Promise<boolean> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT || '587');
  const to = process.env.LEAD_NOTIFY_EMAIL || fallbackRecipient;

  if (!host || !user || !pass || !to) {
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM || user,
      to,
      subject: `New Consultation Inquiry from ${lead.name} — Iconic Design`,
      text: [
        `New consultation inquiry received:`,
        ``,
        `Name: ${lead.name}`,
        `Phone: ${lead.phone}`,
        `Email: ${lead.email || 'Not provided'}`,
        `Service: ${lead.service}`,
        `Budget: ${lead.budget}`,
        `Message:`,
        `${lead.message || 'No message provided.'}`,
      ].join('\n'),
    });

    return true;
  } catch (err) {
    console.error('Failed to send lead notification email:', err);
    return false;
  }
}
