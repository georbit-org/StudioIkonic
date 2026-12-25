import { NextResponse } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { isRequestAdminAuthorized } from '@/lib/server/session';
import { jsonFail } from '@/lib/server/http';

export async function GET() {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const leads = await prisma.lead.findMany({ orderBy: { createdAt: 'desc' } });

  const headers = ['ID', 'Date', 'Client Name', 'Phone', 'Email', 'Service', 'Budget', 'Status', 'Message'];
  const rows = leads.map((l) => [
    String(l.id),
    `"${l.createdAt.toISOString().replace('T', ' ').substring(0, 16)}"`,
    `"${l.name.replace(/"/g, '""')}"`,
    `"${l.phone}"`,
    `"${(l.email || '').replace(/"/g, '""')}"`,
    `"${(l.service || '').replace(/"/g, '""')}"`,
    `"${(l.budget || '').replace(/"/g, '""')}"`,
    `"${l.status}"`,
    `"${(l.message || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const filename = `iconic_design_leads_${new Date().toISOString().split('T')[0]}.csv`;

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}
