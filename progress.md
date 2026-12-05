# FuturiSIM Build Progress

## Current Phase
- [x] Planning, wireframes, and scope alignment (salary merged into Career Explorer with sorting)
- [ ] Phase 1: Setup & Planning (10%)
- [ ] Phase 2: Core Build (50%)
- [ ] Phase 3: Game / Day-in-the-Life (20%)
- [ ] Phase 4: Polish & Bug Fixing (10% — Feature Freeze at ~80% time)
- [ ] Phase 5: Demo Prep (10%)

## Completed
- [x] Renamed the MBTI label across all six Career Explorer categories to “Suggested MBTI matches” in English and Burmese
- [x] Aligned AI session verification with the browser’s Supabase project and publishable key, and added safe diagnostics for project mismatches and rejected sessions
- [x] Migrated both AI features to Sargalay’s catalogue-verified free models and grounded comparisons in Supabase career and education records
- [x] Collected a required first name and optional last name during email signup and saved them for immediate use by Profile
- [x] Switched Career Counsellor and Comparison to their OpenRouter free Gemma models, added safe provider error handling, and verified both request paths with mocked services and a production build
- [x] Verified the current password with Supabase before saving a password change from Profile
- [x] Displayed each category's four related MBTI types between its heading and career search
- [x] Localized Career Explorer category headings and added Burmese descriptions for Healthcare and Education
- [x] Added daytime pixel scenes and light-mode styling for all six About Us chapters
- [x] Skipped the startup loading screen on Creators and About Us
- [x] Added six creator profiles and custom pixel characters to the team roster, with card selection updating the on-page profile panel
- [x] Added eased expansion and a sweeping neon border to career category cards on hover
- [x] Restored the shared footer above the animated Home background on both Home views
- [x] Added a compact Career Counsellor launcher and a one-time visitor greeting
- [x] Extended the animated city across both Home viewports while retaining the existing content layout
- [x] Shared the Player Handbook between Help and the Mini-game, and filled the last row of Help tiles
- [x] Rebuilt About Us as a six-chapter illustrated pixel journey with reversible scroll transitions and chapter navigation
- [x] Added pointer-reactive pixel clouds behind the About Us content
- [x] Localized the About Us page and its navigation label in Myanmar
- [x] Added Profile password settings and email password recovery, and simplified the email signup form. Verified that hosted Supabase has Confirm email disabled
- [x] Moved the public Myanmar job-demand rankings below the category carousel
- [x] Added an auto-scrolling public carousel for the six category previews with manual scrolling in either direction
- [x] Renamed the public Members navigation and related website copy to Creators
- [x] Displayed four Career Explorer career cards per row on desktop
- [x] Slimmed the navigation scrollbar and added clearance below the labels
- [x] Placed Explorer rankings beside the categories on desktop and kept Help reachable in the scrollable navigation
- [x] Added a desktop Interact keyboard hint and close buttons to the Mini-game Avatar and Schedule popups
- [x] Illustrated 90 role-specific pixel characters and shared the portraits between Career Explorer and Profile
- [x] Made all 10 Myanmar job-demand rankings and their research references public on the homepage
- [x] Added a shared four-stage education roadmap to Explorer career cards and Profile recommendations using the Supabase career join. Verified one complete live pathway for each of the 90 catalog careers
- [x] Upgraded Profile career matches to Supabase-backed collectible cards with direct Explorer navigation. Verified three unique live recommendations for each of the 16 MBTI types
- [x] Connected Career Explorer to the populated Supabase catalog, added the Myanmar leaderboard and cited references, and restored the six category designs with flippable growth cards, comparison, and simulation links. Verified 90 live records and tested the Explorer flow in Chrome with a mock sign-in
- [x] Reset Career Explorer to its breadcrumb navigation and preserved the category and career card designs for reuse
- [x] Added AI Analysis to Compare for education, Myanmar pay, work demands, and hiring demand using the Career Counsellor API key
- [x] Updated the Career Counsellor branding, topic guidance, and 50-word validation in the chat and API
- [x] Added the floating Career Counsellor, mascot introduction, sign-in gate, and AI endpoint with Supabase caching and starter tips
- [x] Added the 2026 publication year to the shared footer
- [x] Moved website error reporting to the shared footer and placed Help at the right end of the top navigation
- [x] Added the shared purple aura footer, Help email link, public About Us page, and six editable Members profiles
- [x] Configured the new Supabase project for static builds so Vercel uses the same Supabase project as local builds
- [x] Published the repository tech stack report and updated the README for the current feature set and Vercel–Supabase setup
- [x] Wired Vercel builds to the connected Supabase project and added a fresh catalog migration with read-only access and starter MBTI data
- [x] Kept the Mini-game language switch in a fixed header position as English and Burmese labels reflow
- [x] Added the English/Burmese switch to the Mini-game, localized all three career paths, sample documents, reference notes and tutorials, and adjusted Burmese text for small screens
- [x] Added a circular touch joystick and an on-map Interact button, and removed the Mini-game’s bottom control strip
- [x] Added outward and inward arrow controls for Mini-game fullscreen, with a viewport fallback for browsers that block native fullscreen
- [x] Integrated the supplied FuturiSIM career game into the signed-in Mini-game tab with the shared site loader, profile avatars, and browser-local results under Profile
- [x] Verified the three workdays, all twelve avatars, account isolation, navigation, mobile width, and loading timeout and retry in local Chrome with mock accounts
- [x] Added an email link placeholder for reporting website errors in Help
- [x] Added a twelve-avatar selection wall to onboarding and profile settings, updated the Myanmar location and education questions, and displayed selected avatars across the signed-in app
- [x] Applied soft pink light-mode title bars in Job Explorer and Comparison
- [x] Stabilized the language switch and authentication button sizes when switching between English and Burmese
- [x] Restored the six individual category palettes in daylight and replaced the shaded discs with flat pixel suns
- [x] Added shared light-mode daytime city art for Home and Job Explorer while preserving the original pixel layouts
- [x] Styled the Help manual as a pixel-game playbook with icons that adapt to light and dark mode
- [x] Switched salary views to Supabase U.S. salary ranges in USD and added a bilingual user manual in Help
- [x] Listed every career’s lowest and highest MMK income together in Career Explorer
- [x] Reused Job Explorer artwork on the public homepage and added a pulsing FuturiSIM logo with animated pixel lettering to the loading screen
- [x] Simplified Career Explorer and Comparison to Myanmar salaries in MMK
- [x] Added verification email resend and delivery error feedback to email signup and login
- [x] Replaced the Day-in-the-Life game with the supplied LifeShift Workplace 16-bit pixel RPG
- [x] Added a live signup password checklist for eight characters, a capital letter, and a number
- [x] Added the public language switch, restored the wordmark beside the logo, and built six-question onboarding with a read-only profile and a separate editor. Profile data is saved to the Supabase Auth user record
- [x] Added the Pixelify Sans FuturiSIM wordmark across the center of the header logo
- [x] Restored the original FuturiSIM diamond silhouette, Saturn-like ring, and sparkles in the header logo and favicon
- [x] Renamed the site to FuturiSIM, retained the Pixelify Sans wordmark, and updated the header logo and browser tab icon
- [x] Replaced the authentication and signed-in language dropdowns with an English/Myanmar sliding switch
- [x] Replaced the signed-in sidebar with the shared public top bar and added a light/dark preference across guest and signed-in screens
- [x] Matched the guest homepage and auth screens to the supplied pixel-art design, added homepage signup/login links, and kept the existing Supabase Google OAuth and email flows
- [x] Rebuilt Career Explorer around six live Supabase categories, original pixel art, flippable career cards, and a persistent three-career comparison tray
- [x] Updated Comparison to use highest listed income and aligned sample data and documentation with the supported salary ranges
- [x] Fixed the Supabase career and MBTI match queries to use the live salary schema’s low and high fields
- [x] Integrated the supplied Career Life 3D game into the Day-in-the-Life popup
- [x] Added recovery for stalled Google sign-in and deferred dashboard queries until after Supabase auth callbacks return
- [x] Added a 16Personalities test link below the MBTI selector in the user profile
- [x] Updated Career Explorer to show only the lowest and highest listed income for the selected country, with sorting by highest income
- [x] Updated the Home dashboard layout: moved the profile/MBTI panel to the left and widened it to 1.5 times the hero column, aligned the Discover with purpose hero and Explore careers action to the right, removed the next-chapter copy and career-suggestion summary, added the active MBTI to the three-match heading, and adjusted typography proportionally
- [x] Updated the CareerVerse light and dark colour schemes to the purple design tokens in AGENTS.md
- [x] Defined CareerVerse concept, tagline, and $0–$20 hackathon budget strategy
- [x] Created wireframes for Sign In/Log In, Dashboard, Day-in-the-Life Simulator, Career Explorer/Pathway/Salary, and Career Comparison
- [x] Updated spec so salary tiers, region filter, and salary sorting live directly inside Career Explorer
- [x] Built the responsive student Sign Up / MBTI onboarding form
- [x] Connected signup to Supabase Auth using the project URL and public anon key
- [x] Added email/password login and Google OAuth sign-in using Supabase Auth
- [x] Documented Google OAuth provider setup and handled OAuth errors returned in URL fragments
- [x] Moved signup styles to a separate stylesheet and removed the custom schema SQL setup
- [x] Added a signed-in Home dashboard, sidebar navigation for Career Explorer and Comparison, and a five-scene Day-in-the-Life popup game
- [x] Connected Career Explorer and Home MBTI recommendations to the Supabase career, salary, country, and match tables
- [x] Added a themed animated loading screen before authentication and an MBTI selector for users without a saved type
- [x] Added English/Burmese language switching for the core interface and simulator; database-authored career text remains in its stored language
- [x] Added editable profile name and MBTI settings, retained Google’s name as the initial profile name, and displayed the top three matches on Home and Profile

## In Progress
- [ ] Verify password recovery email delivery on the deployed site
- [ ] Smoke-test both AI features on Vercel with server-side Sargalay credentials. Local completion probes reached Sargalay and returned HTTP 401 without a key. Supabase now reports insufficient privileges for public cache and quota access.
- [ ] Verify the Mini-game on a Vercel deployment from this branch. The repository does not include a linked Vercel project or deployment URL.
- [ ] Selecting 5–8 careers and splitting research across the team

## Next Up (In Order)
1. Lock tech stack and deploy initial app to Vercel.
2. Verify Profile career matches on the deployed site.
3. Continue expanding the initial Auth/MBTI onboarding, Dashboard, Career Explorer, and Career Comparison UI.
4. Build Day-in-the-Life with one hardcoded 5–7 scene story (2–3 choices per scene), then connect `/api/compare` and `/api/simulate` with Supabase caching and fallbacks.
5. Hit feature freeze at ~80% time; polish mobile layout, loading/error states, and dark mode; test on phone and venue Wi-Fi; record a backup demo video and rehearse the 3-minute demo.

## Notes & Risk Controls
- Keep a hard spending cap on the AI API key and never commit `.env.local` or secrets.
- Cache demo comparison pairs and story scenes and keep deterministic fallbacks for live reliability.
