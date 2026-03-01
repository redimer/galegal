# Contract Intake & Diff (MVP V0)

Runnable MVP for internal contract intake, automated diff/findings, manager triage, and reviewer workflow.

## Stack
- Next.js 14 + TypeScript + App Router
- Prisma + Postgres
- NextAuth (Credentials for dev, optional Google OAuth)
- Local file storage at `/data/uploads` (S3 toggle placeholder)
- Text extraction via `pdf-parse` + `mammoth`
- Worker polling submitted cases for extraction/diff/findings

## Quickstart (one command)
```bash
docker compose up --build
```

App: http://localhost:3000

## Seeded users
- seller1@example.com / devpass
- manager1@example.com / devpass
- reviewer1@example.com / devpass

## Local without Docker
```bash
npm install
cp .env.example .env
npm run db:push
npm run seed
npm run dev
# in second terminal
npm run worker
```

## Implemented MVP features
- Seller intake form with contract/DPA upload
- Worker pipeline: extract text, normalize, keyword policy matcher, findings with excerpts + policy link
- Manager queue with priority and assignment
- Reviewer case workspace with comments, addressed toggle, status changes, markdown export
- Role-aware access checks and audit logs for key actions
- Standards read-only page (seeded templates with version)

## V1 notes
- Add clause-level semantic diff and redline generation
- Add embeddings/retrieval for policy matching
- Add robust queue table with retries/backoff and observability
