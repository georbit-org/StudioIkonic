# Studio Ikonic — Full-Stack Luxury Interior Design Platform

A full-stack Next.js (Node.js) web application and Admin Portal for **Iconic Design**, a premier luxury interior design studio based in Gurgaon.

---

## Architecture

- **Frontend & Backend:** Next.js 16 App Router (Node.js API Routes under `frontend/app/api/*`)
- **Database:** PostgreSQL with Prisma ORM (`frontend/prisma/schema.prisma`)
- **Authentication:** `bcryptjs` password hashing + HMAC-SHA256 signed `HttpOnly` session cookies (`ikonic_admin_session`)
- **Media Uploads:** Local disk upload endpoint (`POST /api/admin/upload`) supporting `UPLOAD_DIR` for persistent volumes, with URL fallback
- **Email Notifications:** Optional SMTP lead alerts via `nodemailer` (`POST /api/contact`)

---

## Admin Portal Features (`/admin`)

1. **Secure Login (`/admin/login`):** Email + password authentication against `admin_users` in PostgreSQL.
2. **Portfolio & Projects (`/admin`, `/admin/projects/[id]/edit`):** Create, edit, delete projects, upload cover & gallery photos, and toggle up to 6 featured projects on the homepage.
3. **Testimonials (`/admin/testimonials`, `/admin/testimonials/[id]/edit`):** Create, edit, delete, reorder, and toggle public visibility of homeowner reviews.
4. **Client Inquiries & Leads (`/admin/leads`):** View consultation requests, update lead status (`new`, `contacted`, `scheduled`), delete, and export CSV (`/api/admin/leads/export`).
5. **Studio & Website Settings (`/admin/settings`):** Customize brand/contact info, social links, homepage hero & about copy, key statistics, founder profile/photo, and change admin password.

> For a full walkthrough for your client, see the **[Admin Portal User Guide](docs/ADMIN_USER_GUIDE.md)**.

---

## Local Setup & Database Initialization

### 1. Prerequisites
- Node.js 20+
- PostgreSQL database (local, Docker, Supabase, Neon, or Render Postgres)

### 2. Configure Environment
```bash
cd frontend
cp .env.example .env
```
Edit `frontend/.env` and set:
- `DATABASE_URL` (PostgreSQL connection string)
- `ADMIN_SESSION_SECRET` (long random string, e.g. `openssl rand -hex 32`)
- `ADMIN_EMAIL` & `ADMIN_INITIAL_PASSWORD` (used by the seed script)

### 3. Install, Push Schema, Seed & Run
```bash
cd frontend
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) for the public site and [http://localhost:3000/admin/login](http://localhost:3000/admin/login) for the Admin Portal.

---

## Production Build & Deployment (Render / Node Web Service)

`render.yaml` is configured for a Node.js web service:
- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm run start`
- **Health Check:** `/api/health` (verifies app + PostgreSQL connectivity)
