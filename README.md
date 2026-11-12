# Build CV

Free CV builder and CV fixer for buildcvonline.com.

- **Build my CV**: a six-step builder with a live preview, 8 templates, suggested wording and a transparent score.
- **Fix my CV**: upload a PDF or Word CV, get it scored, review a suggested rewrite change by change, optionally
  tailor it to a job advert, then finish in the builder.
- Downloads as PDF, Word and plain text. No paywall, no watermark, no account needed.

## Status

| Milestone | State |
| --- | --- |
| 1. Scaffold, design system, landing page | Done |
| 2. Builder, templates, PDF/Word/text export | Done |
| 3. Accounts, dashboard, cloud storage, database | **Not started.** Needs a database URL and auth credentials (see Manual steps) |
| 4. Upload, parse, score, rewrite, tailor | Done for guests. Verified in basic (no-key) mode only; the AI path has not been run against the live API yet |
| 5. Examples, advice, static pages, SEO | Done, except Open Graph images |
| 6. Security hardening, deployment | Partly done (see Security). Outstanding: CSP, bot check, admin page, Docker build verification |

Because milestone 3 is not built, there is currently no sign-in, saved CVs, version history, admin page or Prisma
schema. Guest mode is complete: CVs are stored in the visitor's browser.

## Setup

Requires Node 20 or later.

```bash
npm install
npx playwright install chromium   # browser used for PDF export and end-to-end tests
cp .env.example .env.local        # optional; the app runs with no keys set
npm run dev                       # http://localhost:3000
```

With no `ANTHROPIC_API_KEY`, Fix my CV runs in **basic mode**: a rule-based reader and rewriter. Set the key to
enable AI reading (including scanned PDFs), rewriting and tailoring.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types, then `tsc --noEmit` |
| `npm test` | Jest unit and component tests |
| `npm run test:e2e` | Playwright smoke tests of both main flows (builds and starts the app on port 3100) |
| `npm run format` | Prettier |

## Environment variables

See `.env.example` for the full list with comments. The important ones:

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, structured data | `https://buildcvonline.com` |
| `ANTHROPIC_API_KEY` | Enables AI features. Server-side only | unset (basic mode) |
| `AI_MODEL_PARSE` | Model that reads uploaded CVs | `claude-haiku-5-5` |
| `AI_MODEL_REWRITE`, `AI_MODEL_TAILOR` | Models that rewrite and tailor | `claude-sonnet-5-5` |
| `AI_EFFORT_REWRITE` | `low`, `medium` or `high` | `medium` |
| `AI_DAILY_LIMIT` | AI requests per visitor per day | `8` |
| `QUOTA_SALT` | Salt for hashing visitor IPs in the daily limit | `buildcv` (change it) |
| `CHROMIUM_EXECUTABLE_PATH` | Custom Chromium for PDF export | unset |

## Project layout

```
content/            Markdown: advice articles and static pages
prompts/            Versioned AI system prompts (see prompts/README.md)
e2e/                Playwright tests
src/app/            Routes: pages and API handlers
src/components/     ui, site, home, builder, fix, templates
src/content/        Typed content: example CVs, suggestions, FAQ
src/lib/cv/         The CV schema every feature reads and writes
src/lib/scoring/    The transparent 100-point checklist
src/lib/export/     HTML, PDF, DOCX and TXT renderers
src/lib/fix/        Upload checks, text extraction, basic parser, guard, diff, keywords
src/lib/builder/    Builder state and browser storage
src/server/         Services, AI client, quota, HTTP helpers (no business logic in components)
```

## API

All bodies are JSON unless noted, validated with Zod. Errors are `{ "error": string, "details"?: [...] }`.

| Route | Body | Response |
| --- | --- | --- |
| `POST /api/export/{pdf\|docx\|txt}` | `{ cv, settings }` | The file, as an attachment |
| `POST /api/fix/parse` | multipart form, field `file` (PDF or DOCX, max 5 MB) | `{ cv, score, mode, fileChecks, languageIssues, notices, filename }` |
| `POST /api/fix/rewrite` | `{ cv }` | Newline-delimited JSON stream: `status`, `change`, `note`, then `done` or `error` |
| `POST /api/fix/tailor` | `{ cv, jobAdvert }` | `{ mode, gap, changes, advice, notices }` |

Status codes: `400` bad file or JSON, `413` too large, `422` validation failed or unreadable file, `429` daily AI
limit reached, `5xx` server or AI provider failure.

Not built yet (milestone 3): auth, CV CRUD, signed upload URLs, account deletion, health check.

## How the pieces work

**Templates and PDF.** Each template is a React component styled by `templates.css`, where every size is a multiple
of one unit that scales with the container. The same markup is the thumbnail, the live preview and the PDF source,
so the download matches the preview. PDFs are printed by headless Chromium with JavaScript disabled and all network
requests blocked.

**Score.** `src/lib/scoring` awards every point from an explicit rule and returns a plain-language finding for each.
No AI is involved, so a CV always gets the same score.

**Fix my CV.** The upload is validated by its bytes, text is extracted (PDF.js for PDF, mammoth for Word), then
structured by the AI or, without a key or allowance, by a rule-based parser. Scanned PDFs with no text layer are
sent to the AI as a document when a key is configured, and otherwise refused with an explanation. Guest uploads are
processed in memory and not stored.

**Never inventing facts.** Three layers: the prompts forbid it; only the profile and bullet text can be changed, so
employers, titles and dates are out of reach; and `src/lib/fix/guard.ts` discards any rewrite containing a number
that is not in the source text. Missing figures become highlighted `[add number]` placeholders.

## Security

Done:

- Upload type checked by magic bytes; 5 MB cap; zip-bomb and macro checks on Word files; file names sanitised;
  nothing uploaded is executed.
- CV and job-advert text is treated as untrusted in every prompt, wrapped in random-id delimiters, and all model
  output is schema-constrained and re-validated.
- Zod validation and body-size caps on every API route.
- Photos must be inline data URLs, so rendering a CV can never make the server fetch a remote address.
- Daily AI allowance per visitor, keyed by a salted hash of the IP address.
- HSTS, `nosniff`, frame denial, referrer and permissions policies.
- Logs record event types, timings and token counts, never CV contents.

Outstanding (milestone 6): Content-Security-Policy, bot check (Turnstile) on guest AI use, general request rate
limiting, CSRF protection for the authenticated routes that milestone 3 adds, a database-backed quota store (the
current one is in memory, so it resets on restart and is per server instance).

## Deploying

**Vercel.** Import the repository, set the environment variables, deploy. PDF export uses `@sparticuz/chromium`
automatically there. This path has not been exercised yet; the PDF route may need its memory raised to 1024 MB.

**Docker.** `docker build -t buildcv . && docker run -p 3000:3000 --env-file .env.local buildcv`. The Dockerfile
has not been built yet, because Docker was not available on the development machine.

## Manual steps for the owner

1. **Anthropic API key**: create at console.anthropic.com, set a monthly spend limit, add as `ANTHROPIC_API_KEY`.
2. **Database** (for milestone 3): a PostgreSQL database, for example Neon's free tier; provide `DATABASE_URL`.
3. **Google sign-in** (milestone 3): an OAuth client in Google Cloud Console.
4. **Email sender** (milestone 3): for sign-in links, for example Resend.
5. **File storage** (milestone 3): a private Cloudflare R2 or S3 bucket and access keys.
6. **Hosting**: a Vercel project or a Docker host.
7. **Domain**: point buildcvonline.com at the host (on Vercel: add the domain, then set the A/CNAME records it shows).
8. **Legal pages**: fill in the operator name, address and governing law in `content/pages/privacy.md` and
   `terms.md`, and have both reviewed. They are drafts.
9. **Contact address**: create the mailbox in `NEXT_PUBLIC_CONTACT_EMAIL`.
10. Set a random `QUOTA_SALT`.

## Running costs (estimate)

AI cost per complete Fix my CV session (read, rewrite, tailor) is roughly **$0.05 to $0.07** with the default
models, using list prices of $0.10/$0.50 per million tokens for Haiku 5.5 and $2/$10 for Sonnet 5.5 and assuming a
two-page CV. Building and downloading cost nothing in AI. These figures are estimates and have not been measured on
real traffic; the server logs token counts per call so they can be checked.

| Traffic | Fix sessions a month | AI | Hosting, database, storage | Total |
| --- | --- | --- | --- | --- |
| Low | 1,000 | $50 to $70 | $0 to $25 | about $50 to $95 |
| Medium | 10,000 | $500 to $700 | $40 to $80 | about $550 to $800 |
| High | 100,000 | $5,000 to $7,000 | $150 to $400 | about $5,000 to $7,500 |

Hosting figures are rough and should be checked against current provider pricing. The main levers on AI cost are
`AI_DAILY_LIMIT`, `AI_MODEL_REWRITE` (Haiku for rewriting would cut the AI line by roughly 90%, at lower quality)
and `AI_EFFORT_REWRITE`.

## Deviations from the original brief

- **shadcn/ui**: components are hand-written in the same style instead of generated by the shadcn CLI.
- **OCR**: scanned PDFs go to the AI model as a document instead of through a separate OCR engine.
- **Uploads**: guest uploads are processed in memory instead of being stored, so there is nothing to delete later.
- **Dark mode**: not implemented (it was optional).
- **Skills**: `resume-quantifier`, `resume-formatter` and `javascript-typescript-jest` were not installed, so their
  rules are not reflected beyond what the other resume skills cover.
