# Anubhav Kanthariya — Developer Portfolio

A production-ready, responsive developer portfolio built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Framer Motion**, and **Supabase** (PostgreSQL, Row Level Security, Storage, and Edge Functions).

---

## Key Features

- **Dark & Light Mode**: Dark theme (`#0B0D12`) by default with smooth transitions, `localStorage` persistence, system theme detection on first visit, and zero flash on page load.
- **Secure Admin Panel (`/admin`)**: Protected by Supabase Auth + `public.admin_users` RLS authorization (no public registration). Includes sidebar navigation (`Dashboard`, `Manage Projects`, `Manage Certificates`, `Manage Skills`, `Manage Education`, `Logout`), file uploads to Supabase Storage, and live synchronization with the portfolio.
- **Dynamic Project Tag Filtering & Search**: Filter buttons are generated automatically from project tags in Supabase (showing only `All Projects` when no custom tags exist), combined with real-time search.
- **Academic Foundation & Skills**: Synchronized with Supabase `education` and `skills` tables (with graceful local fallback when unconfigured).
- **Strict Row Level Security (RLS)**:
  - Public `SELECT` on published `projects`, `certifications`, `skills`, and `education` only.
  - Only authenticated administrators registered in `public.admin_users` can insert, update, delete, or upload/delete Storage files.
  - Public cannot read `contact_messages` or raw `visitor_analytics`.
- **Privacy-Conscious Analytics**: Uses an ephemeral per-session random ID (`sessionStorage`), respects `Do Not Track`, avoids full IP storage and device fingerprinting, and deduplicates events.

---

## Project Structure

```text
portfolio/
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── components/
│   │   ├── About/
│   │   ├── Certifications/
│   │   ├── Contact/
│   │   ├── Education/
│   │   ├── Experience/
│   │   ├── Footer/
│   │   ├── Hero/
│   │   ├── Navbar/
│   │   ├── Projects/
│   │   ├── Skills/
│   │   ├── ThemeToggle/
│   │   └── common/
│   ├── config/profile.ts
│   ├── context/ThemeContext.tsx
│   ├── hooks/
│   ├── lib/supabase.ts
│   ├── services/
│   ├── styles/index.css
│   ├── test/
│   ├── types/portfolio.ts
│   ├── App.tsx
│   └── main.tsx
├── supabase/
│   ├── config.toml
│   ├── migrations/
│   │   ├── 001_initial_schema.sql
│   │   └── 002_storage_buckets.sql
│   ├── functions/
│   │   ├── send-contact-email/index.ts
│   │   └── track-visitor/index.ts
│   └── seed.sql
├── .env.example
└── package.json
```

---

## 1. Personalization Setup (Photo, Resume, Config)

### Personal Photograph (Required)
Do **not** use stock photos or AI-generated portraits. Add your real photo using either option:
1. **Local static asset**: Save your photograph at `public/images/anubhav-profile.jpg` (matches `profileImageLocalPath` in `src/config/profile.ts`).
2. **Supabase Storage**: Upload your photo as `anubhav-profile.jpg` into the `profile-images` bucket.

### Resume PDF
1. Upload your PDF resume to the Supabase Storage `resumes` bucket as `Anubhav_Kanthariya_Resume.pdf` (or update `resumeStoragePath` in `src/config/profile.ts`).
2. Alternatively, place a file in `public/` and set `resumeLocalPath` in `src/config/profile.ts`.
3. If no PDF is uploaded yet, the button gracefully opens an informational notice instead of a broken link.

### Profile Content
Edit `src/config/profile.ts` to update:
- Availability badge (`availability.enabled`, `badgeText`, `tone`)
- LinkedIn URL (`linkedinUrl`)
- Education institution, current semester, coursework, and verified achievements
- Experience entries (when empty, displays *"Currently building skills and projects."*)

---

## 2. Supabase Backend Setup

### Step 1: Create a Supabase Project
1. Sign in to [Supabase](https://supabase.com) and create a new project.
2. Note your **Project URL** and **anon (publishable) public key** from **Project Settings → API**.
3. **Never** copy the `service_role` key into frontend code or `.env` files prefixed with `VITE_`.

### Step 2: Run SQL Migrations & Seed Data
In the Supabase Dashboard → **SQL Editor**, run the files in order:
1. `supabase/migrations/001_initial_schema.sql` — creates `projects`, `certifications`, `contact_messages`, `visitor_analytics`, indexes, constraints, RLS policies, and secure RPCs.
2. `supabase/migrations/002_storage_buckets.sql` — creates public-read-only storage buckets (`profile-images`, `project-images`, `certificates`, `resumes`).
3. `supabase/migrations/003_admin_skills_education_and_dynamic_tags.sql` — creates `admin_users`, `is_admin()`, `skills`, `education`, dynamic `projects.tags`, and strict Admin CRUD + Storage upload/delete RLS policies.
4. `supabase/seed.sql` — seeds your existing **Electrical Shop Management System** project (`https://electrical-shop-management-system-4.onrender.com`) and initial skills.

### Step 3: Create & Authorize Your Single Admin User
1. In **Supabase Dashboard → Authentication → Providers → Email**, disable **Allow new users to sign up** so no public registration is possible.
2. In **Authentication → Users**, click **Add user** and create your single administrator account (email + strong password).
3. In **SQL Editor**, authorize that user in `public.admin_users`:
   ```sql
   INSERT INTO public.admin_users (user_id, email)
   SELECT id, email FROM auth.users WHERE email = 'anubhavkanthariya@gmail.com'
   ON CONFLICT (user_id) DO NOTHING;
   ```
4. Navigate to `/admin` on your site to sign in and manage Projects, Certificates, Skills, and Education.

### Step 4: Deploy Edge Functions & Configure Email (Resend)
Install the [Supabase CLI](https://supabase.com/docs/guides/cli), link your project, and deploy the Edge Functions:

```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase functions deploy send-contact-email
supabase functions deploy track-visitor
```

Set Edge Function secrets (never committed to Git):

```bash
supabase secrets set RESEND_API_KEY=re_xxxxxxxxx
supabase secrets set CONTACT_EMAIL=anubhavkanthariya@gmail.com
supabase secrets set ALLOWED_ORIGIN=https://your-portfolio.vercel.app
# Optional: if you have a verified domain in Resend for visitor confirmation emails:
# supabase secrets set RESEND_FROM_EMAIL="Anubhav Kanthariya <contact@yourdomain.com>"
```

If `RESEND_API_KEY` is not yet configured, the contact form still saves messages securely in `contact_messages` and informs the visitor truthfully that the message was saved while email notification is unavailable.

---

## 3. Local Development

```bash
cp .env.example .env
# Fill VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env
npm install
npm run dev
```

Run tests, linting, and production build:

```bash
npm test
npm run lint
npm run build
```

---

## 4. Deploying to Vercel

1. Push this repository to GitHub (ensure `.env` is ignored and never committed).
2. Import the repository in [Vercel](https://vercel.com).
3. Framework Preset: **Vite** (`npm run build`, output directory `dist`).
4. Add Environment Variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy. After deployment, update `ALLOWED_ORIGIN` in Supabase Edge Function secrets to your Vercel URL, and update `public/robots.txt` and `public/sitemap.xml` with your live URL.
6. *(Optional)* Connect a custom domain in **Vercel → Project Settings → Domains** and update your DNS records as instructed by Vercel.

### Free-Tier Limits & Caveats
Free tiers are subject to each provider's current terms and quotas (not guaranteed indefinitely):
- **Vercel Hobby**: Non-commercial personal projects, monthly bandwidth/build execution limits.
- **Supabase Free Plan**: Database/storage size caps, monthly egress/MAU limits, and free projects may pause after a period of inactivity (typically ~7 days without traffic).
- **Resend Free Tier**: Daily and monthly email sending caps; sending confirmation emails to arbitrary visitor addresses requires verifying a custom sender domain in Resend.

---

## 5. Functional & Security Test Plan

1. **Navigation & Mobile Menu**: Verify all 8 navbar links scroll smoothly, active state updates on scroll, and the mobile drawer closes automatically after clicking a section.
2. **Theme Toggle**: Toggle Dark/Light mode, reload the page, and confirm the chosen theme persists without flashing.
3. **Hero & Resume**: Confirm hero photo loads (or shows honest fallback frame without stock/AI faces), stats reflect real counts, and Resume button opens the PDF or shows the fallback notice when no PDF is uploaded.
4. **Projects & Modal**: Verify projects load from Supabase, category filters and search work, empty state renders with Reset Filters button, and View Details opens the modal with overview, tech stack, and links.
5. **Certifications**: Verify empty state renders cleanly when no certificates exist, and published certificates render with date, issuer, skills, and credential link once added.
6. **Contact Form**: Test empty submission, invalid email, short message (`< 10` chars), duplicate submission guard, loading indicator, and truthful response message when email service is/isn't configured.
7. **Security & RLS**: Using the anon key in browser DevTools or `curl`, confirm `SELECT` on `contact_messages` and `visitor_analytics` returns empty/denied, and `INSERT`/`DELETE` on `projects` fails.
8. **Responsiveness**: Verify zero horizontal overflow at `320px`, `375px`, `425px`, `768px`, `1024px`, and `1440px`.
