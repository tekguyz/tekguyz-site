# TEKGUYZ Website Rebuild — CANONICAL BRIEF

**Status: current. Supersedes and replaces all five earlier files.** Delete these — they contain stale or withdrawn decisions:
- ~~tekguyz-design-system-v1.3.md~~ (superseded; content folded in below)
- ~~tekguyz-media-asset-manifest.md~~ (obsolete — assets are done)
- ~~tekguyz-claude-design-brief.md~~ (rewritten against the revised architecture)
- ~~tekguyz-site-architecture-ux-flow.md~~ (proposed four `/solutions/[slug]` pages — **withdrawn**)
- ~~tekguyz-rebuild-master-plan.md~~ (proposed live-iframe embed as the v1 signature — **deferred**, see §3)

Only two more documents will exist after this one: **Copy Deck v2** (all new page copy) and the **Design System** (the visual contract Claude Code reads). Nothing else. ~~Written here as *v2.0*~~ — that pinned a version to a document that did not exist yet, and it is **v2.6 as of 2026-08-28**, six revisions on. Cite the file, `docs/DESIGN.md`, never the number.

Source of truth hierarchy: **Brand Playbook v2 > this brief > Design System > Copy Deck v2.** If any two disagree, the higher one wins and the lower one gets fixed. (~~*Design System v2.0*~~ — the version pin is dropped for the reason above; the file is `docs/DESIGN.md` and its own header is the only version that counts.)

---

## 1. Current state — what's already resolved

| Item | Status |
| --- | --- |
| Icon direction | **Resolved.** `icon-master.svg` — Connected Nodes: four accent circles (top blue, right violet, bottom amber, left teal) joined by hairline connectors, no container. Diamond arrangement, floating. |
| Brand asset set | **Done**, generated from the two masters. |
| Case-study imagery | **Done**, with one open item. `field-reports-thumb.webp` (Field Photo Reports v2, 2026-09-28) cut from the app's own showcase capture. `voice-receptionist-thumb.webp` (2026-10-15) is the rebuilt AI Voice Receptionist's own showcase capture (the made-up Mangrove Air); the old "Sarah" pictures were deleted the same day. |
| Hero media | **Replaced 2026-11-11.** The hero is Missed Call Follow-Up: `missed-call-hero.webp` (1440×810, 16:9, the top of the app's own showcase capture) and, below 1024px, `missed-call-hero-mobile.webp` (960×540), set by `heroPoster` / `heroPosterMobile` in `content/work.ts`. No loop and no phone layer. From 2026-10-02 (#20) to 2026-11-11 it was Field Photo Reports with a phone capture and a 4.5 s loop; those files were deleted in #83 (refs #70). Before that, the hero was `sarah-poster.webp` (the old AI Voice Receptionist dashboard, 1600×900), deleted 2026-10-15 with the retired "Sarah" demo. (The old `sarah-demo.mp4` showed the retired phone-call simulator and was **deleted 2026-08-28**; it is not the current loop.) Hero uses its own 16:9 ratio, distinct from the 16:10 used in compact card contexts — see DESIGN.md `LiveFrame`. |
| Lead capture | **Built and live in this repo.** `app/actions/contact.ts` — Zod validation (including format checks on the optional `phone` and `website`), honeypot named `hp_confirm`, min-fill-time, parallel Resend notification + submitter confirmation via `Promise.allSettled`. **Since 2026-12-01 (#103) the email is the lead's record; nothing is sent to the CRM.** Exercised end to end against real credentials. |
| AI concierge | **Built and live in this repo.** `app/api/concierge/route.ts` — tool-calling lead capture through the same shared action, session cap, shared durable rate limit, Gemini 3.6 Flash behind `lib/concierge/llm.ts`. |
| Core SEO | **Live.** Canonicals, robots.ts, sitemap.ts, ProfessionalService JSON-LD, dynamic OG route, full favicon/manifest set. |

**One open production issue:** `lockup-master.svg` uses a `<text>` element for the wordmark, so it renders incorrectly wherever Geist isn't installed. Convert to outlined paths for the true master.

---

## 2. The governing decision

Two instructions were in tension: *keep the current visual direction, elevated* and *it must not look like my current website*. Resolution:

**Keep the brand contract. Rebuild the expression.**

Stays (real equity, also live in GBP, social, and the CRM product): the four accents and their locked mapping to Solution lines; ink-on-white with no accent ever filling a button; Geist as the single typeface (Inter dropped in DESIGN.md §2 — the two were redundant); the Connected Nodes mark; every anti-template rule from Design System v1.2 — none relaxed.

**[amended 2026-09-07] Every "eight" below and in §2/§9 is the ORIGINAL PLAN'S
count, not a current one.** The work lineup became **six** on 2026-09-04 — four
case studies, two projects. Those sentences are left standing because they are
the reasoning that produced `/work/[slug]`, and that reasoning is unchanged by
the count; only the number aged. **Read `content/work.ts` for the live set, and
never take a build count from this document.**

Changes, and this is why it won't look like today's site:

- **Type scale.** The current hero is 46px on desktop — that's a section header. Moving to fluid `clamp()` topping near 96px, tracking −0.04em, body steady at ~17px. A 5–6× hero-to-body ratio reads as confident; 2.7× reads as cautious. Single highest-impact change on the list.
- **Section architecture** — homepage resequenced (§4).
- **Depth** — eight real detail pages where today there are zero.
- **Motion** — from scattered fade-ins to one choreographed system (§6).
- **The proof mechanic** — from a decorative badge to a measured one (§3).

---

## 3. Signature: verified live status

Every agency site has a "LIVE" badge that is a graphic asserting a fact. Yours measures it.

**Mechanic.** A server component issues a HEAD request per demo URL on a 5-minute `revalidate`, rendering the actual result: `Live · checked 14 minutes ago`. Down or slow renders honestly as `Temporarily unreachable` with the link still available.

**Why it fits:** "Proof Over Claims" is a stated brand value, and this is the only version of the live-demo badge on the internet that is literally true at render time rather than asserted at design time.

**Tradeoff, stated plainly:** if a demo breaks, your homepage says so. Argument for accepting it: you learn before a prospect does, and honest failure states are more credible than a badge that lies. This is a real decision, not a free win.

**Implementation:** server-side only (never client fetches to the demo origins), `next: { revalidate: 300 }`, 8s timeout and **two attempts** per check, `Promise.allSettled` so one hang can't block the page, cached result shared across all renders in the window.

**The check must be patient, and 3s was not (fixed 2026-09-08).** Every demo is a scale-to-zero deployment, so the first request after an idle window pays a cold start the second does not — `rs-field-ops.netlify.app` answered a cold HEAD in 4.7s and the next in 0.4s. A single 3s attempt therefore called a healthy demo down for being asleep. Worse, each route freezes its own snapshot for the whole revalidate window, so home and `/work` printed different verdicts for the same demo at the same moment for the better part of an hour. Retry is immediate on purpose: the first attempt is what woke the host. The 5-minute window does not stop a wrong answer — a network probe can always be wrong — it bounds how long one survives on the page.

**What it probes.** Each entry's `url` in `content/work.ts`, so the probe follows the data and never needs its own list. As of 2026-09-29 (#13 pass 2) that is `realstone-field-ops.vercel.app` (since 2026-10-05 `field-photo-reports.vercel.app`, the made-up-name demo, tekguyz/tekguyz-one#22), `squid-ink.vercel.app`, `tekguyz-crm.vercel.app`, `tekguyz-sarah.vercel.app` (since 2026-10-15 `ai-voice-receptionist-tekguyz.vercel.app`, the made-up-name demo, tekguyz/tekguyz-one#22), and `meet4weed.vercel.app`. `rs-field-ops.netlify.app` above is the dead v1 host; the 4.7s measurement stands as history. Hosting drifts, so re-measure before trusting this list.

### The deferred embed — architected for, not built

The eventual live-iframe embed (visitor opens the real app inline) remains the endgame. Build now so it costs nothing later:

- One `<LiveFrame>` component. Per-project `embeddable: boolean` in `content/work.ts`, all `false` at launch.
- `false` renders poster + "Open it in a new tab." `true` renders click-to-activate iframe.
- When the CSP work is done per app (`frame-ancestors https://tekguyz.com`), flip a flag. No redesign, no layout change.
- Mobile stays poster-plus-link regardless of flag.

---

## 4. Information architecture

```
/                    Home
/solutions           Index — light overview, four rows
/solutions/[slug]    4 detail pages, one per Solution line
/work                Index — 4 case studies + 4 projects
/work/[slug]         8 detail pages
/process             How We Work
/contact             Contact form + FAQ + concierge
/privacy             Existing
```

**Reversed: `/solutions/[slug]` × 4, plus a lightweight `/solutions` index.** Earlier reasoning ("one page, anchor-linked, thin content doesn't justify four pages") was wrong on the decisive technical point: a `#anchor` fragment is not a separate page to a search engine — `/solutions#ai-voice-agents` and `/solutions#business-systems` are the *same URL* to Google, so all four solution keywords compete for relevance on one page instead of each ranking independently. That's the exact mechanism that already justified `/work/[slug]`; there's no principled reason it shouldn't apply here too. Each solution page also isn't as thin as it looked in isolation, once its related case study and pull-quote sit alongside it — same index-plus-detail pattern as Work, same `content/solutions.ts` single-source-of-truth logic driving both the index and the four detail pages.

**`/work/[slug]` is where the investment goes.** Eight pages of genuinely distinct content: Challenge/Approach/Outcome, the LiveFrame, the pull quote, plain-language technical approach, prev/next. Simultaneously the best SEO asset (eight pages targeting distinct problem-language queries) and the best sales asset — one link per warm lead, which speaks directly to the follow-up gap the 90-day strategy identified.

**Content model:** one typed file, `content/work.ts`, drives the index, detail pages, `generateStaticParams`, JSON-LD, OG images, and status checks. Add an entry → get a page.

**Everything clickable resolves.** Solution card → `/solutions/[slug]`. Any build card → `/work/[slug]`. Nothing dead-ends into the contact form the way today's cards do.

### Homepage sequence

1. Signature stripe
2. **Hero** — headline at full scale, subhead, dual CTA, `missed-call-hero.webp` (16:9), no loop (changed 2026-11-11; Field Photo Reports with a loop from 2026-10-02, #20; the old `sarah-demo.mp4` showed the withdrawn phone simulator and was deleted 2026-08-28 — see §1).
3. ~~**Proof line** — one sentence, no card: *Eight live builds. Open any of them right now.*~~ **Superseded twice; this row was stale until 2026-09-07.** The proof line became the three-fact proof strip on 2026-08-14, and the strip was cut on 2026-08-29. What ships now is the **fold build board** — four live builds with a measured status on each — plus one link, `See all six builds`, whose count is derived from `work.length` in `components/fold-board.tsx` and never typed. See `docs/COPY.md`, "The fold — build board caption". **A hard-typed build count does not belong in this document either**; the lineup has changed twice and a number here cannot be checked by anything.
4. **Solutions** — four cards, accent dot, one-line hook, → `/solutions/[slug]`
5. **Featured Work** — 2 case studies, alternating full-width rows, LiveFrame + pull-quote
6. **Testimonial** — see §5
7. **Process teaser** — 4 steps
8. Signature stripe → Closing CTA → dark footer

**Cut:** the Projects Teaser. Two case studies followed by three more projects is portfolio stacked on portfolio before the visitor reaches Process or the ask. `/work` holds the archive.

---

## 5. Content gaps

> **Three of these four were measured on 2026-08-12 and were already built.**
> They had been open in this section for the life of the project and were quoted
> back to the user as current blockers. Corrected below rather than deleted, so
> the failure stays visible: **this section asserted state it had not measured.**

1. ~~**The verified testimonial isn't on the site.**~~ **False — measured
   2026-08-12.** It ships in `components/testimonial.tsx`, rendered on the
   homepage (`app/page.tsx`) and on `/work/[slug]`, sourced from
   `content/process.ts`, marked up as `Review` schema, attributed "Joe M. ·
   Verified Google review" with a cross-link to the build being described. It has
   been there since the master build. **What is actually open is its mobile
   treatment** — it occupies ~500px of a 360px-wide viewport; that is a Phase 1
   density item.
2. ~~**No FAQ.**~~ **False — measured 2026-08-12.** `content/faq.ts` carries six
   items, verbatim from `docs/COPY.md`, rendered at the bottom of `/contact` and
   feeding the `FAQPage` JSON-LD from the *same strings* (SEO.md forbids a
   paraphrased second version). They cover every topic this row asked for:
   pricing, timeline, nationwide-remote, working with existing systems, what
   happens post-launch, and whether the demos are real.
3. ~~**Eight detail narratives need writing.**~~ **Resolved 2026-08-13, Build
   Phase 3.** True when written — case studies carried compressed
   Challenge/Approach/Outcome material and projects had one description line
   each. Measured in `content/work.ts` before this row was closed: **all 8
   entries carry full narrative content, none a stub.** The 4 case studies
   (`field-photo-reports`, `ai-voice-receptionist`, `bundle-builder`,
   `ai-audio-file-insights`) each carry `challenge`, `approach`, `outcome`,
   `pullQuote`, `tryIt` and `howItsBuilt`; the 4 projects (`team-performance`,
   `meeting-organizer`, `restaurant-menu`, `auto-detailer`) each carry
   `builtFor`, `summary` and `whatMadeItInteresting`.

   **[amended 2026-09-04] Six of those eight slugs no longer exist, and the
   RULE this row records is unaffected — every entry still carries full
   narrative content, which is what was being asserted.** The lineup is now 4
   case studies (`field-photo-reports`, `ai-meeting-notes`, `tekguyz-crm` —
   removed 2026-12-01, #105 — and `ai-voice-receptionist`) and 2 projects (`bundle-builder`,
   `team-performance`). `ai-audio-file-insights` → `ai-meeting-notes` is the
   same product one full rewrite later; `bundle-builder` moved tier;
   `meeting-organizer`, `restaurant-menu` and `auto-detailer` were retired.
   **[amended 2026-09-28, #13]** `bundle-builder` is removed (its store was
   cancelled), leaving 4 case studies and 1 project, `team-performance`.
   `private-meetup-app` joined as the fifth case study on 2026-09-29 (pass 2).
   All five retired slugs 308 in `next.config.ts`.
   **Read `content/work.ts` for the live set — never this paragraph.** All verbatim from
   `docs/COPY.md`; renders at `/work/[slug]`. The one copy defect found in the
   same pass — Field Photo Reports' Outcome/Pull Quote — was reworded in
   `content/work.ts` and `COPY.md` in the same commit, with **no invented
   figure**.
4. ~~**Footer location drift.**~~ **Resolved before this row was last read.**
   `docs/COPY.md:69` corrected it to "South Florida," and code agrees everywhere
   — `lib/site.ts:15`, `lib/seo.ts:85`/`:105`, `content/faq.ts:23`. No
   "Pompano Beach" string exists in the repo outside this section's own history.

---

## 6. Motion and scroll

| Layer | Tool | Scope |
| --- | --- | --- |
| Scroll reveals | IntersectionObserver + a CSS class toggle | All entrances. **Corrected** — this originally specified native `animation-timeline: view()`, which is wrong: that API scrubs with scroll position, so it reverses on scroll-up and cannot express "once". It also required `opacity:0` in static CSS, which blanked sections wherever nothing scrolled. See DESIGN.md §6. Content defaults to visible; the reveal is progressive enhancement. |
| Route transitions | View Transitions API via React `<ViewTransition>` | Page changes + shared-element morphs. |
| Everything else | Motion (formerly Framer Motion) | Only presence, gesture, layout animation. |

Native CSS now covers the whole scroll-reveal category — the 30–50KB animation library that used to be mandatory is optional in 2026, and dropping it measurably improves LCP. View Transitions degrade to an instant cut in Firefox; acceptable, no JS fallback warranted.

**Reveal contract:** trigger at 15% into viewport (not 50% — at 50% fast scrollers watch content arrive late and it reads as lag). `translateY(16px)→0` + opacity, 500ms, `cubic-bezier(0.16, 1, 0.3, 1)`, once. Grids stagger 80ms, max 4 concurrent. Alternating Featured Work rows reveal text and frame **as one unit** — one idea, not two.

**Shared-element moment:** clicking a build card morphs its poster and title into the detail page hero via matching `view-transition-name`. The visitor watches what they clicked become the page. Second-best interaction on the site, nearly free.

**No Lenis, no smooth-scroll library.** Nearly every Awwwards site uses it and it's wrong here: inertia adds perceived latency, which is exactly the friction a visitor evaluating an *operational efficiency* firm shouldn't feel. Native scroll; `scroll-behavior: smooth` for anchor jumps only.

**One pinned moment, `/process` only** — steps pin while a progress indicator advances, because Process is a genuine sequence, so scroll progress encodes real information rather than decorating. Used once, which is what makes it register. Same logic for numerals: `/process` earns 01–04 because it's ordered. Nothing else on the site gets numbers.

**Still banned** (v1.2, unchanged): parallax, gradient blobs, spinning shapes, marquees, particles, glassmorphism, cursor-followers, magnetic buttons, skeleton shimmer, uniform fade-everything-in.

**Accessibility floor:** `prefers-reduced-motion` kills every entrance, the badge pulse, and the pin (Process becomes a stacked list). Visible focus rings, skip link, keyboard-operable LiveFrame.

---

## 7. Tech stack

| | Choice |
| --- | --- |
| Framework | Next.js 16, App Router, TypeScript, static-first |
| Package manager | **Bun** (carry forward; keep `bun.lock` committed) |
| Styling | Tailwind v4, CSS-first `@theme` |
| Components | shadcn/ui, minimal set, restyled to tokens — never at defaults |
| Content | Typed TS (`content/work.ts`, `content/solutions.ts`) — not MDX, not a CMS |
| Motion | §6 |
| Forms | React Hook Form + Zod + Server Actions |
| Email | Resend → `contact@tekguyz.com` |
| CRM | None. Removed 2026-12-01 (#103): leads arrive by email only |
| AI | Gemini 3.6 Flash via the existing concierge abstraction |
| Fonts | `next/font`, self-hosted Geist only |
| Analytics | Google Analytics 4 (`G-NH1HKS344J`, tag in `app/layout.tsx`; privacy policy names it — code must match). Vercel Analytics and Speed Insights removed 2026-11-18 |

**Not adding:** Lenis, GSAP, a CMS, Three.js. **Not using 21st.dev** — it's a registry of community shadcn components, structurally a source of the exact generic patterns this design system names and bans. Fine later for CRM internals where distinctiveness doesn't matter; wrong here.

**Design skill:** `impeccable`. It replaced `frontend-design`, which was uninstalled on 2026-09-05. See `docs/agents/working-with-this-repo.md`.

### Carrying forward the existing code

- `app/actions/contact.ts` — port as *the base structure*, but the field set changes — see the confirmed CRM contract immediately below. One shared lead-capture action, called by both the form and the concierge with a different `source`. Never a second implementation.
  - **The action returns as soon as validation and the rate limit pass — not after the CRM write or either email** (2026-08-11, in response to the endpoint's own 2–5s latency and a measured 7.36s round trip when everything was awaited). The CRM write and both Resend sends run inside `after()` from `next/server`, so nothing downstream of the response can change what the visitor is told. Consequence: **the result no longer depends on Resend at all.** It used to return `{ success: false }` on a notification failure even when the CRM write had already succeeded — which, given the upsert-by-email contract above, meant a visitor told to retry was overwriting their own already-captured lead with a second, usually shorter attempt. The CRM row is the lead; email is a notification about it.
  - **Every failure inside `after()` is recorded twice, because the visitor is already gone by the time it happens**: a greppable console marker (`[LEAD-DELIVERY-FAILURE]`, carrying the email and an ISO timestamp) and the full payload persisted to Upstash via `lib/lead-archive.ts` (90-day TTL, newest-first index). No queue, no retry — after() plus one Upstash write is the whole mechanism, and the CRM write specifically is never retried, per the upsert warning above.
  - **The honeypot's silent-accept branch is now observable without becoming visible to the bot that tripped it.** `[LEAD-HONEYPOT]` logs field lengths and fill time, never the honeypot's own value (attacker-controlled text).
  - **A form-filling bot reads placeholders and page copy off the DOM and submits them as content.** Two real leads did this: one carried the `/contact` hero subhead as its message, one carried 160 characters of scraped copy as its name — which is what tripped the CRM's spam shield on genuine enquiries too. `lib/validation.ts` strips known site copy from `message` before validation (`stripUiCopy`) and rejects it outright from `name` (`personName`'s shape check) — see that file for why both live there rather than in the action.
- **Critical fix, not optional: rename the honeypot field.** The live code's Zod schema uses `website` as the honeypot key (`z.string().max(0).optional()`, must stay blank). The CRM's real, confirmed optional column is *also* called `website` — meaning a legitimate lead typing their actual business URL into a visible "Website" field would collide with the honeypot key and get **silently dropped as a suspected bot**, with no error shown to them or logged anywhere. Rename the honeypot key to something that isn't a real CRM field name (e.g. `hp_confirm` or `_gotcha`) before adding a real, visible Website input. This must happen in the same change — adding the field without the rename reintroduces the exact bug it was meant to fix.
- **SUPERSEDED 2026-12-01 (#103): the site no longer posts leads to the CRM, so the contract below is history, not a rule.** Confirmed CRM contract (from the CRM team, load-bearing until then):
  - **SUPERSEDED 2026-08-18 — the endpoint is now `POST /api/v1/triage/[organization_id]` and every request must be signed.** The URL no longer carries the secret and grants nothing on its own; authentication is an `X-TekGuyz-Signature` header holding the hex HMAC-SHA256 of the **raw request body**, keyed by `CRM_SIGNING_SECRET`. `sendToCrm` serializes the payload once and signs that exact string — a re-serialized copy 401s every time. Rotating the secret in the CRM is immediate with no grace period, and the endpoint URL does not change when it rotates. **SUPERSEDED IN PART 2026-09-14 — the signature is now timestamped.** The HMAC covers `${timestamp}.${rawBody}`, and the same timestamp (Unix seconds, digits only) travels in `X-TekGuyz-Timestamp`. The CRM refuses a body-only signature, a timestamp more than 300 seconds either side of its clock, and a signature it has already seen. Hard cutover, no dual support: the two sides deploy together. Site side shipped in `3f8dda0`, confirmed receiving leads. Full protocol: `src/lib/webhooks/signature.ts` in the CRM repo — ~~`docs/WEBHOOK_INTEGRATION.md`~~, removed from the CRM on 2026-08-19.
  - **The CORS paragraph that used to sit here was wrong about this call, and it cost a real capability.** CORS and preflight are browser mechanisms; `sendToCrm` is a server-side fetch from a Server Action, so it has no origin and never triggers a preflight. The CRM's allowed-origin list has never applied to it. That misreading is why the code carried "a custom header fails preflight" as a comment and why a signed header looked impossible from this side. A domain or hosting change does **not** break this call.
  - Required fields: `client_name`, `email`. Everything else optional.
  - **Fields that make sense for this form** (Motion A inbound intake) and should be added: `phone` (optional — a second contact channel, directly useful given the known follow-up-gap problem, validated as a plausible phone number — reasonable digit count, not just any string), `website` (optional — the lead's own business site, once the honeypot collision above is fixed, validated as a well-formed URL via Zod). **Optional does not mean unvalidated** — a blank field should be accepted, a filled one should be checked. This was a real gap: the original field addition specified these as `z.string().optional()` with no format constraint, which is why nonsense input currently passes silently. `company` and `service_category` (fed by the existing Area of Interest select) are already covered by the current build. `lead_source` stays server-set (`"Website Contact Form"` vs `"AI Concierge"`, per the existing `source` parameter) — not a user-facing field.
  - **Fields that exist in the CRM schema but do NOT belong on this form**: `physical_address`, `social_google_business`, `social_facebook`, `social_instagram`. These serve the outbound Motion B prospecting workflow (profiling a cold-outreach target business), not an inbound visitor filling out a contact form. Asking a warm inbound lead for their Google Business Profile URL is friction with no payoff here — leave these off.
  - **AI Spam Shield** silently skips the notification email for obviously synthetic test submissions (bot-pattern names/emails). Not a bug — expect it during your own testing, don't debug a "missing email" that's actually the spam shield doing its job correctly.
  - Rate limit: 30/min per org, 429 + `Retry-After` past that. Not a real constraint for a contact form; only relevant if load-testing.
  - **UPSERT BY EMAIL — PARTLY SUPERSEDED 2026-08-17, read the correction first.** The CRM stopped overwriting identity columns on a resubmission: `client_name`, `phone`, `company`, `website`, `physical_address`, `service_category` and `lead_source` are now **first-known values**, written once when the contact is created and never again by ingestion, and each enquiry gets its own immutable `lead_submissions` row. So a returning visitor's first enquiry is no longer destroyed. Still true and still load-bearing: **one lead row per email** (a resubmission returns the same `leadId`), and the reactivation-to-`NEW` behaviour. The site-side rules below are unchanged and stay — fire exactly once, never retry, never tell a visitor to try again after a write that may have landed — but the *reason* is now "no duplicate rows and no retry storms" rather than "a retry destroys data". The original 2026-08-11 text follows for the record. — A resubmission from an address already in the CRM does **not** create a second row. It overwrites `client_name`, `phone`, `company`, `website`, `physical_address`, `service_category` and `lead_source` on the existing row, and reactivates it to `NEW` if archived. A returning visitor's first enquiry is **silently destroyed, not duplicated** — which is worse than a duplicate, not better. Two consequences the site side must honour: the CRM write **fires exactly once per submission and is never retried** (a retry from stale data can overwrite a row a later submission already corrected), and the visitor is **never** told to "try again" after a write that may have landed. Confirmed live on 2026-08-11: five test submissions from one address returned the same `leadId` five times.
  - **Latency: 2–5s, by design, and it will not get faster from this side** (measured 3.8s, 5.1s, and again on 2026-08-11). The endpoint awaits its own Gemini spam-shield call (8s timeout) and its own Resend send before responding. Budget for it entirely inside `after()` — see the lead-capture rules in CLAUDE.md. Anything that awaits this endpoint before returning to the visitor has put a third party's LLM call on the critical path of the site's only conversion.
  - Responses (updated 2026-08-18): `200 {success, leadId}` · `400` invalid JSON · `400` invalid payload with field issues · **`401` for any authentication failure — unknown org id, missing header, malformed or wrong signature, and since 2026-09-14 a missing, stale or future timestamp and a replayed signature, all returning the same opaque body on purpose** · `429` rate limit + `Retry-After: 60`. The old `404` for a bad secret is gone with the old scheme. A `400` therefore means the signature was already accepted, which makes it the fastest way to prove the signing code works.
  - **The CRM enforces no length or shape on `client_name`.** 160 characters of scraped page prose is a valid name to it. The check has to live on this side; it does, in `lib/validation.ts`.
- **Grounding data, scoped deliberately** — not "everything on the site." The concierge's job is scoping + lead capture, not general customer service, so it's grounded in: all four Solutions (name, description, features), all 8 `/work` entries (name, solution line, one-line description, URL — not the full Challenge/Approach/Outcome narrative, that's too much per-request token cost for a job that doesn't need it), the FAQ (so its answers to "how much" and "do you serve outside Florida" match the site's own published answers instead of improvising something adjacent), and basic company facts (location, hours, the no-price-without-a-conversation rule). Process steps are optional context, not required. The testimonial and the full Playbook are not needed — voice comes from the system prompt's own instructions, not from injecting the brand doc wholesale.

`app/api/concierge/route.ts` — port, then **upgrade the system prompt** so responses take a blueprint shape (which solution line, what components, closest existing build) rather than open chat. Hard constraint, non-negotiable: never state or estimate a price, never commit to a timeline — route to a conversation instead. An AI improvising a number on your behalf is a real business risk.
- **Switching to Gemini touches only `lib/concierge/llm.ts`** — the route's tool round-trip shape is Anthropic Messages API, and that adapter is exactly the seam for swapping providers.
- **Fix the rate limiter.** The in-memory token bucket is per-instance on Vercel and resets on cold start — closer to decoration than protection. Generalize to `lib/rate-limit.ts` backed by Vercel KV or Upstash, used by both the concierge route and the contact action.
- **Rotate the Resend key** (exposed in plaintext). ✅ The CRM triage endpoint half of this is **done, 2026-08-18** — it now requires an HMAC-SHA256 request signature, which is stronger than the shared-secret header this line asked for, since the credential is never transmitted at all.

---

## 7b. Environment variables

`.env.local` for development, and the same set in Vercel's project settings for production:

```
RESEND_API_KEY=            # rotate the exposed one before launch
GEMINI_API_KEY=            # concierge, server-side only — never NEXT_PUBLIC_
KV_REST_API_URL=           # or UPSTASH_REDIS_REST_URL — shared rate limiter
KV_REST_API_TOKEN=         # or UPSTASH_REDIS_REST_TOKEN
```

**None of these are `NEXT_PUBLIC_`** — every one is server-only. If any ends up prefixed that way it's exposed in the browser bundle, which for `GEMINI_API_KEY` means anyone can spend your quota.

`metadataBase` uses the hardcoded production URL from the root layout, not an env var — one less thing to misconfigure per environment.

Add `.env.local` to `.gitignore` before the first commit.

---

## 8. SEO

Building on what's already live (canonicals, robots, sitemap, ProfessionalService JSON-LD, dynamic OG, favicon set):

- **Per-page OG images** via `next/og` `ImageResponse` — each `/work/[slug]` gets its own card with name, solution line, accent color. Eight distinct link previews instead of one generic image. High impact for outbound, which is your actual lead channel.
- **Every route exports full `openGraph` + `twitter` metadata**, mirroring Home's live pattern exactly. No route ships title/description only. `metadataBase` set once in root layout; pages never resolve image URLs independently.
- **Expand JSON-LD:** `Service` per Solution line (the existing `makesOffer` block is the skeleton), `Review` for the testimonial, `FAQPage`, `BreadcrumbList` on every non-home route via one shared helper — not hand-repeated per page, `SoftwareApplication` per build.
- **Real `lastModified` in sitemap.ts**, sourced from content files — currently request-time `new Date()`, valid but a weak freshness signal.
- **Delete the dead root-layout fallback description** (playbook §14 — never served, just noise).
- **Keep multi-resolution `favicon.ico`** in `app/` — currently indexed, don't regress.
- **Detail pages target problem-language queries** — "missing after hours calls contractor," "field photo verification software" — long-tail the homepage can't reach.
- **Core Web Vitals:** static generation throughout, `next/image` with explicit dimensions, self-hosted fonts with `display: swap`, no video autoload before poster paint. Target LCP under 1.5s.
- **GBP Services section** (playbook §14 item 2) — still pending, still a real ranking signal, maps 1:1 to the four Solution lines. Not a website task, but the highest-leverage open SEO item you have.

---

## 9. Build sequence

**Steps 1–6 are complete, and step 7's domain half is done.** The site is built,
audited against the approved Claude Design export, verified against live
integrations, committed, and **deployed to production**. `docs/archive/HISTORY.md` is
the running record of what each prompt covered — read that, not this list, for
current status.

**Hosting, corrected 2026-08-09 — this paragraph was wrong for four prompts and
the error propagated.** There is exactly **one** Vercel project,
**`tekguyz-site`** (team `tekguyz`; the project ID is in the gitignored
`.vercel/project.json`, and is deliberately not repeated here — this repo is
public), and it
holds **both `tekguyz.com` and `www.tekguyz.com`**. `tekguyz-website` — named in
earlier docs as the project serving the live domain — **does not exist.**
Consequently **every push to `master` auto-deploys straight to production**;
there is no preview project standing between the repo and live traffic, and
there has not been one since Prompt 4. Anything that says otherwise is stale.
*(Added 2026-09-25:* a pushed **branch** does get a preview deployment of this
same project — measured on PR #3. It never touches `tekguyz.com`. Work now
lands through PRs; the merge into `master` is the deploy.*)*

7. **Remaining before launch:** add the privacy disclosures (see Known Gaps) and
   recapture the compact-context images. *(The domain is pointed and live.)*
8. **Later:** one CSP prompt per demo app (`frame-ancestors https://tekguyz.com`),
   then flip `embeddable` flags to `true` to activate live embeds.

**The approved Claude Design export is the visual ground truth.** `TEKGUYZ
Site.dc.html` and `TEKGUYZ Components.dc.html` carry the literal values; this
document and DESIGN.md are translations of it. Where a translation disagrees
with the export, the export wins and the doc gets fixed — except on decisions
made deliberately *after* the export (Geist-only typography, the
`/solutions/[slug]` routing reversal), which this document governs.

**Deferred, deliberately, not forgotten:**
- Hero video loop (static image ships first).
- `lockup-master.svg` wordmark → outlined paths.
- Cal.com scheduling **embed** (see §10). The booking **link** shipped 2026-10-03 (#33).
- ~~GBP Services section — not a website task, but the highest-leverage open SEO item.~~ **Resolved** — live in the GBP profile; was never blocked on a website deliverable. See PLAYBOOK.md §14.

---

## 10. Open decisions

- **Verified live status** — **resolved: yes**, accepting that a broken demo shows publicly. Honest failure states beat a badge that lies, and you find out before a prospect does.
- **Testimonial attribution** — **resolved.** "Joe M. · Verified Google review," with a link to the GBP listing. Third-party verifiability carries more weight than a full name would; also cross-linked from the Team Performance project page, since that's the build he's describing.
- **Embed scope when you get there** — 4 case studies only, not all 8. Preserves the case-study/project distinction the design system deliberately protects.
- **Cal.com scheduling** — **resolved 2026-10-03 (#33): shipped as a plain link, not an embed.** One quiet text link on `/contact` and an offer in the concierge; the form stays the page's only button. The owner decided to add it before the inbound measurement below. The text that follows is the record of why it waited, and its "natural home" guess is what was built. Was: open, deferred past launch on purpose. Reasoning: the current funnel problem is follow-up on warm leads, not booking friction, and the form already routes into the CRM where that follow-up happens. Adding a second, parallel conversion path before the first one is measured risks splitting the funnel and muddying which one actually works. Ship, watch real inbound for a few weeks, then decide — and if it goes in, the natural home is `/contact` as an alternative to the form ("prefer to just grab time?"), not a replacement for it, self-hosted or theme-overridden to match the token system rather than shipping Cal's default styling.
