# DakiyBuilds

![dakiyBuildCover](https://github.com/Lanr3waju/dakiybuilds/assets/94716958/b9f01ecf-37c8-4692-80c2-513e586f703f)

> DakiyBuilds is a web-based construction management system for tracking construction projects end-to-end - budgets, schedules, site logs, documents, teams, and (new) AI-assisted insights. Currently in pre-launch/testing.

> Construction management in Nigeria and much of Africa still runs on manual processes and physical paperwork, with project managers, contractors, and site supervisors keeping track of budgets, timelines, and site activity largely from memory. That leads to the two problems that sink most projects: cost overruns and schedule delays.

> DakiyBuilds exists to bring that process onto a single modern platform, built specifically for the realities of construction in Nigeria and across Africa.

<https://github.com/Lanr3waju/dakiybuilds/assets/94716958/2ac05c41-7fed-4938-b88b-eadc46238a02>

See [BUSINESS.md](./BUSINESS.md) for target users, feature scope, known limitations, and the roadmap to v1.

## App Access

> If you want to preview or test the app, log in with the following credentials:

    email: dakiybuilds@gmail.com
    password: Dakiybuilds101

[Live demo link](https://dakiybuilds.vercel.app)

## Features

- **Dashboard** - at-a-glance project health: budget vs. expenditure, schedule status, activity feed, weather, and AI-generated daily/weekly summaries
- **Job/Project Management** - create and track projects with contract sums, advance payments, client info, and timelines; record contract variations (revised sums, revised finish dates) with a full history
- **Budgeting & Expenditure** - category-based budgets (Labor, Material, Equipment, Subcontractor, Others) tracked against actual spend, with photo evidence uploads per expenditure entry
- **Equipment/Resource Rentals** - track rented equipment with a rate and billing period (hourly/daily/weekly/monthly/yearly); rentals are billed automatically on schedule (an hourly background job), auto-logging the charge as both an expenditure and a site log entry
- **Gantt Chart Scheduling** - visual project schedule with task dependencies, progress tracking, and milestone flags; project-level progress rolls up automatically from task completion; tasks can specify required materials/tools, importable directly from a Microsoft Project XML export
- **Boardrooms** - project-scoped group chat (org admins / managers create a boardroom and add team members) with live message delivery and an unread badge in the sidebar, plus an email notification to the group on every new message
- **Daily Logs** - a running, timestamped record of site activity, authored by whoever's on site
- **Document Storage** - upload and organize project documents and a project site picture
- **Team Management** - invite team members by email with role-based, per-permission access (view/edit granularity per feature area: schedule, budget, expenditure, documents, logs, resources, team, AI insights); org admins have full access, everyone else is scoped to what they're granted
- **AI Insights** *(new)* - Gemini-powered:
  - **Forecast** - on-demand outlook for the next day/week/month/year or the rest of the project, with a feasibility assessment, identified risks, and next-milestone status - factoring in the schedule, budget/spend trend, recent site logs, public holidays (org-configurable), and short-range weather
  - **Summary** - automatically generated daily and weekly project summaries (via a scheduled job), shown on the dashboard and archived for history
  - **Chat** - ask plain-language questions about a specific project's logs, schedule, milestones, and budget

## Built With

- **Frontend:** Next.js 14 (App Router), React, Tailwind CSS + DaisyUI + MUI, `gantt-task-react`, `@tanstack/react-query`, Recharts
- **Backend:** Next.js Server Actions & Route Handlers, Zod (input validation on every server-side write)
- **Data & Auth:** Supabase - Postgres (with row-level security on every table), Auth, Storage, Edge Functions (team invites, account deletion), and `pg_cron` (scheduled equipment-rental billing)
- **AI:** Google Gemini API (`@google` REST API directly, no SDK), triggered on-demand (forecast/chat) and via Vercel Cron (daily/weekly summaries)
- **Hosting:** Vercel

## Architecture Notes

- **Permissions:** two layers - an organization admin (full access to everything in their org) and granular per-project permissions stored per team member (`team_members.permissions`), checked by Postgres functions (`has_project_permission`, `is_project_member`, `is_org_admin`) that every table's RLS policy calls. See `app/components/utils/permissions.js` for the permission keys and role presets, and `supabase/migrations/schema-v3-reconstructed.sql` for the full RLS picture.
- **Data fetching:** the shared project context (`context/context.js`) is backed by React Query - cached, deduped, with background refresh - while exposing the same plain state/setters every component already used, so existing optimistic-update patterns keep working.
- **Server-only code:** anything touching Supabase directly lives in `'use server'` files (Server Actions) rather than API routes, except for the two Edge Functions (which need the service-role key and admin-only Auth API access) and the AI cron route (`app/api/cron/ai-summaries`, which also needs the service-role key since a scheduled job has no logged-in user for RLS to check against).
- **Migrations:** `supabase/migrations/` has the history, but it has real gaps (schema changes applied live without a matching file) - `schema-v3-reconstructed.sql` documents what was found missing as of mid-2026. New migration files are written for major schema changes; small/incidental ones may not have a dedicated file.

## Known Issues

- **Gantt chart on mobile:** touch panning/scrolling on the Gantt chart (`app/components/gantt-chart/GanttChart.jsx`, built on `gantt-task-react`) does not work correctly on mobile devices as of this writing. Desktop works as expected. This is a known, deliberate deferral - not yet scheduled - see the file's top-of-file comments for the history of what's already been tried (frappe-gantt and @svar-ui/react-gantt were both evaluated and reverted; gantt-task-react was kept as the stable baseline).

### Development (Running locally)

- Clone the project

```bash
git clone https://github.com/Lanr3waju/dakiybuilds.git
```

- Install dependencies

```bash
npm install
```

- Copy `.env.example` to `.env.local` and fill in the values (see Environment Variables below)

```bash
cp .env.example .env.local
```

- Run the dev server

```bash
npm run dev
```

To automatically fix eslint issues found (where possible):

```bash
npm run lint
```

## Environment Variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon/public key (RLS-scoped, safe client-side) |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes (for AI summaries cron) | Bypasses RLS - used only by `app/api/cron/ai-summaries`, which has no logged-in user to scope RLS to. Never exposed client-side. |
| `GEMINI_API_KEY` | Yes (for AI Insights) | Google AI Studio API key. Free tier is fine for this app's usage volume - see BUSINESS.md for the tradeoff that comes with it. |
| `GEMINI_MODEL` | No | Overrides the default Gemini model (`gemini-3.5-flash`). Gemini model names get deprecated on a rolling basis - check [ai.google.dev/gemini-api/docs/models](https://ai.google.dev/gemini-api/docs/models) if AI features start failing. |
| `CRON_SECRET` | Yes (for AI summaries cron) | Any random string. Vercel sends this automatically as a bearer token to authenticate its own cron requests to `/api/cron/ai-summaries` and `/api/cron/social-post`. |
| `BUFFER_API_KEY` | Yes (for social media automation) | Personal API key from Buffer's [API settings](https://publish.buffer.com/settings/api). Used only by `/api/cron/social-post`, which posts daily to the Instagram and LinkedIn channels connected to that Buffer account - fully autonomous, no human review step by design. See BUSINESS.md before enabling this on a real account. |
| `SOCIAL_ADMIN_EMAILS` | Yes (for the manual "Post now" trigger) | Comma-separated allowlist of emails allowed to manually trigger a social post (Account Settings). Deliberately NOT the same as "is an org admin" - every customer becomes an org admin of their own organization on signup, which would otherwise let any customer trigger a real post on dakiyBuilds' own connected accounts. |

Supabase Edge Functions (`invite-team-member`, `delete-team-member-account`, source under `supabase/functions/`) use `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from their own Supabase-managed environment, not this app's `.env` - see Supabase's Edge Function secrets settings if those need updating.

## 👤 Author

- Github: [@Lanr3waju](https://github.com/Lanr3waju/)
- LinkedIn: [@Abass Olanrewaju](https://www.linkedin.com/in/lanr3waju/)

## 🤝 Contributing

Contributions, issues and feature requests are welcome!

Please reach out via LinkedIn [@Abass Olanrewaju](https://www.linkedin.com/in/lanr3waju/) to discuss contributions you'd like to make to the project, or if you'd like to join in on this journey.

## Show your support

Give a ⭐️ if you like this project!

## Acknowledgments and Resources used

- [daisyUI](https://daisyui.com/)
- [Supabase](https://supabase.com/)
- [Google Gemini API](https://ai.google.dev/)

## 📝 License

[MIT licensed](./LICENSE).
