---
paths:
  - "app/actions/contact.ts"
  - "lib/validation.ts"
  - "lib/validation.test.ts"
  - "components/contact-form.tsx"
  - "components/concierge/**"
  - "app/api/**"
---

# Lead capture

Moved out of `CLAUDE.md` on 2026-09-21 (Job 4). Text is unchanged. The
never-do and secrets bullets in this section are ALSO stated in `CLAUDE.md`,
on purpose — a path-scoped file does not load when it matters.

- **The honeypot is `hp_confirm`, never `website`** (a real form field — the collision silently dropped leads), and never `.max(0)` (that makes the silent-accept path unreachable and tells bots they were caught).
- **Optional fields are not unvalidated.** Blank is fine; a filled value is checked. Rules live in `lib/validation.ts`, shared by the client and server schemas so they cannot drift. **Test-covered** — `lib/validation.test.ts`, `bun run test:unit` (121 cases across 7 files, ~2s), and **wired into `prebuild` on 2026-08-12, so a broken rule fails the build.**
- **The phone typing cap counts digits, never characters.** `capPhoneDigits` caps at 15 **digits** because that is what `isPlausiblePhone` measures; formatting is unlimited. `maxLength={15}` is the same bug as a 10-digit cap — `+44 20 7123 4567` is a valid 13-digit number and 16 characters.
- One shared lead-capture action (`app/actions/contact.ts`), called by both the form and the concierge with a different `source`. Never a second implementation.
- **Submitting the form moves focus to the success element, and that is the announcement mechanism.** A submit unmounts the form, so the focused button goes with it and focus falls to `<body>` — from which the next stop is the first FAQ trigger, far below a message the visitor never sees. `role="status"` is not enough on its own: the region and its content mount in the same commit, and a live region announces *changes* to a region that already existed. So the success block is `tabIndex={-1}` and gets `.focus()`; the scroll into view is a side effect, not the fix.
- **The email is the record** (founder, 2026-11-28, #103). The action sends the lead to `site.formDeliveryEmail` and a confirmation to the sender, both through Resend inside `after()`. It posts the lead nowhere else: the CRM webhook, `CRM_TRIAGE_ENDPOINT` and `CRM_SIGNING_SECRET` are gone. **A failed email is still archived** (`lib/lead-archive.ts`, stages `notify` and `confirm`), with the greppable `[LEAD-DELIVERY-FAILURE]` marker, so a lead the visitor was told went through is never lost. Pinned by `app/actions/contact.test.ts`.
- Never add `physical_address` or the `social_*` fields to the contact form — those serve outbound prospecting, not inbound intake.
- The concierge never states or estimates a price, never commits to a timeline, and never prints a raw route path or internal label as visible text.
- Secrets from env vars only, never inlined, never logged. **Never construct a client with a secret at module scope** — `new Resend(undefined)` throws on construction and broke the build. Build must pass with zero secrets present.
