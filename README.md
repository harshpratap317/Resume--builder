# AI Resume Builder

A full-stack career toolkit: build and style resumes, generate tailored cover letters, practice interview questions, and see AI-generated industry insights.

## Features

- **Resume builder** – form or markdown editor, 8 visual styles, 8 starter templates, AI rewrite of descriptions, ATS-friendly text PDF export (Print → Save as PDF).
- **AI cover letters** – generated from your profile and a pasted job description; saved and re-openable.
- **Interview prep** – 10-question industry quiz, server-side scoring, performance charts and AI improvement tips.
- **Industry insights** – salary ranges, demand, trends and skills, refreshed weekly by a scheduled Inngest job.
- **Onboarding** – industry, experience and skills personalize every AI feature.

## Tech stack

Next.js 15 (App Router, Server Actions) · React 19 · Tailwind CSS 4 + shadcn/ui · Clerk (auth) · Prisma + PostgreSQL · Google Gemini · Inngest (cron) · Zod + React Hook Form · Recharts

## Getting started

```bash
npm install
cp .env.example .env        # fill in the values
npx prisma migrate dev      # create the database tables
npm run dev                 # http://localhost:3000
```

Required environment variables are listed in `.env.example` (Postgres URL, Gemini key, Clerk keys). Set `GEMINI_MODEL` to change the model.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (node:test) |

## Project structure

```
actions/      Server actions (resume, cover letter, interview, dashboard, user)
app/          Routes: (auth), (main)/{dashboard,resume,interview,ai-cover-letter,onboarding}
components/   UI components (shadcn/ui in components/ui)
lib/          prisma client, Gemini helper, auth helper, rate limiter, Inngest
prisma/       Schema and migrations
tests/        Unit tests
```

## Design notes

- Every server action goes through `getAuthedUser()` and validates its input on the server.
- AI actions are rate limited per user (`lib/rate-limit.js`, in-memory; use Redis/Upstash for multi-instance deployments).
- Quiz scores are computed on the server so they cannot be forged.
- Deleting a user cascades to their resume, cover letters and assessments.

## Deploying

Deploy on Vercel, set the environment variables, run `npx prisma migrate deploy`, and register `/api/inngest` with Inngest so the weekly insights job runs.

## Ideas for next steps

Multiple resumes per user, ATS keyword scoring against a job description, autosave, e2e tests.
