import fs from 'node:fs';
import path from 'node:path';

const base = process.env.TEST_BASE_URL || 'http://localhost:3005';
const adminEmail = process.env.ADMIN_EMAIL || 'admin@iconicdesign.in';
const adminPassword = process.env.ADMIN_INITIAL_PASSWORD || 'ChangeMe123!';

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function main() {
  // 1. Health & public pages
  const h = await fetch(`${base}/api/health`).then((r) => r.json());
  assert(h.success && h.data.database === 'connected', `DB not connected: ${JSON.stringify(h)}`);

  for (const route of ['/', '/projects', '/projects/1', '/admin/login']) {
    const res = await fetch(`${base}${route}`);
    assert(res.status === 200, `Expected 200 for ${route}, got ${res.status}`);
  }
  console.log('1. Health & public pages verified (200 + DB connected)');

  // 2. Unauthenticated guards & disabled demo bypass
  for (const route of [
    '/api/admin/me',
    '/api/admin/projects',
    '/api/admin/testimonials',
    '/api/admin/leads',
    '/api/admin/settings',
  ]) {
    const res = await fetch(`${base}${route}`);
    assert(res.status === 401, `Expected 401 for unauthenticated ${route}, got ${res.status}`);
  }
  const previewRes = await fetch(`${base}/api/admin/preview`, { method: 'POST' });
  assert(previewRes.status === 403, `Expected 403 for /api/admin/preview, got ${previewRes.status}`);
  console.log('2. Auth guards (401) & disabled preview bypass (403) verified');

  // 3. Invalid & valid login
  const badLogin = await fetch(`${base}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: adminEmail, password: 'WrongPassword!' }),
  });
  assert(badLogin.status === 401, `Expected 401 for wrong password, got ${badLogin.status}`);

  const loginRes = await fetch(`${base}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: adminEmail, password: adminPassword }),
  });
  assert(loginRes.status === 200, `Expected 200 for valid login, got ${loginRes.status}`);
  const rawCookie = loginRes.headers.get('set-cookie');
  assert(rawCookie && rawCookie.includes('ikonic_admin_session='), 'Missing session cookie');
  const cookie = rawCookie.split(';')[0];
  const authHeaders = { 'Content-Type': 'application/json', Cookie: cookie };
  console.log('3. Login validation & session cookie verified');

  // 4. Projects CRUD + public SSR reflection
  const createdProj = await fetch(`${base}/api/admin/projects`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      title: 'CI Test Penthouse',
      location: 'DLF Camellias',
      budget: '₹3Cr',
      category: 'Residential',
    }),
  }).then((r) => r.json());
  assert(createdProj.success && createdProj.data.id, 'Create project failed');
  const pid = createdProj.data.id;

  const updatedProj = await fetch(`${base}/api/admin/projects/${pid}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ title: 'CI Edited Penthouse', budget: '₹3.5Cr' }),
  }).then((r) => r.json());
  assert(updatedProj.success && updatedProj.data.title === 'CI Edited Penthouse', 'Update project failed');

  const publicProjHtml = await fetch(`${base}/projects/${pid}`).then((r) => r.text());
  assert(publicProjHtml.includes('CI Edited Penthouse'), 'Public SSR page missing edited project');

  const delProj = await fetch(`${base}/api/admin/projects/${pid}`, {
    method: 'DELETE',
    headers: { Cookie: cookie },
  }).then((r) => r.json());
  assert(delProj.success, 'Delete project failed');
  console.log('4. Projects CRUD + public SSR verified');

  // 5. Testimonials CRUD + visibility toggle
  const createdTest = await fetch(`${base}/api/admin/testimonials`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ name: 'CI Client', role: 'Villa Owner', stars: 5, text: 'Great work!' }),
  }).then((r) => r.json());
  assert(createdTest.success, 'Create testimonial failed');
  const tid = createdTest.data.id;

  const toggled = await fetch(`${base}/api/admin/testimonials/${tid}/toggle`, {
    method: 'POST',
    headers: { Cookie: cookie },
  }).then((r) => r.json());
  assert(toggled.success && toggled.data.published === false, 'Toggle testimonial failed');

  const delTest = await fetch(`${base}/api/admin/testimonials/${tid}`, {
    method: 'DELETE',
    headers: { Cookie: cookie },
  }).then((r) => r.json());
  assert(delTest.success, 'Delete testimonial failed');
  console.log('5. Testimonials CRUD + visibility toggle verified');

  // 6. Contact lead submission, status update, CSV export, cleanup
  const contactRes = await fetch(`${base}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'CI Lead',
      phone: '+91 99999 00000',
      email: 'ci@test.com',
      service: 'Residential',
      message: 'CI test inquiry',
    }),
  }).then((r) => r.json());
  assert(contactRes.success && contactRes.data.lead.id, 'Contact lead creation failed');
  const lid = contactRes.data.lead.id;

  const updatedLead = await fetch(`${base}/api/admin/leads/${lid}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ status: 'scheduled' }),
  }).then((r) => r.json());
  assert(updatedLead.success && updatedLead.data.status === 'scheduled', 'Lead status update failed');

  const csvRes = await fetch(`${base}/api/admin/leads/export`, { headers: { Cookie: cookie } });
  const csvText = await csvRes.text();
  assert(csvRes.status === 200 && csvText.includes('CI Lead'), 'Lead CSV export failed');

  const delLead = await fetch(`${base}/api/admin/leads/${lid}`, {
    method: 'DELETE',
    headers: { Cookie: cookie },
  }).then((r) => r.json());
  assert(delLead.success, 'Delete lead failed');
  console.log('6. Leads CRUD + CSV export verified');

  // 7. Settings edit + restore
  const origSettings = (await fetch(`${base}/api/admin/settings`, { headers: { Cookie: cookie } }).then((r) => r.json())).data;
  const editSettings = await fetch(`${base}/api/admin/settings`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ hero_title: 'CI Custom Headline' }),
  }).then((r) => r.json());
  assert(editSettings.success && editSettings.data.hero_title === 'CI Custom Headline', 'Settings edit failed');

  const restoreSettings = await fetch(`${base}/api/admin/settings`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ hero_title: origSettings.hero_title }),
  }).then((r) => r.json());
  assert(restoreSettings.success, 'Settings restore failed');
  console.log('7. Settings edit & restore verified');

  // 8. Image upload + cleanup
  const pngBytes = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64'
  );
  const fd = new FormData();
  fd.append('file', new Blob([pngBytes], { type: 'image/png' }), 'ci-test.png');
  const uploadRes = await fetch(`${base}/api/admin/upload`, {
    method: 'POST',
    headers: { Cookie: cookie },
    body: fd,
  }).then((r) => r.json());
  assert(uploadRes.success && uploadRes.data.url.startsWith('/uploads/'), 'Image upload failed');
  const uploadedFile = path.join(process.cwd(), 'public', uploadRes.data.url);
  if (fs.existsSync(uploadedFile)) fs.unlinkSync(uploadedFile);
  console.log('8. Image upload verified & cleaned up');

  console.log('ALL CI E2E TESTS PASSED!');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
