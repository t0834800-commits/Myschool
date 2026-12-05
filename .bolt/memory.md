# Project memory

## Product intent & audience

- منصة "السادس العلمي برو" — educational platform for Iraqi scientific-track sixth-form students (الشعبة العلمية), excluding professional branches (الفروع المهنية).
- Two core pillars:
  - **المستودع الوزاري الذكي**: advanced search over ministerial questions + model answers archive (2000–2026), filtered by subject, topic, year, session, difficulty.
  - **مشغل المحاضرات المقيد**: restricted YouTube player showing only lectures from approved Iraqi teachers (whitelist in DB); all external content blocked.
- Backend uses Supabase (chosen as the external database; user originally suggested Firebase-type solution). Tables: subjects, questions, teachers, lectures; RLS enabled; indexes for search scalability to thousands of rows.

## Brand personality & voice

- Arabic-first, RTL interface; product copy in Arabic.
- Tone: modern, academic, trustworthy; "محتوى معتمد" badge conveys curated/official feel.

## Visual design & UX direction

- Modern, minimal, distraction-free layout; intuitive dashboard-style home.
- Dark mode / light mode toggle in header; preference persisted (localStorage).
- Question bank: elegant question cards with expandable "عرض الإجابة النموذجية"; numbered pagination for large result sets.
- Lecture player: youtube-nocookie embed scoped to a single video ID; sidebar lecture list with subject filtering; teacher info displayed.
- Icons via lucide-react (per project convention, incl. logo).

## Decisions, constraints & rationale

- Vite + React + Tailwind stack with `@/` path alias; no extra UI/icon packages (project convention).
- Supabase used instead of Firebase; content driven entirely by DB so new questions/lectures appear without code changes.
- Subject filter uses subject IDs (not labels) — a bug fixed during build.
- Player restriction enforced by embedding only whitelisted video IDs from DB (not free search/browse).
- Search/filter dimensions implemented: text, subject, year, session (دورة), topic, difficulty.
- Seed data covers scientific subjects: math, physics, chemistry, biology, English, Arabic.

## Open questions & assumptions

- Current lecture videos are placeholder examples; real video IDs/links for approved teachers still needed.
- Exact list of approved teachers and subject/topic taxonomy needs confirmation from user.
- Assumption: read-heavy public content; write/admin workflow (who adds questions/lectures) not yet defined.