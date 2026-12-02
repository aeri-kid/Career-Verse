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
3. **Mini-game:** Explore a simulated workday in Hospital, Software Engineering, or Architecture from the signed-in Mini-game tab.
4. **Career Comparison:** Save up to three careers from different categories in the comparison tray and view their details and salary ranges side by side. Salary ranges use listed U.S. salaries in USD.

---

## Tech Stack & Budget Strategy

Designed to stay within a **$0–$20 total hackathon budget**:
* **Frontend:** Static HTML, CSS, and JavaScript served directly from the repository root. The app can be deployed to Vercel as a static site.
* **Auth & Database:** **Supabase** Free Tier (Authentication + PostgreSQL storage + cached AI outputs)
* **AI Layer:** Fast, low-cost LLM via server-side API routes with response caching in Supabase and deterministic JSON fallbacks
* **Design:** Figma / Canva (Free Student Plans)

---

## Run Locally

From the repository root, run the static site over HTTP.

```bash
python3 -m http.server 3000 --bind 127.0.0.1
```

Open [the local site](http://127.0.0.1:3000). For Vercel, use the **Other** framework preset, the repository root, and a blank build command. Serve the site and the `art/` directory together so the game iframe shares the site's origin.

## Supabase Signup Setup

Connect the new Supabase project in Vercel. The static build uses `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the integration. It also accepts their unprefixed equivalents or a legacy anon key. Check that those variables point to the new project in each Vercel environment you deploy. Redeploy after changing them. For local development, set the same two public variables, run `npm run build`, and serve the generated site with `python3 -m http.server 8000 --directory dist`. [Vercel Supabase integration](https://vercel.com/marketplace/supabase/supabase)

Run [the career catalog migration](supabase/migrations/20261202000000_career_catalog.sql) once in the new project's SQL Editor. It creates the six catalog tables, read-only policies, six categories, four starter careers, and rankings for all 16 MBTI types. Add your real career and salary records separately. The starter data deliberately carries no salary amounts.

Signup stores the submitted name in Supabase Auth. Once the user has an authenticated session, onboarding collects date of birth, MBTI, dream career, education with a school-type or university follow-up, Myanmar state or region where applicable, and one of twelve avatars. The quiz saves these fields in the user's Supabase Auth record (`auth.users` user metadata), so onboarding needs no additional tables. The Profile page opens in read-only view. Use Edit profile to update answers or the pencil beside the avatar to choose a new one. Never put the service-role key in frontend code.

Enable the Email and Google providers in Supabase Auth. To enable Google signup:

1. In Google Cloud Console, create a Web OAuth client and add your Supabase project's callback URL (`https://<project-ref>.supabase.co/auth/v1/callback`) as an authorized redirect URI.
2. In Supabase, open **Authentication → Providers → Google**, enable the provider, and enter the Google client ID and client secret.
3. In **Authentication → URL Configuration**, set the Site URL and add the app's local and deployed URLs to the redirect URL allow list. The app redirects back to the current page after Google authorization.

The public homepage has **Sign up** and **Log in** links. Both screens offer **Continue with Google** through Supabase OAuth alongside email and password. The homepage and auth screens use the supplied city artwork and Pixelify Sans from Google Fonts. A successful authorization returns to FuturiSIM; provider errors are shown in the app. If email confirmation is enabled, email signups with a pending confirmation return to the login screen with the email address filled in. **Resend verification email** requests a new link for that address.

For delivery to users outside the Supabase project team, configure a custom SMTP sender in the project's Authentication settings. Supabase's built-in sender is limited to team addresses and two messages per hour. Check the Auth logs for delivery errors, and confirm the project's Site URL points to the deployed FuturiSIM site. [Supabase SMTP setup](https://supabase.com/docs/guides/auth/auth-smtp)

## Career Explorer Data

After Supabase restores the signed-in session, FuturiSIM reads `careers`, `categories`, `career_salaries`, and `countries` for Career Explorer. The Home page maps the user's MBTI code from Supabase Auth metadata to `mbti_types`, then reads the top three ranked records from `mbti_career_matches`.

The catalog migration grants signed-in users read-only access to the six catalog tables. Existing accounts and profile metadata belong to the old Supabase Auth project and require a separate migration if you want to carry them over. If the authenticated queries return no visible rows, the UI explains that and shows clearly labeled sample career suggestions.

The Explorer uses existing Supabase category IDs to associate careers with their category artwork. Card descriptions, responsibilities, skills, and work environments are editorial content in `career-details.js`. The comparison tray saves up to three career selections in the current browser for each signed-in account.

---

## Mini-game Integration

- `index.html` uses the existing Mini-game tab and Home shortcut. `app.js` creates the iframe only when the signed-in game page opens, then removes it when the user leaves or signs out. `styles.css` sizes it below the existing navigation and keeps scrolling inside the game.
- `art/game/FuturiSIM_welcome.html?embedded=1` hosts the supplied game and its original artwork. The app checks the sender's origin and iframe window before replying to `futurisim:request-profile` with the display name, avatar ID, and valid optional skin and hair hex values. It reuses the existing site loader and fade transition until `futurisim:ready`. Asset failures and a 12-second timeout show a Retry button.
- The avatar mapping uses the same ID on both sides for all twelve avatars: `chemistry_boy`, `chemistry_girl`, `doctor_boy`, `doctor_girl`, `engineer_boy`, `engineer_girl`, `hoodie_boy`, `hoodie_girl`, `lawyer_boy`, `lawyer_girl`, `office_boy`, and `office_girl`. Older profiles without a saved avatar use `hoodie_boy`. Customization inside an embedded session applies only to that play session.
- Completed workdays, challenge counts, skills explored, and reflections appear in Profile. The site stores them alongside tutorial completion, mute preference, and optional desk quiz progress in browser storage keyed to the Supabase account ID. The current backend has no career-results store. Results stay on the browser that saved them, and leaving during an unfinished workday resets that workday when the game reopens.

Headless Chrome checks over localhost with mock Supabase accounts covered deferred loading, timeout and Retry, all twelve avatars, first-time and returning tutorials, all three workdays, schedule updates, medical documents and quizzes, a software desk quiz, architecture cost questions, breaks and energy, mute, reflections, account isolation, keyboard movement, and navigation. The host and frame fit a 320 px mobile viewport without horizontal overflow. Vercel production and live Supabase authentication still need a deployed build to verify.

## Hackathon Build Plan & Demo Checklist

* **Time Allocation:** Setup & Planning (10%), Core Build (50%), Game / Day-in-the-Life (20%), Polish & Bug Fixing (10%), Demo Prep (10%) — with a **feature freeze at ~80%** of available time.
* **3-Minute Demo Flow:** Pick a student and MBTI type → view top matches & compatibility → explore/sort careers by salary & check the pathway → compare up to three careers → play a Day-in-the-Life scenario → share what to build next (more careers, more regions/countries, and a teacher/counselor dashboard), with a working fallback and backup screen recording ready.
