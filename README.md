# Logbook — Weekly Time Blocking & Self-Evaluation Dashboard

A personal productivity dashboard for planning your week hour-by-hour, tracking mood
and category time, reflecting weekly, and watching your habits and goals build up
over time. Built for a university student who wants a Google Calendar–style weekly
grid, Notion-style flexibility, TickTick-style stats, and a clean Linear-style UI —
themed around a ship's logbook / navigation instrument panel, fitting for a naval
architecture student.

Everything is stored **locally in your browser** (localStorage) — no account, no
server, no data leaves your device.

## Tech stack

- React 19 + Vite + TypeScript
- Tailwind CSS v4 (custom design tokens, no default theme)
- Zustand (state + localStorage persistence)
- Recharts (dashboard charts)
- Framer Motion (modal / toast animation)
- dayjs (dates, ISO week handling)
- lucide-react (icons)

## Getting started

```bash
npm install
npm run dev
```

Open the URL Vite prints (typically `http://localhost:5173`).

To build for production:

```bash
npm run build
npm run preview   # serve the production build locally
```

## Project structure

```
src/
  types/          TypeScript interfaces (TimeBlock, Category, Goal, Habit, ...)
  lib/             utils.ts (dates, csv, downloads), stats.ts (all derived metrics)
  data/            default categories, settings, and sample week
  store/           useStore.ts — single Zustand store, persisted to localStorage
  components/
    layout/        Navbar (week nav, quick add, theme, search, settings)
    calendar/      WeekCalendar grid, TimeBlockCard (drag+resize), BlockModal
    dashboard/      StatsOverview, CompassGauge, StatCard, Charts, Heatmap,
                    DashboardSection, StatisticsSummary
    journal/        DailyJournal (per-day notes + daily summary)
    reflection/     WeeklyReflection (9-field weekly review)
    goals/          Goals (weekly / monthly / yearly, progress bars)
    habits/         HabitTracker (checkbox grid + streaks)
    settings/       SettingsModal (categories, hours, backup), TemplatesModal
    search/         SearchModal (search by title/category/mood/date/status)
    common/         Modal, ConfirmDialog, ToastHost
  App.tsx           page composition
  index.css         design tokens (@theme) + global styles
```

## What's implemented

- Weekly calendar (Mon–Sun, configurable hour range), click-to-add, drag to move,
  drag handle to resize, duplicate, delete with 5s undo toast
- Categories with custom colors, editable in Settings
- Status (completed / in-progress / missed / cancelled) with automatic color/opacity
- Mood emoji picker per block
- Daily summary strip (hours studied/worked/exercised/rested, completion %,
  mood average, top category) inside the Daily Journal panel
- Weekly reflection (9 structured fields, autosave on blur)
- Weekly score compass gauge + stat cards (total hours, study/exercise/worship
  hours, missed %, mood, streak, free time)
- Dashboard charts: daily productivity bars, category pie, mood trend line,
  14-week activity heatmap
- All-time statistics: current/longest streak, total/monthly/weekly study hours,
  tasks completed/missed, average productivity
- Search across title, category, mood, date, week, status
- Week navigation: prev/next, jump to current week, date picker
- Templates: save current week as a reusable template, apply to any week,
  duplicate the previous week
- Goals: weekly/monthly/yearly with progress bars
- Habit tracker: checkbox grid across the visible week with streak counts
- Browser notification permission toggle (Settings) — used as the reminder
  foundation; hooking up scheduled reminders per block is a natural next step
- Theme: dark / light / system, remembered in settings
- Backup: export JSON, export CSV, export/print PDF, import JSON, reset all data
- Responsive layout down to mobile; keyboard-focus visible on inputs

## Notes on scope

A few items from the original brief were intentionally simplified so the whole
app ships as real, working code rather than stubs:

- **Rich text** in journal/notes is plain multi-line text, not a WYSIWYG editor.
- **PDF export** uses the browser's print dialog (`window.print()`) rather than
  a bundled PDF generator — reliable, no extra dependency weight.
- **Notifications** are wired up (permission request, settings toggle) but
  scheduled per-block reminders aren't implemented yet — a good follow-up.
- FullCalendar wasn't used; the weekly grid is a custom implementation so the
  interaction model (drag/resize/undo) could be tailored exactly to this app.

Everything else in the brief — the 20 feature areas — has working, connected
code behind it.
