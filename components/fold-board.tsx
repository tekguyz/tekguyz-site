import Link from 'next/link';
import { site } from '@/lib/site';
import { buildCountWord } from '@/content/work';

/**
 * The homepage fold's caption row, under the four Solution blocks: "See all …
 * builds" and the location. The Google review link left with the testimonial
 * (tekguyz/tekguyz-one#286).
 *
 * Until 2026-11-21 it sat under four build rows (one build per Solution). The
 * founder removed them: right after the four Solution blocks they read as the
 * same four twice, and the "Two we're proud of" band below is already the
 * sneak peek of the work. /work carries the rest.
 */
export function FoldLinks() {
  return (
    <div className="tg-container">
      <div className="flex flex-wrap items-center gap-x-12 gap-y-4">
        <Link
          href="/work"
          className="tap-44 text-[length:var(--text-body)] font-bold underline decoration-2 underline-offset-[6px]"
        >
          See all {buildCountWord} builds
        </Link>
        <span className="text-secondary text-[length:var(--text-sm)] leading-[1.55]">
          {site.locationLong}
        </span>
      </div>
    </div>
  );
}
