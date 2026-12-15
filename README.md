# Decor Gallery — Thambulam Decor Gallery Website

A responsive, South Indian wedding-inspired Next.js & Tailwind CSS showcase website for **Decor Gallery**, featuring curated Thambulam decoration collections, a filterable image gallery with lightbox preview, direct WhatsApp enquiry integration, and a secure **Admin Upload Dashboard** backed by **Cloudinary** (with zero traditional database and no credit card required).

## Tech Stack
- **Framework:** Next.js 15 (App Router, JavaScript)
- **Styling:** Tailwind CSS v4
- **Cloud Storage:** Cloudinary Free Plan (images + per-asset `context` metadata + `decor-gallery` tag)
- **Authentication:** Signed `HttpOnly` HMAC-SHA256 session cookies + `scrypt` password hashing
- **Baseline Images:** Local assets stored in `public/images/` (preserved alongside cloud uploads)

## Project Structure
- `config/site.js` — Central business configuration (WhatsApp phone number, contact info, social links, `getWhatsAppUrl()`)
- `data/gallery.js` — Baseline categories and signature local designs
- `lib/cloudinary.js` — Server-only Cloudinary Upload/Admin API client, magic-byte/size validation, `context` escaping, multi-page (`>500`) cursor pagination
- `lib/auth.js` — Server-only admin credential verification and signed session cookie management
- `lib/gallery-service.js` — Merges live Cloudinary assets with baseline designs
- `app/admin/page.js` & `components/AdminDashboard.jsx` — Secure admin login, upload studio, and delete confirmation UI
- `app/api/gallery/route.js` & `app/api/admin/*` — Public gallery API and protected admin auth/upload/delete APIs

## Environment Variables
Copy `.env.example` to `.env.local` for local testing, or configure these in Netlify:
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD_HASH` (recommended) or `ADMIN_PASSWORD`
- `AUTH_SECRET` (minimum 32 random characters)

## Local Development
```bash
npm install
npm run dev
```
Open `http://localhost:3000` for the public website and `http://localhost:3000/admin` for the admin panel.

## Production Build & Netlify Deployment
```bash
npm run build
npm start
```
Includes `netlify.toml` configured for Next.js 15 App Router deployment on Netlify.
