# Deploying the Birbhum Riders website

You need about 30–40 minutes and four free accounts: **GitHub**, **Supabase**, **Resend** and **Vercel**.
Do the steps in order. Nothing on your computer needs to run except Git (or GitHub Desktop).

> **Before going live to customers**
> - **Vercel Hobby (free) is for personal, non-commercial use.** It is fine for the college submission. Before the dealership uses the site for real business, move the project to **Vercel Pro** (paid) or ask Vercel whether the free plan is allowed.
> - **Supabase free projects pause after about a week with no activity.** A paused database means form submissions fail. Visitors still see the WhatsApp and Call buttons, so no enquiry is lost, but for real use upgrade to Supabase Pro, or sign in to Supabase and restore the project if it pauses.
> - The owner should confirm that the Royal Enfield dealership agreement allows a separate dealer website.

---

## 1. Put the code on GitHub

1. Create a GitHub account at https://github.com if you don't have one.
2. Click **New repository**. Name: `birbhum-riders`. Visibility: **Public** (your course needs a public link). Do **not** add a README. Click **Create repository**.
3. On your computer, unzip `birbhum-riders.zip`, open a terminal in that folder and run (replace `YOUR-USERNAME`):

   ```bash
   git remote add origin https://github.com/YOUR-USERNAME/birbhum-riders.git
   git branch -M main
   git push -u origin main
   ```

   The folder is already a Git repository with one commit. If you prefer, use **GitHub Desktop → Add existing repository → Publish**.

**Never upload `.env.local` or any file containing passwords or keys.** `.gitignore` already excludes them.

## 2. Create the database (Supabase, Mumbai)

1. Go to https://supabase.com and sign up (preferably with the dealership's Gmail).
2. **New project**
   - Name: `birbhum-riders`
   - Database password: click **Generate a password** and **save it somewhere safe**
   - Region: **South Asia (Mumbai)**. This keeps customer data in India.
3. Wait about 2 minutes for the project to be ready.
4. Click **Connect** (top of the project page) and choose **Transaction pooler**. Copy the URI. It looks like:

   ```
   postgresql://postgres.abcdefgh:[YOUR-PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres
   ```

   Replace `[YOUR-PASSWORD]` with the password from step 2. This full line is your **`DATABASE_URL`**.

You don't need to create any tables. The website creates them automatically on the first enquiry, and also switches on Supabase's row-level security so the data can't be read through Supabase's public API.

## 3. Set up enquiry emails (Resend)

1. Go to https://resend.com and sign up **with the email address that should receive enquiries** (e.g. `birbhumriders@gmail.com`).
2. Go to **API Keys → Create API key**. Name it `birbhum-website`, permission **Sending access**. Copy the key (starts with `re_`). This is **`RESEND_API_KEY`**.
3. Without your own domain, Resend can only send to the email address you signed up with. Set **`NOTIFY_EMAIL`** to exactly that address.
   - Later, if the dealership buys a domain (e.g. `birbhumriders.in`), verify it in Resend → Domains. Then set `EMAIL_FROM` to something like `Birbhum Riders <website@birbhumriders.in>` and you can send to any address.

Email is optional. If you skip this step the site still works: enquiries are saved and shown in the staff dashboard.

## 4. Deploy on Vercel

1. Go to https://vercel.com and **sign up with GitHub**.
2. **Add New → Project → Import** the `birbhum-riders` repository.
3. Framework is detected as **Next.js**. Leave the build settings as they are.
4. Open **Environment Variables** and add:

| Name | Value |
|---|---|
| `DATABASE_URL` | Supabase transaction-pooler URI from step 2 |
| `SESSION_SECRET` | A long random string, 40+ characters. Generate one at https://generate-secret.vercel.app/64 or run `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `ADMIN_PASSWORD` | The staff dashboard password, at least 12 characters. Share it only with showroom staff. |
| `RESEND_API_KEY` | From step 3 (optional) |
| `NOTIFY_EMAIL` | From step 3 (optional). Several addresses can be comma-separated once a domain is verified. |
| `NEXT_PUBLIC_SITE_URL` | Your live address, e.g. `https://birbhum-riders.vercel.app` (fill in after the first deploy, then redeploy) |

5. Click **Deploy**. After about 1–2 minutes you get a live link such as `https://birbhum-riders.vercel.app`.
6. Copy that link into `NEXT_PUBLIC_SITE_URL` (Settings → Environment Variables), then go to **Deployments → ⋯ → Redeploy**. This makes the sitemap, search previews and email links use the right address.

`vercel.json` runs the server code in **Mumbai (bom1)**, next to the database. If Vercel rejects the region on your plan, delete `vercel.json`, push again and redeploy.

## 5. Test the live site (5 minutes)

1. Open the live link on your phone and on a computer.
2. Submit a **test ride** request with your own name and number. You should see the green confirmation, and an email should arrive (check Spam the first time).
3. Open `/admin` (or click **Staff login** in the footer). Sign in with `ADMIN_PASSWORD`. Your test enquiry should be there.
4. Click **Mark contacted**, open it, add a note, then try **Download for Excel**.
5. Delete the test enquiry (open it → Delete this enquiry → type DELETE).
6. Tap the **Call** and **WhatsApp** buttons on your phone to check they open the dealer's numbers.

## 6. Add real photos

Take landscape photos at the showroom (good light, no customers' faces or number plates without permission) and save them as JPG in `public/photos/`:

| File | Shown on |
|---|---|
| `public/photos/hero.jpg` | Home page, top right (portrait-ish crop works best) |
| `public/photos/showroom.jpg` | About page |
| `public/photos/models/<model>.jpg` | Model cards and pages, e.g. `classic-350.jpg`, `hunter-350.jpg` (names match the page addresses under /motorcycles/) |
| `public/photos/services/<service>.jpg` | Services page: `sales`, `service`, `parts`, `warranty`, `accessories`, `finance`, `insurance`, `exchange` |

Then commit and push. Vercel redeploys automatically and the photos replace the built-in graphics. Keep each photo under about 1 MB (resize to ~2000 px wide).

## 7. Everyday changes

- **Phone numbers, email, address, hours:** `src/lib/site.ts`
- **Motorcycle list and descriptions:** `src/lib/models.ts`
- **Services text:** `src/lib/services.ts`
- **Custom domain:** Vercel → Project → Settings → Domains → add the domain and follow the DNS instructions.

## Running it locally (optional, for development)

Needs Node.js 20+ and a Postgres database (a free Supabase project works).

```bash
cp .env.example .env.local      # then fill in the values
npm install
npm run dev                     # http://localhost:3000
```
