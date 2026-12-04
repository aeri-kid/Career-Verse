# FuturiSIM — *Discover. Explore. Plan.*

> **Your future starts here.**  
> **A future with purpose.**  
> Explore meaningful careers and imagine how your strengths can help communities thrive.

**FuturiSIM** is a student-focused career exploration web application and interactive *Day-in-the-Life* simulator built for our hackathon. It helps students move past guesswork by matching their MBTI personality type with real-world careers, exploring the Myanmar job rankings and browsing career growth projections, comparing up to three careers side by side, and experiencing a realistic workday through branching scenarios.

---

## The Problem

Students often choose academic tracks and future careers with little practical insight into what a day on the job actually feels like, how their personality fits the work, or what educational preparation and salary ranges look like.

---

## Core Features

1. **Onboarding and dashboard** — Sign up by email or Google, choose an avatar and MBTI type, and see up to three ranked career matches.
2. **Career Explorer** — Browse the 2026 Myanmar job leaderboard and six illustrated categories. Search careers, flip cards for descriptions and MBTI suggestions, and sort by category rank, projected growth, or name.
3. **Career Comparison** — Compare up to three careers side by side. The comparison summary identifies the highest listed income among the selections with salary data. **AI Analysis** uses the Career Counsellor server configuration to compare education paths, possible Myanmar pay, work demands, and job demand. If live analysis is unavailable, Compare shows a summary based on the career cards.
4. **Mini-game** — Try a simulated day in Hospital, Software Engineering, or Architecture. On mobile, drag the circular joystick and tap **Interact**. The game’s **ENGLISH / မြန်မာ** switch also translates tutorials, tasks, quizzes, and documents.

## About Us, Creators, and contact

- **About Us** (/about) presents six illustrated chapters, with a fixed chapter navigator, reading progress, and four-layer canvas parallax. The page reuses the career-world artwork and the existing routes and Career Counsellor. With reduced motion enabled, scenes display without animation.
- **Creators** (/team) is a public character selector with six creator profiles. Select a card, use the arrow keys within the selector, or use Previous and Next.
- The shared footer links to public pages and signed-in tools. Use the footer’s email link to report website errors to futurisim4u@gmail.com.

The pages share the main HTML shell. The build serves it at both public routes. `community.css` handles the responsive layout and scroll-linked pixel reveal. Reduced-motion preferences disable the reveal animations.

Edit `teammember.json` to update the public creator profiles, their order, and profile colours. Add final portraits under `art/team/` and set each member’s `avatar` to its path. Leave `avatar` as `null` to show their pixel character.

## Career Counsellor

The **ASK CAREER COUNSELLOR** button stays in the bottom-left corner. Visitors can meet the mascot and follow the sign-in or sign-up links. Signed-in students can ask about careers, education and professional development, with a limit of 50 words per message. Conversation history stays in the current browser tab and clears on sign-out or account change.

The Career Counsellor and Career Comparison share the Vercel function at `/api/career-counselor`. Both use Sargalay’s OpenAI-compatible chat completions. Comparison loads the selected careers and their education pathways from Supabase. Chat uses `google/gemma-4-26b-a4b-it:free` and Comparison uses `google/gemma-4-31b-it:free`. The endpoint verifies the Supabase session, caches replies by account and conversation, and caps uncached requests at 500 per UTC month. If live AI is unavailable, the chat can offer a starter tip and Comparison shows a summary based on the career cards.

For Vercel deployment, set these server-side variables in the project's Environment Variables settings:

| Variable | Value |
| --- | --- |
| `SARGALAY_API_KEY` | An active key from the Sargalay console |
| `AI_BASE_URL` | `https://api.sargalay.com/v1` |
| `AI_CHAT_MODEL` | `google/gemma-4-26b-a4b-it:free` |
| `AI_COMPARISON_MODEL` | `google/gemma-4-31b-it:free` |
| `SUPABASE_URL` | `https://jsbyeynieufbfapzkasu.supabase.co`, the Supabase project used by the browser build |
| `SUPABASE_SERVICE_ROLE_KEY` | The service-role key from that same project |

Enable these variables for Production and for Preview if you plan to test a preview deployment. Apply [the existing cache and quota migration](supabase/migrations/20261203000000_career_counselor.sql) to the same Supabase project if it has not already been applied. Both AI features require the cache and quota RPC before requesting an uncached completion. Function logs report the failing stage and database code, such as `PGRST205` for a table missing from the API schema cache or `PGRST202` for a missing RPC. If the migration is already recorded, check the objects and PostgREST schema cache before rerunning any SQL.

Deploy the updated commit from the repository so Vercel includes the `api/` function alongside the static build. Sign in, ask a career question, then select two careers and run **AI Analysis**. In the browser’s Network panel, a successful `POST /api/career-counselor` with `source: "sargalay"` confirms a new completion. `source: "cache"` identifies a saved reply, and `source: "greeting"` identifies the built-in greeting. Function logs omit keys, account information, and prompts.

## Tech Stack

FuturiSIM uses static HTML, CSS, and JavaScript, a Node.js build, Vercel hosting, and Supabase Auth and PostgreSQL. The same-origin Mini-game uses HTML Canvas and stores progress in the current browser. The project targets a **$0–$20 hackathon budget**. See the [tech stack report](TECH_STACK_REPORT.md) for the architecture, data flow, and verification status.

## Run Locally

Build and serve the generated files. The build uses the project’s default public Supabase configuration.

```bash
npm run build
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

Open [the local site](http://127.0.0.1:3000). Serving `dist/` keeps the generated Supabase configuration and game assets available on the same origin.

## Supabase and Vercel Setup

The checked-in `vercel.json` runs `npm run build` and publishes `dist/`. The build uses the public Supabase project URL and publishable key in `scripts/build.mjs`. Update the pair there and deploy a fresh build when moving to another database.

Use the already populated Supabase project for Career Explorer. Its catalog requires read access to the five tables below. The older starter catalog migration documents the previous schema and should not be applied to the populated database.

Email signup asks for an email and password. Once the user has an authenticated session, onboarding collects date of birth, MBTI, dream career, education with a school-type or university follow-up, Myanmar state or region where applicable, and one of twelve avatars. The quiz saves these fields in the user's Supabase Auth record (`auth.users` user metadata), so onboarding needs no additional tables. The Profile page opens in read-only view. Use Edit profile to update answers or the pencil beside the avatar to choose a new one. Never put the service-role key in frontend code.

Enable the Email and Google providers in Supabase Auth. Configure Google sign-in in the new project as follows.

1. In Google Cloud Console, create a Web OAuth client and add your Supabase project's callback URL (`https://<project-ref>.supabase.co/auth/v1/callback`) as an authorized redirect URI.
2. In Supabase, open **Authentication → Providers → Google**, enable the provider, and enter the Google client ID and client secret.
3. In **Authentication → URL Configuration**, set the Site URL and add the app's local and deployed URLs to the redirect URL allow list. The app redirects back to the current page after Google authorization.

The public homepage has **Sign up** and **Log in** links. Both screens offer **Continue with Google** through Supabase OAuth alongside email and password. The homepage and auth screens use the supplied city artwork and Pixelify Sans from Google Fonts. A successful authorization returns to FuturiSIM; provider errors are shown in the app.

Disable **Confirm email** in the Supabase Email provider settings for immediate email signup. This setting is controlled by the Supabase project. In **Authentication → URL Configuration**, allow the deployed site’s `/?reset-password=1` recovery URL. **Forgot password?** sends a recovery link, and the recovery page lets the user choose a new password. The gear on Profile opens **Change password**, which asks for the current password.

For delivery to users outside the Supabase project team, configure a custom SMTP sender in the project's Authentication settings. Supabase's built-in sender is limited to team addresses and two messages per hour. Check the Auth logs for delivery errors, and confirm the project's Site URL points to the deployed FuturiSIM site. [Supabase SMTP setup](https://supabase.com/docs/guides/auth/auth-smtp)

## Career Explorer Data

After sign-in, Career Explorer reads `careers`, `career_categories`, `category_mbti`, `job_demand_rankings`, and `research_sources` from Supabase. The six categories contain 15 careers each. The leaderboard filters to Myanmar and 2026, starts with five rows, and includes the catalog’s research references.

Each collectible card shows the employment projection’s geography and years as stored in Supabase. The current data labels the U.S. projections as BLS-attributed and unverified. The comparison tray saves up to three careers per signed-in account in the current browser. Software Developers and Physicians and Surgeons can launch the matching Software Engineering and Hospital simulations. All three simulations, including Architecture, are available from the Mini-game tab.

## Education and Career Roadmaps

Open **View Career Roadmap** from any Career Explorer card or **View Roadmap** from a Profile recommendation. The panel reads the career’s row from `career_education_pathways` by `career_id` and joins it to `careers`. It shows school subjects, further education or vocational training, skills and qualifications, and work experience in four stages. Priority subjects, optional certificates, and required qualifications are shown according to the labels supplied by the pathway data.

The Supabase project must already contain the pathway records and grant the signed-in app read access. If the query returns zero rows for a career, the panel shows an availability message. Pathways are suggestions for exploration. Check current entry and licensing requirements with the relevant institution or employer.

## MBTI Career Recommendations

The existing **Your Career Matches** section on Profile and the compact Home list read the saved Supabase Auth MBTI result. They query the populated `mbti_career_recommendations` table for ranks 1–3 and join `careers` on `career_id` and `career_categories` on the career’s category ID. Profile shows the stored rationale and the career’s employment growth, geography, and projection period. The suggestions help students explore interests and carry no suitability score.

Saving a different MBTI result refreshes the matches. Each card opens the corresponding career in Explorer, and the section offers a personality-test link when the profile has no saved result.


## Mini-game Integration

- `index.html` uses the existing Mini-game tab and Home shortcut. `app.js` creates the iframe only when the signed-in game page opens, then removes it when the user leaves or signs out. `styles.css` sizes it below the existing navigation and keeps scrolling inside the game.
- `art/game/FuturiSIM_welcome.html?embedded=1` hosts the supplied game and its original artwork. The app checks the sender's origin and iframe window before replying to `futurisim:request-profile` with the display name, avatar ID, and valid optional skin and hair hex values. It reuses the existing site loader and fade transition until `futurisim:ready`. Asset failures and a 12-second timeout show a Retry button.
- The avatar mapping uses the same ID on both sides for all twelve avatars: `chemistry_boy`, `chemistry_girl`, `doctor_boy`, `doctor_girl`, `engineer_boy`, `engineer_girl`, `hoodie_boy`, `hoodie_girl`, `lawyer_boy`, `lawyer_girl`, `office_boy`, and `office_girl`. Older profiles without a saved avatar use `hoodie_boy`. Customization inside an embedded session applies only to that play session.
- Completed workdays, challenge counts, skills explored, and reflections appear in Profile. The site stores them alongside tutorial completion, language and mute preferences, and optional desk quiz progress in browser storage keyed to the Supabase account ID. Results stay in the browser that saved them. Leaving during an unfinished workday resets that workday when the game reopens.

Headless Chrome checks over localhost with mock Supabase accounts covered deferred loading, timeout and Retry, all twelve avatars, first-time and returning tutorials, all three workdays, schedule updates, medical documents and quizzes, a software desk quiz, architecture cost questions, breaks and energy, mute, reflections, account isolation, keyboard movement, and navigation. The host and frame fit a 320 px mobile viewport without horizontal overflow. Vercel production and live Supabase authentication still need a deployed build to verify.

## Hackathon Build Plan & Demo Checklist

* **Time Allocation:** Setup & Planning (10%), Core Build (50%), Game / Day-in-the-Life (20%), Polish & Bug Fixing (10%), Demo Prep (10%) — with a **feature freeze at ~80%** of available time.
* **3-Minute Demo Flow:** Pick a student and MBTI type → view top matches → open the Myanmar rankings and sort careers by projected growth → compare up to three careers → play a Day-in-the-Life scenario → share what to build next (more careers, more regions/countries, and a teacher/counselor dashboard), with a working fallback and backup screen recording ready.
