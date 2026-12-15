> **Retired. Not a source.** This repo is the old tekguyz.com site, replaced by [tekguyz/tekguyz-web](https://github.com/tekguyz/tekguyz-web) on 2026-12-13. It no longer serves tekguyz.com, and a push here deploys nothing. Its words, design and rules were rejected for the new site: do not copy from this repo. The facts live in tekguyz/tekguyz-one `brand/`; the site lives in tekguyz-web.

# TEKGUYZ Website — Project Instructions

## What this is

The tekguyz.com site. `https://tekguyz.com` serves this build until the tekguyz-web cutover; new site work goes to tekguyz-web. TEKGUYZ builds custom software systems, AI assistants, and automated workflows that solve real problems for small and medium businesses (the source for that line is tekguyz-one brand/playbook.md § 1).

Stack: Next.js 16 App Router · TypeScript · Tailwind v4 (CSS-first `@theme`) · Bun · Motion · React Hook Form + Zod · Resend · Gemini (model set in `lib/concierge/llm.ts`) · Upstash · Vercel. **Bookings use Cal.com** (`site.bookingUrl`, one source): never Calendly or another scheduler; a plain link, no embed. Package manager is **Bun**: `bun install` / `bun add`, keep `bun.lock` committed, never npm or pnpm.

## Commands

`bun run build` (its `prebuild` runs `bun run test:unit` and the guards) · `bun run typecheck` · `bun run lint` · `bun run test:unit` · `bun run check:claude` · `bun run check:design` · `bun run check:media` · `bun run audit:mobile <phase>`.

## Push is live

**Merging into `master` is the production deploy.** Every merge or push to `master` auto-deploys `tekguyz.com`; a branch push builds a Vercel **preview deployment** of the same project and leaves `tekguyz.com` untouched. Work lands through a PR against `master`. Never push straight to `master` unless the user asks for exactly that.

**After any push, confirm it**: `git log origin/master`, or `vercel ls`. A denied push is not a push that didn't happen. Measure it; never infer it from the command's output.

**Hosting topology is external state that drifts without touching the repo, so re-measure it and never cite a doc for it.** Branch commands, preview behaviour, the CORS myth, the Vercel CLI and the visual-verification rules: `docs/agents/verification.md`.

## Which skill, when

Skills do not load themselves. Invoke the one that matches **before** starting, and say which one you're using.

| Situation | Skill |
| --- | --- |
| Deciding how something **looks or feels** — layout, motion, type, density, a component's treatment | `impeccable` |
| **Inventing** behavior that isn't already specified in `docs/DESIGN.md` | `superpowers:brainstorming` **first**, then build it |
| A bug, a test failure, anything behaving unexpectedly | `superpowers:systematic-debugging` |
| Before a push, or after a batch of edits | `/code-review` |
| Implementing a decision that is already written down | none — just build it |
| **Critiquing or polishing UI that already exists** — hierarchy, spacing, alignment, contrast, motion, empty and error states | `impeccable` — `/impeccable critique <file>` before finalizing, `/impeccable polish` after |
| Reviewing React/Next performance, or Web Interface Guidelines compliance | `vercel-react-best-practices` · `web-design-guidelines` |

**The user is not a designer and cannot brief you in design vocabulary. Do not ask them to.** Bring options they can react to.

**`impeccable` costs 165 KB to boot here**: invoke it for real UI work, never to answer a question. **Never let it write a root `DESIGN.md` here.** Reasons: `docs/agents/working-with-this-repo.md`.

## Reading the docs — don't read them all

**Default: read nothing from `docs/` and start work.** The rules below plus the code are enough for most tasks. Which doc answers which need: the table in `docs/agents/working-with-this-repo.md`.

Authority: **CANONICAL > DESIGN > COPY > SEO.** The higher wins and the lower gets fixed; never silently pick one. `TOKENS.md` is DESIGN.md's measured half, not a new authority; **never copy a token value back into DESIGN.md.**

**A doc is not a measurement.** Before telling the user the state of anything, check the code, the repo, or the API, not a doc, and not this file.

## Path-scoped rules

Each `.claude/rules/` file loads only when a file matching its `paths:` is read, so it costs nothing until it matters. **None is optional when you are in that part of the tree.**

- `.claude/rules/cascade.md` — cascade & reconciliation; the mechanism *is* the rule
- `.claude/rules/components.md` — accents, marks, `LiveFrame`, banned motion, content model
- `.claude/rules/lead-capture.md` — honeypot, validation, email delivery, focus
- `.claude/rules/tooling.md` — build guards, lint, `audit-mobile`, `.vercelignore`

## Hard rules

These stay here because a path-scoped file does not load when they matter. Each of these cost a real bug to learn. The incident that produced one is in `docs/archive/HISTORY.md`: go read it there before deciding a rule doesn't apply to your case.

- **Never invent metrics, statistics, timelines, client names, or prices.** Copy is final. `[NEEDS REAL DATA]` markers are never filled and never rendered.
- **A copy gap gets flagged, never invented — but the user has since said: write the copy.** Draft it from the brand voice in tekguyz-one brand/playbook.md and **tell them what you added**. Reserve `[NEEDS COPY: <slot>]` for a slot you cannot fill without inventing a fact. Never ships as final.
- **Candidates are transcribed, never regenerated**, and collision-checked against `docs/COPY.md`.
- **A partially resolved finding is never summarised as resolved.** Every summary carries the qualifier, or the finding splits into two IDs.
- **Secrets from env vars only, never inlined, never logged. Never construct a client with a secret at module scope** — `new Resend(undefined)` throws and broke the build. Build must pass with zero secrets present.
- **The honeypot is `hp_confirm`, never `website`**, and never `.max(0)`.
- **One shared lead-capture action (`app/actions/contact.ts`)**, used by both the form and the concierge with a different `source`. Never a second implementation.
- **Never add `physical_address` or the `social_*` fields to the contact form.**
- **The concierge never states or estimates a price**, never commits to a timeline, and never prints a raw route path or internal label as visible text.
- **A lead's record is the Resend email to the founder's inbox; nothing is sent to a CRM**. A failed email is still archived through `lib/lead-archive.ts`.
- **No lamp ever fills a button** — a primary CTA is always the opposite ground (ink on paper, paper on ink). No 5th accent. Mapping lives only in `config/solutions.ts`.
- **Banned motion:** parallax, gradient blobs, spinning shapes, marquees, particles, glassmorphism, cursor-followers, magnetic buttons, skeleton shimmer, smooth-scroll libraries. It rejects one aesthetic, not motion itself. Under Seam: one moment per page, nothing else moves on its own.
- **`scripts/audit-mobile.ts` does not run under Bun, ever.** Use `bun run audit:mobile <phase>`.

Mechanism, incident and full text for every rule above: the matching `.claude/rules/` file.

**Decided, do not reopen:** the list and the reasoning for each are in `docs/KNOWN_GAPS.md` § Permanently rejected. Never raise an item from it as a finding.

## Definition of done

Acceptance criteria — not a checklist to narrate:

- `bun run build` passes with zero type errors, and passes with **no secrets in the environment**.
- Every touched route renders with both Seam grounds (ink and paper) and reads on each: a button is always the opposite ground, never a lamp. There is no dark mode and no theme toggle (`docs/TOKENS.md`).
- Keyboard reaches every interactive element with a visible focus ring.
- `prefers-reduced-motion` leaves no entrance, pulse, pin, or shimmer running, and hides nothing.
- No hydration warnings.
- Report what you did **not** finish. Never describe unfinished work as complete.

## Working notes

- A decision only exists once it’s in `CLAUDE.md`, `docs/KNOWN_GAPS.md` or committed code. Chat is one `/clear` from gone.
- Never assume a prior instruction landed — check `git status`, `git diff`, or read the file.
- When an attached file path points into another project, that file is the scope. Don't go exploring the surrounding repo.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Status work

- Run the global `status-sync` skill. Then run `bun run check:claude`, `bun run check:design` and `bun run check:media`. `check:media` warns instead of failing, so read its lines. A green exit code is not a pass.
- If a guard reports doc drift, name it and run the `doc-audit` skill. Do not repair docs during a status sync.
- Never open `docs/DESIGN.md` (about 39,700 tokens), `docs/COPY.md`, `docs/CANONICAL.md` or `docs/archive/*` for a status sync.
- For what production serves, use the `vercel` CLI (`vercel ls --project tekguyz-site`, `vercel inspect https://tekguyz.com`). Never cite a doc for hosting or deploy state. Do not suggest the Vercel MCP plugin.
