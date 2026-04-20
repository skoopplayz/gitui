# VibeCode

A Lovable-inspired AI vibe coding workspace built with:

- Next.js App Router
- Vercel-ready deployment setup
- Groq via the Vercel AI SDK provider
- Google login with Auth.js

## Features

- Cinematic Lovable-style hero and builder shell
- Replit-style workspace with projects, files, editor, preview, and runbook panes
- Prompt-to-plan AI generation flow
- Local workspace persistence in the browser
- Google sign-in screen and Auth.js route setup
- Vercel-friendly architecture with App Router routes

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.example .env.local
```

3. Fill in:

- `AUTH_SECRET`
- `AUTH_GOOGLE_ID`
- `AUTH_GOOGLE_SECRET`
- `GROQ_API_KEY`

4. Run locally:

```bash
npm run dev
```

5. Deploy to Vercel:

```bash
vercel
```

## Notes

- Auth uses JWT sessions, so no database is required for sign-in.
- Project data is stored in `localStorage` by default for a frictionless Vercel deployment.
- If you want shared persistence next, add Neon, Supabase, or another serverless database.
