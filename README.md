# Birbhum Riders: website

Website for **Birbhum Riders**, the authorised Royal Enfield dealership on NH 60, Suri, Birbhum (West Bengal). Built as a web-development final project with the owner's permission.

**Live site:** _add your Vercel link here_ · **Deploy guide:** [DEPLOY.md](DEPLOY.md)

## What it does

- **Public site:** home page with a 3D scene, 17 motorcycles with every official colour, specifications, compare, monthly payment calculator, services, about, contact, test ride and service booking.
- **Customer accounts:** sign up, sign in, password reset, saved motorcycles, own motorcycles (fills the service form), booking history with status, cancel, delete account.
- **Automatic emails (Resend):** new enquiry to the showroom; request received, booking confirmed, closed or cancelled, email confirmation and password reset to customers.
- **Staff panel (`/admin`):** enquiries with booking confirmation, prices and visibility per motorcycle, offers for the home page, customer list, Excel download.
- **Safety:** scrypt password hashes, server-side sessions, rate limits on every sign-in and form, honeypot, signed staff cookie, row-level security that closes Supabase's public API, spreadsheet-safe export.

## Tech stack

| Package | What it does |
|---|---|
| `next` 16 | React framework: pages, server actions, routing, image optimisation |
| `react` / `react-dom` 19 | UI library |
| `tailwindcss` 4 | Utility-first CSS styling |
| `postgres` (postgres.js) | Postgres database client |
| `zod` 4 | Validates form input on the server |
| `three` | The 3D scene, modelled in code |
| `lucide-react` | Open-source icon set |
| `@fontsource-variable/anek-latin`, `anek-bangla`, `overpass` | Self-hosted open-source fonts (no requests to Google Fonts) |

Hosting: **Vercel** (Mumbai functions) · Database: **Supabase Postgres (Mumbai)** · Email: **Resend**.

## Where things are

| Path | What |
|---|---|
| `src/lib/site.ts` | Phones, email, address, hours |
| `src/lib/models.ts` | Motorcycle names and descriptions |
| `src/lib/official.ts` | Official colours, images, specifications, starting prices |
| `src/lib/catalogue.ts` | Merges the built-in data with staff changes, and caches it |
| `src/lib/db.ts` | Database tables, created and upgraded automatically |
| `src/lib/account.ts`, `src/app/actions/account.ts` | Customer accounts |
| `src/lib/email.ts` | All emails |
| `src/components/scene/` | The 3D motorcycle, road and milestone |
| `src/app/admin/` | Staff panel |

## Design

The look comes from a highway milestone: yellow cap, white stone, black lettering, with Birbhum's red soil and palmyra palms in the 3D scene. Motorcycle pictures come from royalenfield.com, used with the dealership's authorisation. If one fails to load, the photo in `public/photos/models/` is shown.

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
