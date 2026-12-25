# Iconic Design — Admin Portal User Guide

Welcome to your **Iconic Design** website management guide. Through the Admin Portal, you can update your portfolio projects, client testimonials, homepage copy, studio contact details, and manage incoming consultation inquiries—all without touching code.

---

## 1. Signing In to the Admin Portal

1. Open your website and go to **`/admin/login`** (or click **Admin Portal** in the navigation bar).
2. Enter your **Admin Email** (e.g., `admin@iconicdesign.in`) and **Admin Password**.
3. Click **Login to Dashboard**.
4. Your session stays active for 7 days unless you click **Logout** in the top-right corner.

> **Security Tip:** After your first login, go to **Site Settings → Admin Security & Password** to set your own private password (minimum 8 characters).

---

## 2. Managing Portfolio Projects (`/admin`)

The **Dashboard & Projects** tab lets you control every project shown on your homepage and `/projects` page.

### Add a New Project
1. Fill out **Project Title** (required), **Category** (`Residential`, `Commercial`, `Retail`, or `Hospitality`), **Location**, **Year**, **Budget**, and **Area**.
2. **Cover Image:** Either paste an image URL or click **Upload Image** to upload a photo directly from your computer (JPG, PNG, WebP, GIF, or SVG up to 10 MB).
3. Enter a **Short Description** and click **Create Project**.

### Feature Projects on the Homepage
- In the **Existing Portfolio Projects** table, click the **Standard / Featured** pill button next to any project.
- Up to **6 projects** can be marked as **Featured** on the homepage carousel at one time. To feature a 7th project, unfeature an existing one first.

### Edit Project Details & Photo Gallery
1. Click the **Edit (pencil)** icon on any project row.
2. Update the project's metadata, status (`Completed` / `In Progress`), description, or **Featured** toggle, then click **Save Changes**.
3. **Gallery Photos:** Scroll to the **Project Gallery** section to upload additional photos or remove existing ones.

### View or Delete a Project
- Click the **External Link** icon to preview the project's live public page (`/projects/<id>`).
- Click the **Trash** icon to permanently delete a project (a confirmation prompt will appear first).

---

## 3. Managing Client Testimonials (`/admin/testimonials`)

Use the **Testimonials** tab to curate the homeowner reviews displayed in the homepage marquee.

- **Add a Testimonial:** Enter the **Client Name**, **Designation / Location** (e.g., *Villa Owner, DLF Phase 4*), **Rating (3–5 Stars)**, and **Review Quote**, then click **Add Testimonial**.
- **Show / Hide a Review:** Click the eye toggle button to publish or hide a review without deleting it.
- **Reorder Reviews:** Use the **Up / Down** arrows to control the display order.
- **Edit or Delete:** Click the pencil icon to edit text/rating, or the trash icon to remove a review.

---

## 4. Managing Client Inquiries & Leads (`/admin/leads`)

Every time a visitor submits the **"Schedule a Consultation"** form on your website, their inquiry is saved in the database and appears under **Client Inquiries**.

- **Search & Filter:** Search by client name, phone, email, or message, or filter by status (`All`, `New`, `Contacted`, `Scheduled`).
- **Track Follow-Up Status:** Use the status dropdown on each row to update a lead from **New** → **Contacted** → **Scheduled**.
- **Quick Contact:** Click a client's phone number or email address to call or email them directly.
- **Export to CSV:** Click **Export CSV** in the top-right to download all inquiries as a spreadsheet (`iconic_design_leads_YYYY-MM-DD.csv`).

---

## 5. Customizing Website Content & Settings (`/admin/settings`)

The **Site Settings** tab lets you update your entire brand presence in one place:

1. **Studio Business & Contact Details:**
   - Brand Name, Tagline, Display Phone, Clean Phone (`tel:` link), Inquiry Email, WhatsApp URL, Studio Location, Google Maps URL, and Social Media links (Instagram, Facebook, LinkedIn).
2. **Homepage Hero & About Copy:**
   - Hero Badge, Hero Headline, Hero Description, About Section Subtitle, About Paragraphs 1 & 2, and the 3 About Highlight bullet points.
3. **Key Statistics & Founder Profile:**
   - Update the 4 studio statistics (values & labels) and the Founder Name, Title, and Portrait Photo (via URL or **Upload** button).
4. Click **Save All Website Settings** to apply your changes immediately across the public website.

### Changing Your Admin Password
1. Scroll to **Admin Security & Password** at the bottom of **Site Settings**.
2. Enter your **Current Password**, **New Password** (at least 8 characters), and **Confirm New Password**.
3. Click **Update Password**.
