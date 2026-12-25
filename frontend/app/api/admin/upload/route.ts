import { NextRequest } from 'next/server';
import path from 'node:path';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import { isRequestAdminAuthorized } from '@/lib/server/session';
import { jsonFail, jsonOk } from '@/lib/server/http';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/svg+xml': '.svg',
};

export async function POST(req: NextRequest) {
  if (!(await isRequestAdminAuthorized())) {
    return jsonFail('Unauthorized. Please log in as administrator.', 401, 'UNAUTHORIZED');
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return jsonFail('No file provided.', 400, 'VALIDATION_ERROR');
    }

    if (file.size > MAX_FILE_SIZE) {
      return jsonFail('File size exceeds 10 MB limit.', 400, 'FILE_TOO_LARGE');
    }

    const extFromMime = ALLOWED_TYPES[file.type];
    const extFromName = path.extname(file.name).toLowerCase();
    const safeExt = extFromMime || (['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'].includes(extFromName) ? extFromName : '');

    if (!safeExt) {
      return jsonFail('Unsupported image format. Allowed: JPG, PNG, WebP, GIF, SVG.', 400, 'INVALID_FILE_TYPE');
    }

    const uploadDir = process.env.UPLOAD_DIR
      ? path.resolve(process.env.UPLOAD_DIR)
      : path.join(process.cwd(), 'public', 'uploads');

    await fs.mkdir(uploadDir, { recursive: true });

    const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
    const targetPath = path.join(uploadDir, uniqueName);
    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(targetPath, Buffer.from(arrayBuffer));

    const url = process.env.UPLOAD_DIR
      ? `/api/uploads/${uniqueName}`
      : `/uploads/${uniqueName}`;

    return jsonOk({ url, filename: uniqueName }, 'Image uploaded successfully.', { status: 201 });
  } catch (err) {
    console.error('Upload error:', err);
    return jsonFail('Failed to upload image.', 500, 'SERVER_ERROR');
  }
}
