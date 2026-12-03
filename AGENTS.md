# AGENTS.md — CareerVerse Coding Agent Instructions

## Project Context
- **Project:** CareerVerse (*Discover. Explore. Plan.* — "Your future starts here. A future with purpose.")
- **Budget:** Strict **$0–$20** hackathon target. Favor free tiers (Vercel, Supabase), fast/low-cost models, and response caching.

## Scope & Architecture Rules
- **Build only what is requested** for the current feature/screen. Do not add unrequested libraries or over-engineer.
- **Career Explorer data:** Read the existing `careers`, `career_categories`, `category_mbti`, `job_demand_rankings`, and `research_sources` tables. Use the populated catalog without recreating tables, reseeding data, or changing authentication.
- **Career Explorer presentation:** Keep the six illustrated category designs. Display the Myanmar 2026 leaderboard separately from employment growth projections. Label each projection with its geography and years.
- **Education roadmaps:** Use the populated `career_education_pathways` table joined to `careers` by `career_id`. Share the four-stage panel across Explorer and Profile, and distinguish suggested study routes and optional certifications from documented professional requirements.
- **Profile recommendations:** Use the existing Profile section and the populated `mbti_career_recommendations` table. Show three ranked suggestions for the saved MBTI, reuse Explorer art and growth labels, and link each match to its career. Keep the suggestions exploratory and leave the database schema intact.
- **Shared Navigation & Top Bar:**
  - Sidebar: `Home`, `Career Explorer`, `Day-in-the-Life`, `Comparison`, plus `Settings & MBTI`, `Log Out`, `Help` (and optional mascot/picture area).
  - Top bar: Language selector (`EN` default), Dark mode toggle, and Profile shortcut.
- **Core Pages & Flows:**
  - Sign In / Log In with 16-types MBTI selector/link -> Dashboard (`UserName Profile`, `MBTI`, `Your Top Match`, `Career Compatibility`, `Start Simulation`).
  - Career Explorer (Myanmar leaderboard and references, six categories, searchable collectible cards, rank/growth/name sorting, comparison, and matching simulation links).
  - Mini-game (same-origin embedded career simulation using the shared loader and signed-in profile). Keep game progress scoped to the current account and keep avatar changes inside the game separate from the site profile.
  - Career Comparison (`CA` vs `CB`, `Compare` action, `AI Recommendation`, and `CA1` / `CA2` cards).
  - Ask for Country
  - Add AI Integration in Comparison Tab for Comparing two careers for same country or different countries

## Security, AI & Reliability Rules
- Never expose secret keys (`AI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) in client code.
- Cache AI responses in Supabase and always include deterministic fallback data plus loading, empty, and error states.
- Never commit secrets or `.env.local` to Git.

### Light Mode Tokens
- **Primary:** `#7C3AED` | **Primary Hover:** `#6D28D9` | **Primary Light:** `#E9D5FF` | **Primary Soft:** `#F3E8FF`
- **Background:** `#FFFFFF` | **Surface:** `#F8FAFC` | **Card:** `#FFFFFF` | **Border:** `#E5E7EB`
- **Text Primary:** `#1F1F1F` | **Text Secondary:** `#6B7280` | **Text Tertiary:** `#9CA3AF` | **Disabled Text:** `#D1D5DB`

### Dark Mode Tokens
- **Primary:** `#A78BFA` | **Primary Hover:** `#8B5CF6` | **Primary Light:** `#6D28D9` | **Primary Soft:** `#4C1D95`
- **Background:** `#0B0B16` | **Surface:** `#111827` | **Card:** `#1F2937` | **Border:** `#374151`
- **Text Primary:** `#F9FAFB` | **Text Secondary:** `#D1D5DB` | **Text Tertiary:** `#9CA3AF` | **Disabled Text:** `#6B7280`

### Semantic Feedback & Gradients
- **Success:** `#22C55E` | **Warning:** `#FBBF24` | **Error:** `#EF4444` | **Info:** `#3B82F6`
- **Purple Gradient (Primary):** `#7C3AED` → `#A78BFA`
- **Soft Gradient (Accent):** `#E9D5FF` → `#C4B5FD`

## Workflow & Collaboration Rules
- Read `progress.md` before implementing and update it when completing tasks.
- Work on feature branches and keep `main` demo-safe.
- At ~80% of hackathon time, enter feature freeze (bug fixes, mobile responsiveness, loading/error states, and demo readiness only).
