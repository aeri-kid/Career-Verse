# FuturiSIM Tech Stack Report

**December 2, 2026**

FuturiSIM is a student career exploration app. Vercel serves the static frontend, Supabase handles authentication and career data, and the browser runs the three workday simulations. This architecture keeps the app within its intended $0–$20 hackathon budget without requiring a separate application server.

## Technology and responsibilities

| Layer | Technology | Role in FuturiSIM |
| --- | --- | --- |
| Frontend | HTML, CSS, and vanilla JavaScript | Renders the public site, onboarding, profile, Career Explorer, comparison, and Help. Includes English and Burmese interfaces and light and dark themes. |
| Build and hosting | Node.js, npm, and Vercel | The build copies the site and assets into `dist/` and generates public Supabase configuration from the project defaults or Vercel environment overrides. Vercel serves the generated files. |
| Authentication | Supabase Auth and Supabase JavaScript SDK v2 | Supports email and password sign-in and Google OAuth when configured. Stores onboarding answers and avatar selection in Auth user metadata. |
| Career catalog | Supabase PostgreSQL and its Data API | Supplies career categories, education pathways, U.S. salary ranges in USD, and ranked MBTI career matches. |
| Simulation | HTML Canvas, Pointer Events, and Web Audio | Runs Hospital, Software Engineering, and Architecture scenarios in a same-origin iframe. Supports a touch joystick, tap-to-interact, desktop keyboard controls, bilingual tutorials and documents, and fullscreen. |
| Browser storage | `localStorage` | Saves the comparison shortlist and completed game results and preferences per account in the current browser. |

## Data flow and access

The browser uses the new Supabase project's URL and publishable key to initialize the SDK. After sign-in, Career Explorer reads `categories`, `careers`, `career_salaries`, and `countries`. The dashboard uses the saved MBTI code to query `mbti_types` and retrieve up to three ranked results from `mbti_career_matches`. Built-in sample careers and suggestions provide a fallback when catalog data is unavailable.

The catalog migration enables row-level security on all six tables and grants signed-in users read-only access. The build accepts a publishable or legacy anon key and rejects secret and service-role keys. The site checks the iframe source and origin before sharing the signed-in player's game profile or accepting progress updates. [Catalog migration](supabase/migrations/20261202000000_career_catalog.sql) · [Build script](scripts/build.mjs)

## Fresh database and deployment status

The migration seeds six categories, four starter careers, the United States country row, and three starter matches for each of the 16 MBTI types. Salary rows and the rest of the career catalog still need to be imported. Existing accounts and Auth profile metadata require a separate migration to carry them over. Completed workdays are stored in the browser and are tied to the Auth account ID.

Local checks verified the static build, seeded record counts, and catalog permissions. Chrome checks with mock accounts covered the embedded game, mobile controls, localization, and account-specific game preferences. Production verification remains pending for Vercel configuration, live email and Google sign-in, and catalog queries against the new project. [Deployment instructions](README.md#supabase-and-vercel-setup)

## Budget and planned work

The $0–$20 budget is a target. The stack is designed around free hosting and database tiers, and the current app makes no paid AI requests. Comparison uses a deterministic summary of the highest listed salary among the selected careers. AI-assisted comparison and Supabase response caching remain planned. [Project scope](AGENTS.md) · [Progress log](progress.md)
