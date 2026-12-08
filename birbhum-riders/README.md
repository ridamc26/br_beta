# Birbhum Riders: website

Website for **Birbhum Riders**, the authorised Royal Enfield dealership on NH 60, Suri, Birbhum (West Bengal). Built as a web-development final project with the owner's permission.

**Live site:** _add your Vercel link here_ · **Deploy guide:** [DEPLOY.md](DEPLOY.md)

## What it does

- **Public site:** Home, Motorcycles (all 17 models with filters and a page per model), Services, About, Contact, Book a test ride, Book a service, Privacy policy.
- **Enquiries in three ways:**
  1. **Website forms** save to a Postgres database (test ride, service booking, price, finance, exchange, insurance, accessories, parts, warranty, general).
  2. **WhatsApp:** every page and form has pre-filled WhatsApp links, using the sales line (74777 70007) or the service line (74777 70008) as appropriate.
  3. **Email:** each new enquiry is emailed to the showroom (Resend), with call/WhatsApp links, plus `mailto:` fallbacks for visitors.
- **Staff dashboard (`/admin`):** password login, new/contacted/closed workflow, search and filters, notes, one-click call/WhatsApp, permanent delete (for data-removal requests), and download to Excel (CSV).
- **Built for real use:** mobile-first with a thumb-reach action bar, accessible (labels, focus states, skip link, contrast), local-business SEO (structured data, sitemap, per-page titles), security headers, spam protection (honeypot, timing check, per-visitor rate limit), brute-force-limited login, signed HTTP-only session cookie, and spreadsheet-injection-safe export.

## Tech stack

| Package | What it does |
|---|---|
| `next` 16 | React framework: pages, server actions, routing, image optimisation |
| `react` / `react-dom` 19 | UI library |
| `tailwindcss` 4 | Utility-first CSS styling |
| `postgres` (postgres.js) | Postgres database client |
| `zod` 4 | Validates form input on the server |
| `lucide-react` | Open-source icon set |
| `@fontsource-variable/oswald`, `@fontsource-variable/inter` | Self-hosted open-source fonts (no requests to Google Fonts) |

Hosting: **Vercel** (Mumbai functions) · Database: **Supabase Postgres (Mumbai)** · Email: **Resend**.

## Project structure

```
src/
  app/
    (site)/            public pages (home, motorcycles, services, about, contact, test-ride, book-service, privacy)
    admin/             staff login, dashboard, enquiry detail, CSV export
    actions/           server actions: enquiry submission, staff actions
  components/          header, footer, forms, cards, map, milestone graphic
  lib/
    site.ts            business details: phones, email, address, hours (edit here)
    models.ts          motorcycle line-up (edit here)
    services.ts        services text (edit here)
    enquiry.ts         form validation rules
    db.ts              database connection + automatic table setup
    auth.ts, security.ts, notify.ts
public/photos/         drop showroom photos here (see DEPLOY.md §6)
```

## Design notes

- Dark, warm palette (coal, bone white, brass, ember red) inspired by Royal Enfield's look but not copied. No Royal Enfield logo, fonts or images are used.
- The **NH 60 milestone** (white stone, yellow cap) is the site's signature graphic, pointing to where the showroom is. It's drawn in CSS, not a logo.
- Pages work without photos (designed fallbacks) and pick up real showroom photos automatically when added.

## Details to confirm with the owner before launch

- That "authorised Royal Enfield dealer" wording and the separate website are fine under the RE dealership agreement.
- Statements written from the interview: friendly help in choosing, sales and service under one roof, genuine parts, estimate before extra work, test-ride tips.
- Privacy policy retention period (24 months) and contact details.
- Whether `birbhumriders@gmail.com` is final (it was given as provisional).

## Local development

```bash
cp .env.example .env.local   # fill in values
npm install
npm run dev
```
