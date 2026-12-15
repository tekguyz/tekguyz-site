> **Retired. Not a source.** This repo is the old tekguyz.com site, replaced by [tekguyz/tekguyz-web](https://github.com/tekguyz/tekguyz-web) on 2026-12-13. It no longer serves tekguyz.com, and a push here deploys nothing. Its words, design and rules were rejected for the new site: do not copy from this repo. The facts live in tekguyz/tekguyz-one `brand/`; the site lives in tekguyz-web.

# TEKGUYZ Site — Known Gaps

Replaces `docs/STATUS.md`, retired 2026-10-01 (#5). It is a register of open
and deliberately deferred work, not an instruction set. Permanent rules live in
`CLAUDE.md`. The dated narrative of how we got here lives in
`docs/archive/HISTORY.md`, under "Moved out of docs/STATUS.md on 2026-10-01".

## How to maintain this file

**A line here must be measurable, or it does not go here.** On 2026-08-12 three
"open blockers" were measured and found already done, and had been quoted back
to the user as current state. Assert nothing you have not just measured.

- Anything intentionally deferred gets a bullet: a limitation, a missing
  check, or work scoped out on purpose, so a later session never assumes it is
  done.
- An open item is ⬜, one or two sentences, with a date. An item with no date is
  stale; re-measure it before you rely on it.
- When an item is fully resolved, move its line to `docs/archive/HISTORY.md` in
  the same session, under a dated heading. Do not leave it here struck through.
- A ✅ beside a ⬜ means partly resolved with real open scope. The ✅ half is
  context for why the ⬜ half is scoped as it is.
- Corrections belong in git history, not in the prose of this file.
- An item that was **rejected outright** is not deferred work. It goes under
  "Permanently rejected" below, which overrides any older history that reads as
  open.

## Open items

### Examples (`/examples`)

- ⬜ **Examples shipped without the nav, footer or concierge knowing them
  (2026-10-21).** The four pages are reached from `/work`, each `/solutions`
  page and the sitemap only. Open: (1) a nav or footer link is the owner's call
  and part of the rebuild (#2). (2) `content/faq.ts` does not mention them, so
  the concierge cannot point to them. (3) `impeccable` critique and polish were
  not run: the session that built them had no `impeccable` skill.

### Images and the home hero

- ⬜ **Home hero, shipped 2026-10-02 (#20); four loose ends.** The hero is Field
  Photo Reports: a 1440×810 desktop capture, a phone capture overlapping it, and
  a 4.5 s loop from `tools/capture` (`components/hero-media.tsx`). The old voice
  poster and its two defects are gone from the hero. Open: (1) the hero source is
  1440 wide, so above 1440px it upscales; D-07 and D-08 (hero legibility at
  desktop-narrow) were not re-measured on the new picture. (2) The loop hard-cuts
  from its last frame to its first. (3) The featured band lower on the home page
  also leads with Field Photo Reports; the owner decides whether to swap one.
  (4) Done 2026-10-15: `sarah-poster.webp` and `sarah-poster-mobile.webp` are
  deleted with the retired "Sarah" demo (tekguyz/tekguyz-one#22).
- ✅ **The voice poster no longer shows the client's name.** Fixed 2026-10-15
  (tekguyz/tekguyz-one#22, tekguyz/ai-voice-receptionist#10): the voice page now
  links the rebuilt demo, `ai-voice-receptionist-tekguyz.vercel.app`, which
  plays the made-up Mangrove Air. `voice-receptionist-thumb.webp` is its own
  Sample Call capture. The three `sarah-*` pictures are deleted.
- ✅ **The Field Photo Reports poster no longer shows the client's logo.** Fixed
  2026-10-05 (tekguyz/tekguyz-one#22): the thumb, hero, phone and loop are
  retaken from the made-up-name demo, `field-photo-reports.vercel.app`
  (Seagrape Stone Co.). "StoneApp" stays: it is the trade's job software, not
  the client's name.
- ⬜ **`meetup-thumb.webp` shows meetups dated Oct 1 to 4**, so it reads stale
  within days. The capture set's map and meetup pictures are phone-shaped and
  would crop to a fragment in a 16:10 slot. Fix: seed the demo with relative
  dates, then retake. 2026-10-01.
- ⬜ **Capture-set files not used yet:** every video except Field Photo Reports'
  (used in the home hero since 2026-10-02), the other phone pictures and the
  extra desktop pictures. They wait on the gallery (#11). Only files the site
  uses are in the repo; the source folder is outside git. 2026-10-01.

### Links and copy

- ⬜ **`/privacy` was reviewed by its owner, not by a lawyer.** Closed 2026-08-29
  as a self-review against the CCPA thresholds. Re-open if that matters.

### Docs and design

- ⬜ **DESIGN.md §0, §2 and §3 still read in the old single voice** (the
  mandate, icon policy, type and layout). §4, §5, §7 and §9 were converted. The
  colour tokens are machine-checked by `check:design`; what is open here is
  prose voice, nothing numeric. The contrast ratios in §1 are still not checked:
  a hex value cannot drift, a claim about its ratio can. 2026-08-29.
- ⬜ **Concierge UX/UI redo, beyond what shipped.** D-04 geometry, panel
  presence motion, the reply-length and routing prompt, and the header role
  avatar are done. The rest is a design question nobody has asked yet, not a
  defect list. `concierge.tsx` structure is the refactor below. 2026-08-29.
- ⬜ **Refactor (Build Phase 5).** Not "split the big files". Re-measured
  2026-09-04: `components/concierge/concierge.tsx` 787 lines,
  `components/contact-form.tsx` 516, `app/actions/contact.ts` 463. What is left
  is repetition and coupling, not size. Last in the queue.
- ⬜ **One rule is waiting for the owner's call.** *"Build the current unit in
  isolation. When a feature's design depends on a second consumer that does not
  exist yet, build the current consumer as its own unit first."* It sits in
  `docs/_archive/claude-ai-projects/project-instructions-site.md` in the
  tekguyz-one repo. It is not in `CLAUDE.md` because this repo never carried it.
  2026-09-21.

### Deferred on purpose (post-launch)

Hero video loop (needs a new recording) · live iframe embeds (needs
`frame-ancestors` CSP per demo app) · Cal.com **embed** (the plain booking link shipped 2026-10-03, #33) ·
Terms of Service (no checkout or accounts to need one) · `/privacy` ships zero
scroll reveals (arguably correct) · `lockup-master.svg` wordmark is still a
`<text>` element (matters only if the SVG goes to an external vendor).

## Permanently rejected — never re-list

Decided 2026-08-12 unless dated otherwise. `CLAUDE.md` points here; this list and its reasoning are the one copy.

- **Transient launcher overlap of a secondary link is not a defect.** The 44
  pairs above 25% coverage are closed, unfixed, by decision. Primary-CTA overlaps
  stay at 0, and that is the criterion that stands. This consumed six commits.
- **The concierge disclaimer is deleted**, not replaced. "A starting sketch, not
  a quote." is gone from the panel, and the bordered footer strip unmounts
  entirely at cap-reached rather than shipping an empty 33px rule.
- **Modals and sheets are accepted.** The concierge sheet is `aria-modal` with a
  focus trap below `(max-height: 560px)`, and the nav drawer exists. An older
  "no modals or popups anywhere" described an intent the code never matched.
- **The density GAP half is closed as rejected.** `--gap-group`'s 56px ≥1024
  step was measured against both remaining candidates and makes each worse:
  `case-study-row`'s text column is already 205px taller than its media column
  at 1024px, its worst width, and 56px takes that to 237px; `project-card` grows
  19% at 1440px for no content gained. Both files' gaps stay hand-picked, outside
  the token system. The 18/14 vs 24/24 disagreement between them is deliberate:
  two card tiers at different weights. **`footer-dark.tsx` and
  `faq-accordion.tsx` are permanently out of density scope.** Their spacing is
  44px tap-target arithmetic, not density, and reopening it would put the tap
  policy at risk to buy nothing (DESIGN.md §8.0). **Requeue only on a new
  measurement. Name what changed. Re-deriving these numbers is not new
  information.** The padding half shipped: `--pad-card` is used by
  `project-card.tsx`, `fold-board.tsx` and `contact-form.tsx`, and
  `--pad-container` keeps its one consumer, `testimonial.tsx`.
- **Footer location is "South Florida"** everywhere, in code and in `docs/COPY.md`.
- **There is deliberately no STATUS file.** Open work is this file, rules are in `CLAUDE.md`, dated history is `docs/archive/HISTORY.md`. One status file that did all three is what made the old one 971 lines. Do not create one.
- **GBP Services is not a website task** and never was.
- **Seeding the GBP Q&A is not possible** (rejected 2026-08-22). Google shut the
  API on 2025-11-03. See PLAYBOOK §14 item 4.
