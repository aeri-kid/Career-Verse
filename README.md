# FuturiSIM — *Discover. Explore. Plan.*

> **Your future starts here.**  
> **A future with purpose.**  
> Explore meaningful careers and imagine how your strengths can help communities thrive.

**FuturiSIM** is a student-focused career exploration web application and interactive *Day-in-the-Life* simulator built for our hackathon. It helps students move past guesswork by matching their MBTI personality type with real-world careers, exploring education roadmaps and U.S. salary ranges in USD with salary sorting directly inside Career Explorer, comparing up to three careers side by side, and experiencing a realistic workday through branching scenarios.

---

## The Problem

Students often choose academic tracks and future careers with little practical insight into what a day on the job actually feels like, how their personality fits the work, or what education and local salary progression look like.

---

## Core Features

1. **MBTI Onboarding & Profile Dashboard:** Create an account and complete the profile setup (including an MBTI selector, test link, and avatar picker) to enter the app and view the Dashboard showing `UserName Profile`, `MBTI`, `Your Top Match` cards, `Career Compatibility` percentage, and a `Start Simulation` shortcut.
2. **Career Explorer:** Explore six illustrated categories from Supabase. Search and filter careers, flip their cards for education pathways and role details, and view the lowest and highest listed incomes by region.
3. **Day-in-the-Life Simulator:** Pick a career from the job dropdown and step through an interactive workday scenario (5–7 scenes, 2–3 choices per scene).
4. **Career Comparison:** Save up to three careers from different categories in the comparison tray and view their details and salary ranges side by side. Salary ranges use listed U.S. salaries in USD.

---

## Tech Stack & Budget Strategy

Designed to stay within a **$0–$20 total hackathon budget**:
* **Frontend & API Routes:** Next.js (App Router) + Tailwind CSS (hosted on **Vercel** Free Hobby Tier)
* **Auth & Database:** **Supabase** Free Tier (Authentication + PostgreSQL storage + cached AI outputs)
* **AI Layer:** Fast, low-cost LLM via server-side API routes with response caching in Supabase and deterministic JSON fallbacks
* **Design:** Figma / Canva (Free Student Plans)

---

## Project Structure

```text
careerverse/
├── app/
│   ├── (auth)/
│   │   └── login/page.tsx          # Sign In / Log In
│   ├── (dashboard)/
│   │   ├── layout.tsx              # Shared sidebar + top bar (EN, Dark Mode, Profile)
│   │   ├── page.tsx                # Dashboard (Profile, Top Matches, Compatibility, Simulator CTA)
│   │   ├── explorer/page.tsx       # Career Explorer + High School->University->Workspace + Salary & Sorting
│   │   ├── simulator/page.tsx      # Day-in-the-Life interactive scenario player
│   │   ├── comparison/page.tsx     # Compare 2 Careers + AI Recommendation (CA1 / CA2)
│   │   └── settings/page.tsx       # Settings & MBTI editor
│   └── api/
│       ├── compare/route.ts        # AI Career Comparison endpoint (cached + fallback)
│       └── simulate/route.ts       # AI Story Scene endpoint (cached + fallback)
├── data/
│   ├── careers.json                # Seed data for 5-8 researched careers
│   └── fallback-story.json         # Deterministic 5-7 scene story for demo reliability
├── lib/
│   ├── supabase.ts                 # Supabase client helpers
│   └── ai.ts                       # LLM wrapper + prompt templates + schema validation
├── AGENTS.md
├── progress.md
├── README.md
└── spec.md
```

---

## Quick Start

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd careerverse
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local` to GitHub):

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
AI_API_KEY=your_llm_api_key
```

### 3. Run Locally

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Supabase Signup Setup

The signup form uses the Supabase project URL and public anon key configured in `app.js`. Signup stores the submitted name in Supabase Auth. Once the user has an authenticated session, onboarding collects date of birth, MBTI, dream career, education with a school-type or university follow-up, Myanmar state or region where applicable, and one of twelve avatars. The quiz saves these fields in the user's Supabase Auth record (`auth.users` user metadata), so no custom schema is needed. The Profile page opens in read-only view. Use Edit profile to update answers or the pencil beside the avatar to choose a new one. Never put the service-role key in frontend code.

Enable the Email and Google providers in Supabase Auth. To enable Google signup:

1. In Google Cloud Console, create a Web OAuth client and add your Supabase project's callback URL (`https://<project-ref>.supabase.co/auth/v1/callback`) as an authorized redirect URI.
2. In Supabase, open **Authentication → Providers → Google**, enable the provider, and enter the Google client ID and client secret.
3. In **Authentication → URL Configuration**, set the Site URL and add the app's local and deployed URLs to the redirect URL allow list. The app redirects back to the current page after Google authorization.

The public homepage has **Sign up** and **Log in** links. Both screens offer **Continue with Google** through Supabase OAuth alongside email and password. The homepage and auth screens use the supplied city artwork and Pixelify Sans from Google Fonts. A successful authorization returns to FuturiSIM; provider errors are shown in the app. If email confirmation is enabled, email signups with a pending confirmation return to the login screen with the email address filled in. **Resend verification email** requests a new link for that address.

For delivery to users outside the Supabase project team, configure a custom SMTP sender in the project's Authentication settings. Supabase's built-in sender is limited to team addresses and two messages per hour. Check the Auth logs for delivery errors, and confirm the project's Site URL points to the deployed FuturiSIM site. [Supabase SMTP setup](https://supabase.com/docs/guides/auth/auth-smtp)

## Career Explorer Data

After Supabase restores the signed-in session, FuturiSIM reads `careers`, `categories`, `career_salaries`, and `countries` for Career Explorer. The Home page maps the user's MBTI code from Supabase Auth metadata to `mbti_types`, then reads the top three ranked records from `mbti_career_matches`.

Configure read-only Row Level Security (`SELECT`) policies for the authenticated role on `careers`, `categories`, `career_salaries`, `countries`, `mbti_types`, and `mbti_career_matches`. The app does not use a service-role key or read the legacy `users.password_hash` column. If the authenticated queries return no visible rows, the UI explains that and shows clearly labeled sample career suggestions.

The Explorer uses existing Supabase category IDs to associate careers with their category artwork. Card descriptions, responsibilities, skills, and work environments are editorial content in `career-details.js`. The comparison tray saves up to three career selections in the current browser for each signed-in account.

---

## Hackathon Build Plan & Demo Checklist

* **Time Allocation:** Setup & Planning (10%), Core Build (50%), Game / Day-in-the-Life (20%), Polish & Bug Fixing (10%), Demo Prep (10%) — with a **feature freeze at ~80%** of available time.
* **3-Minute Demo Flow:** Pick a student and MBTI type → view top matches & compatibility → explore/sort careers by salary & check the pathway → compare up to three careers → play a Day-in-the-Life scenario → share what to build next (more careers, more regions/countries, and a teacher/counselor dashboard), with a working fallback and backup screen recording ready.
