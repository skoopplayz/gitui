# PrimerHub

PrimerHub is a GitHub-inspired full-stack web application built with Next.js, React, Prisma, PostgreSQL, Primer, and a local Ollama assistant. It includes GitHub-style repository browsing, issues, pull requests, profiles, following, starring, forks, commit history, real-time notifications via SSE, and a repository-aware AI side panel.

## Stack

- Frontend: Next.js App Router + React + `@primer/react` + Primer CSS
- Backend: Next.js Route Handlers
- Database: PostgreSQL + Prisma ORM
- Auth: JWT stored in an HTTP-only cookie
- Realtime: Server-Sent Events for notifications
- Storage: Local filesystem snapshots in `uploads/`
- AI: Local Ollama integration through `http://localhost:11434`

## Features

- User signup, login, logout, profiles, followers/following
- Repositories with public/private visibility, stars, forks, file browsing, Markdown README rendering
- Simulated Git workflows: branches, commit snapshots, pull requests, comments, merges
- Issues with comments and labels
- Live notification stream
- Ollama assistant panel for repository questions, README generation, commit suggestions, and code explanation
- Search endpoint for users and repositories
- Dark-mode-first responsive layout using Primer

## Project Structure

```text
.
├── docs/
│   └── api.md
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── api/
│   │   ├── [username]/
│   │   ├── login/
│   │   ├── new/
│   │   ├── notifications/
│   │   ├── signup/
│   │   ├── globals.css
│   │   └── layout.tsx
│   ├── components/
│   └── lib/
├── uploads/
├── .env.example
├── package.json
└── tsconfig.json
```

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment file and adjust values if needed:

```bash
cp .env.example .env
```

3. Start PostgreSQL and create a database named `primerhub`.

4. Run Prisma migrations and generate the client:

```bash
npx prisma migrate dev --name init
```

5. Seed the database:

```bash
npm run seed
```

6. Make sure Ollama is running locally:

```bash
ollama serve
ollama pull llama3
```

7. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo Accounts

- `alice@example.com` / `password123`
- `bob@example.com` / `password123`

## Ollama Request Format

The backend proxies prompts to:

- `POST http://localhost:11434/api/generate`

Example payload:

```json
{
  "model": "llama3",
  "prompt": "Explain this code:\n<code here>",
  "stream": true
}
```

The current app route uses non-streaming mode internally for simpler client handling, but the route is structured so it can be upgraded to streamed token forwarding.

## Security Notes

- Passwords are hashed with `bcryptjs`
- JWT is stored in an HTTP-only cookie
- Private repositories are hidden from non-owners
- Route handlers validate request payloads with `zod`
- Environment variables drive secrets and service endpoints

## Notes

- Branches, commits, pull requests, and merges are simulated rather than backed by a real Git server.
- File content is stored in PostgreSQL and commit snapshots are additionally persisted to `uploads/`.
- Notifications are delivered with polling-backed SSE for a lightweight local development setup.

## Useful Files

- [Prisma schema](/Users/karlmunkelwitz/chatbot-test/githubclone/prisma/schema.prisma)
- [Seed data](/Users/karlmunkelwitz/chatbot-test/githubclone/prisma/seed.ts)
- [API docs](/Users/karlmunkelwitz/chatbot-test/githubclone/docs/api.md)
