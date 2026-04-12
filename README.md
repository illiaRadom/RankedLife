# Rank Up Your Life (Next.js PWA MVP)

A mobile-first productivity and discipline app with account-based architecture, Supabase auth/data integration, onboarding, streaks, tasks, recurring tasks, weekly plans, and multilingual UI (EN/RU/CS).

## Tech

- Next.js 14 (App Router)
- TypeScript
- Supabase JS v2

## Project structure

```text
app/
  api/cron/generate-recurring/route.ts
  auth/page.tsx
  onboarding/page.tsx
  dashboard/page.tsx
  weekly-plan/page.tsx
  profile/page.tsx
  settings/page.tsx
  globals.css
  layout.tsx
  page.tsx
components/
  BottomNav.tsx
  LanguageSwitcher.tsx
  MobileShell.tsx
  StatCard.tsx
  TaskForm.tsx
  TaskItem.tsx
contexts/
  AuthContext.tsx
  I18nContext.tsx
hooks/
  useAuth.ts
lib/
  supabase.ts
services/
  accountService.ts
  authService.ts
  recurringTaskService.ts
  streakService.ts
  taskService.ts
  translationService.ts
  weeklyPlanService.ts
translations/
  index.ts
types/
  db.ts
utils/
  date.ts
.env.example
README.md
```

## Environment variables

Use these exact values:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://ihzmkiukmfnbpuuthqva.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_ZL05hLMh0dgJ007xptZ0zw_TgFFJzYL
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy env file:
   ```bash
   cp .env.example .env.local
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
4. Build production:
   ```bash
   npm run build
   npm run start
   ```

## Supabase connection details

- Connection is initialized in `lib/supabase.ts` using `createClient(url, anonKey)`.
- Auth uses email/password (`authService.ts`): sign up, sign in, sign out.
- Session persistence is enabled (`persistSession`, `autoRefreshToken`, `detectSessionInUrl`).
- Account-based architecture:
  - Fetch `account_id` from `account_members` in `accountService.ts`.
  - Main queries always filter by `account_id` (`tasks`, `weekly_plans`, `daily_stats`, `recurring_tasks`).
  - `user_id` is kept as actor/owner metadata.
- RLS compatibility:
  - Every update/query includes ownership filters (`account_id`, `user_id`, or profile id).
  - No service role key is used from client.

## Implemented flows

- Auth screen (sign in/sign up)
- Protected navigation (redirect unauthenticated users)
- Onboarding when profile goal is missing
- Dashboard:
  - date, streak, progress, completion %, selected goal
  - quick add task
  - task list with success/partial/fail badges
  - language switcher + recommendations block
- Weekly plan editor
- Profile and settings screens
- Recurring task generation (manual + API endpoint)
- Streak and daily stats updates

## Manual steps (if DB policies/triggers differ)

If your Supabase project does not auto-create linked records on signup, add triggers/policies for:

- `profiles`
- `accounts` (solo)
- `account_members`
- `account_stats`
- `user_stats`
- `ui_preferences`
- `notification_settings`

The app includes safe client-side defaults for profile/stats display while keeping account-based query shape.

## GitHub publish

If you do not see files on GitHub, ensure your branch is pushed:

```bash
git push -u origin chatgpt
```

Then open a pull request from `chatgpt` to `main`.

