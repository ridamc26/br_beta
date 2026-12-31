# Birbhum Riders

Website of Birbhum Riders, the Royal Enfield showroom in Suri, West Bengal.

Built with [Astro](https://astro.build), Postgres (Supabase), Resend for emails, and hosted on Vercel. Pages are made on the server and kept close to visitors, so almost no script reaches the browser.

## What is where

| Folder or file | What it holds |
| --- | --- |
| `src/lib/dealer.ts` | Address, phone numbers, opening hours. Change them here and every page and email follows. |
| `src/lib/canteens.ts` | CSD and CPC: who can buy, the steps and the papers. The page `/csd-cpc`, the home page and the emails use it. |
| `src/data/motorcycles.json` | Models, starting prices, specifications, colours and photos |
| `src/data/photos.json` | Photos that belong to no model |
| `src/pages` | One file for each page. `account` is for customers, `staff` for the showroom. |
| `src/components` | Parts used on several pages, such as the turning motorcycle (`Stage.astro`) |
| `src/styles/site.css` | Colours, letters, buttons and forms for every page |
| `src/fonts` | Baskervville for names and headings, Commissioner for text, each with its licence |
| `src/lib/paper.js` | Turns a motorcycle's paint into the pale wall behind it |
| `src/server` | Bookings, accounts, emails and the database |
| `database/schema.sql` | The tables. They are added by themselves on the first live build. |
| `scripts/pictures.mjs` | Fetches Royal Enfield's photos during the build and prepares small files |
| `scripts/floor.mjs` | Takes the studio floor out of those photos |

## Everyday changes

Staff change prices, offers, and which models are shown at `/staff`. No code is needed.

To add a model or colour, add it to `src/data/motorcycles.json`. `photo` is the first of Royal Enfield's 36 photos of that colour. If the motorcycle turns the wrong way round, add `"front"` with the number of the photo that shows the front, counting from 0. If a grey piece of floor stays under the motorcycle, add `"floor": "solid"`.

Baskervville has no ₹ sign in this small file, so write prices in the normal text letters.

The drawing of the seat height and ground clearance on a model's page needs nothing extra. `scripts/pictures.mjs` finds the seat and the underside in the side photo, and the numbers come from `specs`.

## Run it on your own computer

You need Node 22.12 or newer.

```bash
npm install
cp .env.example .env    # then fill it in
npm run pictures        # optional: without it, pages show the photos from royalenfield.com
npm run dev
```

`npm run check` looks for mistakes in the code.

## Settings on Vercel

`.env.example` lists every setting. The site opens without them, but bookings and accounts need `DATABASE_URL` and `SESSION_SECRET`, and the staff area also needs `ADMIN_PASSWORD`.

Customers get emails once `birbhumriders.com` is verified in Resend and `EMAIL_FROM` is set. Until then only the showroom gets them.

## Good to know

- The first build takes 20 to 30 minutes because it prepares about 3,000 photos. Later builds reuse them and take a minute or two, unless Vercel has thrown its build cache away.
- Raise `VERSION` in `scripts/pictures.mjs` to prepare every photo again.
- `PICTURES_CHECK=1 npm run pictures` also writes contact sheets to `public/_check`, for checking by eye.
- Supabase pauses free projects after a week without visitors. The pages still open then, but bookings do not. Restore the project in Supabase.
