# sandybpatterson.github.io — Site Handoff
### For Claude: Read this first before doing anything else.

---

## Git Workflow

**Push directly to `main`.** This is a one-person site with no review
process — Sandy previews changes by looking at the live GitHub Pages site,
so a change sitting on an unmerged feature branch is invisible to them. Don't
open a PR or leave work on a branch unless they explicitly ask for one.

---

## What This Repo Is

Sandy B. Patterson's author website. `bookshelf.html` is the home page (a
GitHub Pages redirect from `index.html`) and links out to every book. Some
books live in their own repos; some live as folders inside this repo.

**On the shelf, in shelf order:**
1. **Sandy's Blog** (not a book): cover `images/blogcover.jpeg` links to
   `/ai-news/`, in a landscape `.sbp-cover-wide` variant of the square cover.
   Swapped in 2026-11-22 (see "Shelf vs. link-tree" below).
2. **The Original Bug** — separate repo `original-bug-book` (has its own CLAUDE.md)
3. **Beyond Ice and Steam** — separate repo `beyond-ice-and-steam` (has its own CLAUDE.md)
4. **Dead Men on Thrones** — lives here, in `/dead-men-on-thrones/` (full 64-chapter outline, no chapters drafted yet — see below)

**In the link-tree at the bottom of the shelf, not as book covers:**
- **Wetwear: Biology Corrected** — top item, a `.link-cover` image card
  (podcast cover art + "Listen to Wetwear" label) linking to
  `/ai-news/wetwear/podcast.html`
- **SODA — free podcast tool** — links to `/soda/`
- **AutoFoodStreet — Food Street bot** — links to `/food-street-bot/` (added 2026-11-23: page + `AutoFoodStreet.zip` test build, built from the private `afsd` repo; rebuild the zip from there when the bot changes)
- **Stories from Winchester** — lives here, in `/stories/`
- **Arden Remembers** — lives here, in `/arden-remembers/` (empty template — see below)
- **Cyber City Pinball** — `/pinball/cyber/index.html`, added 2026-11-16. **Unlinked 2026-12-14** (Trenton: remove every reference): no link-tree button, no menu entry; the game files stay, reachable only by direct URL. Don't re-add links. As of
  2026-11-23 the table is **drawn in code**: Sandy found the AI-painted playfields messy
  (ramps that went nowhere), so the only image on the table is a plain floor texture,
  `pinball/cyber/floor.jpg` (Sandy's, 9:16, a city/circuit backdrop with no machine
  parts). Every rail, ramp, bumper, target, the scoop, slingshots, the mode wheel, arrows
  and lamps are drawn by `buildLayers()` from the same coordinates the physics uses, so what
  you see is what the ball hits. Don't go back to painted playfields that carry geometry.
  The table is 568x1010 logical units. Most geometry is written in the coordinates of the
  first (retired) art and mapped by `X()`/`Y()` near the top of the script; the ramps and the
  wheel are set directly in table coordinates. Ramps are two U-shaped tracks (pink up/down
  the left, cyan up/down the right) that each drop into their own side's inlane. Wheel wedge
  labels come from `MISSIONS[].seg`; ramps are called PINK and CYAN in messages. Append
  `#debug` to the URL to draw the collision geometry.
  Sandy can supply more art (backglass, sprites, higher-res playfield) on
  request. The tilt is a CSS rotateX on the canvas. Backglass art is
  `pinball/cyber/backglass.jpg` (Sandy's, cropped to 346:294); the title
  text is drawn over its empty sky in code, not baked into the image.
  Flippers are drawn in code (Sandy tried a sprite and preferred these).
  Scoreboard sits above the table; touch devices get FLIP buttons and a
  drag-down plunger under it. It is a PWA scoped to `/pinball/cyber/`:
  `manifest.webmanifest`, `sw.js`, icons, and self-hosted fonts in
  `fonts/` (no Google Fonts, so it works offline). **Bump `VERSION` in
  `sw.js` whenever any cached file changes**, or installed copies keep
  serving old art; the page itself is network-first so HTML updates land.
  Top-10 scores with initials live in localStorage `sbp-cybercity-scores`
  (per device; the older single `sbp-cybercity-high` is migrated in). On
  phones the site nav is hidden and a "Shelf" link sits in the menu bar.
  Window chrome is turn-of-the-century desktop style (grey bevels, blue
  gradient title bar, status bar), carried over from Starlight Patrol, an
  earlier space-pinball table that Sandy had removed on 2026-11-22.
  Rules (added 2026-11-22): skill shot (release the plunger in the green
  band on the lane meter), nudge (X / Space / the plunger button while no
  ball waits; 3+ quick nudges = TILT, flippers dead, bonus lost), left
  outlane kickback (relit by missions), end-of-ball bonus count-up, and
  multiball (knock down all 3 GRID targets to light the lock, sink the
  scoop to lock; second lock releases 3 balls, ramps = jackpots, both then
  scoop = super jackpot). Casual / Normal / Expert modes (menu button,
  localStorage `sbp-cybercity-mode`) change ball save, ball count, gravity
  and kickback relighting; top-score rows are tagged EZ / PRO.

- **Shopping List &mdash; ad-free app** — `/shopping/index.html`, added
  2026-11-22, last button in the link-tree. A blank,
  general-purpose shopping checklist (check = cross out + drop to bottom,
  × deletes, type to add, Clear checked / Clear all). Saved per device in
  localStorage `sbp-recipe-checklist` (key kept from its recipe-checklist
  origins so existing lists survive). PWA scoped to `/shopping/`
  (`manifest.webmanifest`, `sw.js`, icons); the nav "Install" button opens a
  popup with Add-to-Home-Screen steps and a share/copy link. Its nav reads
  "&larr; Homepage" instead of "Bookshelf" at Sandy's request. Bump `VERSION`
  in `sw.js` if icons/manifest change. `recipes/checklist.html` is just a
  redirect to it (the two recipe pages it came from were deleted).

- **Stock Sim Bot &mdash; paper-money day trading** — `/stock-sim-bot/`, added
  2026-12-12, last button in the link-tree. Page + `StockSimBot.zip`
  (`stock_sim_bot.py`, `run_bot.bat`, `README.txt`) + screenshot in
  `stock-sim-bot/images/`. A Python/tkinter window that day-trades a fake
  $10,000 (fake market or real Yahoo prices), charging spread, slippage, SEC
  fee and FINRA TAF, scored against holding the index. **Source moved
  2026-12-14 to the private repo `sandybpatterson/stock-sim-bot`** (its own
  CLAUDE.md and DEVNOTES.md have the code map and release steps). This folder
  keeps only the page, zip, screenshots and `app/`, which installed bots
  (v2.1+) auto-update from with SHA-256 checks. **To ship:** in the
  stock-sim-bot repo bump `VERSION`, run `--test`, then
  `python release.py --site <this checkout> "notes"`, update the version on
  `stock-sim-bot/index.html`, and push both repos. Never hand-edit `app/`
  or the zip. The history-test screenshot uses sample data and its caption
  says so.

**Not linked anywhere (test page):**
- **Podcast to Transcript** — `/transcribe/index.html`, added 2026-11-23.
  Paste a direct audio link (or pick a file if the host blocks browser
  downloads), it transcribes entirely in the browser with Whisper
  (`Xenova/whisper-base.en` via Transformers.js from jsDelivr; WebGPU when
  available, else CPU), then offers a timestamped `.txt` download. MP3s are
  split at frame boundaries into ~5-minute pieces so 3-hour episodes don't
  exhaust memory; other formats decode in one go. Screen wake lock plus a
  close-page warning while running. Sandy's first step toward a fuller app
  (import Pocket Casts OPML, auto Up Next, saved transcripts); there is no
  Pocket Casts login, by design (no official API; would mean handling
  users' passwords). Many podcast hosts block cross-site fetches, so a
  fuller version needs a small CORS relay (Cloudflare Worker).

The Wetwear podcast is surfaced as a **shelf cover** (top of `.sbp-shelf`)
linking to `/ai-news/wetwear/podcast.html`, its subscribe landing page — not
as a link-tree RSS button (the old "Copy Podcast RSS Link" button was
removed). The show's **canonical RSS feed** is
`https://pub-07bb9339abe34b74953a720fc1cc566b.r2.dev/wetware-biology-corrected.xml`
— **NOT `feed.xml`; that URL is wrong, don't use it.** The podcast page's
one-tap subscribe deep links (Apple Podcasts `podcast://`, Pocket Casts
`pktc://`) and its Copy-RSS button all point at this canonical feed.

**Superseded 2026-11-22:** Sandy asked to swap the blog and the podcast:
Sandy's Blog is now the first shelf cover and Wetwear is the image card at
the top of the link-tree, each restyled to match the spot it moved into.
The Wetwear details below still apply otherwise.

**Shelf vs. link-tree, as of 2026-08-29:** Stories from Winchester and Arden
Remembers were demoted from full book covers to plain buttons in
`bookshelf.html`'s `.link-tree` — Sandy asked to minimize both rather than
give them shelf real estate. The Wetwear podcast cover was added to the
shelf itself, styled and positioned exactly like a book (first, using the
`.sbp-img-cover` pattern), even though it isn't one — Sandy explicitly
wanted it treated as the top item on the shelf. Its cover art URL is the
R2-hosted one already used by the "Copy Wetwear Podcast RSS Link" button
that used to live in the link-tree; that button was removed since the new
dedicated podcast page supersedes it — don't re-add it to `bookshelf.html`.

---

## Design System (applies to every page on the shelf, including the two separate book repos)

- **Background:** `#0a0a0a`, text `#e8e8e8`
- **Accent:** gold `#c9a84c` (Beyond Ice and Steam still uses its own `#B8A98A` + teal `#2C5F6E` — a deliberate book-specific variant per its own CLAUDE.md, not an inconsistency to "fix" without asking)
- **Fonts:** Georgia/Times New Roman serif for body and headings, `'Courier New'` monospace for nav/labels/eyebrows
- **Layout:** sticky top `<nav>` with `.nav-brand` (left) + `.nav-links` pill-style links (right), 680px max-width content column
- **Every chapter/story reading page should link back to the bookshelf** via a `.nav-links` entry: `<a href="https://sandybpatterson.github.io/bookshelf.html">&larr; Bookshelf</a>`

Match this system for any new page added to the shelf, whether it lives in this repo or a separate one.

---

## Shared site header (added 2026-12-14)

Every shelf page carries ONE shared header (Trenton's face lift): a house
icon + HOME button (no SBP monogram, he didn't like it), pills Bookshelf /
Books / Blog / Podcast / AI Tools, and a gold MENU button that opens a
grouped menu (Read / Blog & News / Tools & Apps, plus a "this page"
group holding the page's own old nav links). On phones (<=860px) the pills
hide and a full-screen menu opens instead.
- Styles and behaviour live once in `/site-nav.css` and `/site-nav.js`
  (root-relative, so the other repos on this domain use the same files).
- The markup in each page sits between `<!-- sbp-header -->` and
  `<!-- /sbp-header -->`; classes are all `sbp-`, the wrapper is
  `div#sbp-hdr` (not `<nav>`, so page CSS can't clash).
- Applied to this repo, original-bug-book, beyond-ice-and-steam and
  ai-tools-directory, and to the article templates in `.claude/skills/*/references/`,
  so new briefs/deep dives/Tennessee Today get it automatically.
- Left alone on purpose: pinball, transcribe, shopping, editor, claude-talk,
  lab-*, conpals, dashcam report, redirects.
- `reader.js` puts its listen bar right under `#sbp-hdr` and sticks it below it;
  ai-tools `script.js` offsets its category bar by `#sbp-hdr`.
- To add a link to the menu, edit the header block in every page (it is static
  HTML). Keep the menu links in sync across pages.

---

## reader.js

`reader.js` at repo root is the single shared Web Speech API chapter reader
(voice picker, iOS Media Session lock-screen integration, progress bar,
screen wake lock, Chrome long-utterance keepalive) for every book on the
shelf. Edit it here — nowhere else.

Note: this root copy isn't loaded by anything in `/stories/` (those pages
use their own self-contained audio player, not `reader.js`).

Every other book's `chapter.html` loads it from the hosted copy —
`https://sandybpatterson.github.io/reader.js` — and has a
`<meta name="book-title" content="...">` tag in `<head>` that `reader.js`
reads for Media Session branding:
- `dead-men-on-thrones/chapter.html` and `arden-remembers/chapter.html`
  (same repo, loaded via the relative `../reader.js` since they're local)
- `original-bug-book/chapter.html` and `beyond-ice-and-steam/chapter.html`
  (separate repos, loaded via the hosted URL above — their own local
  `reader.js` copies were deleted once this migration completed)

There is now exactly one copy of this file. A fix made here is live for
every book the moment it's pushed — no per-repo sync needed, ever.

Standing rule (2026-11-24, Sandy's direction): every future blog post
gets reader.js too — the Wetwear Daily Brief, every Wetwear Deep Dive,
and Tennessee Today. Each article carries a `<meta name="book-title"
content="...">` tag in `<head>` (brief: "Wetwear Daily News Brief";
deep dive: "Wetwear Deep Dive"; Tennessee Today: "Tennessee Today") and
`<script src="../../reader.js"></script>` just before `</body>`, both
supplied by the article template. Whoever runs the skill checks the
built file contains both before publishing and verifies the live page
returns reader.js after pushing. The one exception is
`ai-news/wetwear/deep-dive-beef-import-labeling-gap.html`, which has its
own recorded-podcast player and deliberately does not use reader.js.

---


## Stories from Winchester (`/stories/`)

Status: 2 stories complete —
- `biscuits-warmth.html` — "Biscuit's Warmth" (January 1923)
- `the-incident-at-first-national.html` — "The Incident at First National" (October 1923)

`stories-template.html` is the starting point for new stories — copy it,
fill in the header/title/date and story body, keep the drop-cap/section-break/
pull-quote classes as documented in its comments.

---

## Arden Remembers (`/arden-remembers/`)

**Status: brand new, empty template. No premise, no chapters written yet.**

Format: fiction novel, built on the same chapter-reader pattern as The
Original Bug and Beyond Ice and Steam (`index.html` table-of-contents page +
`chapter.html` markdown-chapter reader), not the standalone-HTML-per-story
pattern used by Stories from Winchester.

Structure in place:
- `index.html` — hero header + table of contents with 3 placeholder rows (Chapter One/Two/Three, status "Coming Soon") so visitors can see where chapters will land
- `chapter.html` — reader shell with an empty `chapters` map, ready for entries like:
  ```js
  1: { file: 'chapters/ch01.md', title: 'Chapter Title' },
  ```
- `chapters/` — empty folder, chapters go here as `chNN.md`

**What to do next:**
1. Get the premise/blurb from Sandy and replace the "Premise coming soon." placeholder in `index.html`
2. Write chapters as markdown files in `chapters/`, add each to the `chapters` map in `chapter.html`
3. Replace the 3 placeholder TOC rows in `index.html` with real chapter rows as each goes live (swap `chapter-status` text to "Read" and add the `ready` class, matching TOB's pattern)
4. No cover art yet — shelf entry uses the text/gold-ornament placeholder cover, same as Beyond Ice and Steam

---

## Dead Men on Thrones (`/dead-men-on-thrones/`)

**Status: full outline complete, zero chapters drafted.** This is a large
nonfiction project — a popular history of Christianity and institutional
power, organized around Marcion of Sinope (excommunicated 144 AD) as the
throughline. 64 chapters across 8 parts, plus a preface, introduction,
conclusion, and 5 appendices. Full outline, voice/tone guidance, and chapter-
by-chapter content notes live in `dead-men-on-thrones/CLAUDE.md` — read that
file before drafting any chapter, it has the complete brief.

Structure in place, same pattern as The Original Bug / Beyond Ice and Steam:
- `index.html` — hero + premise + full table of contents with all 64 chapters
  (plus preface/introduction/conclusion) listed as placeholder rows, status
  "Coming Soon," organized under their Part headings
- `chapter.html` — reader shell with an empty `chapters` map. Special string
  keys `'0'` (Preface), `'i'` (Introduction), `'c'` (Conclusion) are reserved
  alongside numeric keys `1`–`64`
- `chapters/` — empty folder, chapters go here as `chNN.md`

**What to do next:**
1. Sandy picks a chapter to draft first (not necessarily chapter 1 — see CLAUDE.md, chapters don't have to be written in order)
2. Write it as markdown in `chapters/`, add it to the `chapters` map in `chapter.html`
3. Swap that chapter's row in `index.html` from "Coming Soon" to "Read" (add the `ready` class) and update the "X of 64 chapters written" count in `.toc-label`
4. Cover art done — `images/dmotcover.jpeg`, already wired into `bookshelf.html`

---

## Sandy's Blog (`/ai-news/`)

Not a book — a standalone, lightweight newspaper-styled dispatch section,
separate from the shelf. Replaced an earlier per-book newsletter (retired,
along with its Substack link) that used to live inside `original-bug-book`.

**Renamed from "AI News" to "Sandy's Blog" on 2026-08-29.** The content had
outgrown the old name — Wetwear alone now covers biology, misinformation,
public health data, and politics, not just AI — so the brand no longer
matched what's actually published here. The folder path stays `ai-news/`
deliberately: every existing URL (including the `soda-bot`-facing `.txt`
convention documented below) keeps working, only the display name — nav
pill text, page titles, masthead — changed. Don't rename the folder to
match; that would break every link already out in the world for no benefit.
The tagline now reads "with a little help from Claude" rather than
referencing AI as the subject matter.

`index.html` is the hub page. It lists **one single unified "Issues"
archive** — no separate "Series" category. Sandy explicitly rejected
splitting sub-series into their own segregated section (2026-08-23): every
entry, whatever its source, lives in the same list and is sorted by
recency, newest first.

Rules for the Issues list:
- **One list, not split by type.** The hand-written pieces
  (`issue-01.html`, `issue-02.html` — tied to The Original Bug) and any
  sub-series (e.g. Wetwear, linked as a single row pointing at its own
  index — see below) all sit in the same `archive-wrap` block.
- **Sorted newest-first, always.** New entries — whether a new hand-written
  issue or a newly-active sub-series — get added **at the top**. Never
  append to the bottom, and never pull an entry out into a separate section.
- **No issue numbers anywhere** — Sandy asked for these removed; don't
  reintroduce "Issue 01," "Vol. I," or similar labels.
- Nav links on every Sandy's Blog page: Read the Book (→ `original-bug-book`),
  AI Tools (→ `ai-tools-directory`), &larr; Bookshelf. `bookshelf.html`,
  `ai-tools-directory`, and `ai-news/` are meant to have visually matching
  top navs — keep nav changes in sync across all three.
- **&larr; Bookshelf is always the last link in the nav, so it sits top
  right, and it always carries the back arrow.** It is the way back out of
  every section, and a way out belongs in the same corner on every page
  rather than wherever it happened to be added. Applied site-wide on
  2026-09-02.
- **Superseded 2026-09-03, article pages only:** on individual *article*
  pages — `issue-01.html`, `issue-02.html`, every `wetwear/YYYY-MM-DD.html`
  daily brief, and every `wetwear/deep-dive-*.html` — the nav-brand slot
  (far left) is `&larr; Bookshelf` (→ `bookshelf.html`) instead of "Sandy's
  Blog," and the last `nav-links` entry (far right) is `&larr; Sandy's Blog`
  (→ `ai-news/`) instead of Bookshelf. Read the Book and AI Tools stay put
  in the middle, unchanged. The idea: far left is always the way back to the
  whole site (Bookshelf), far right is always the way back one level (to
  whichever hub you're actually inside — here, Sandy's Blog). Hub/list pages
  — `ai-news/index.html`, `wetwear/index.html`, `wetwear/podcast.html` — are
  **not** articles and keep the standard site-wide pattern above (nav-brand
  = "Sandy's Blog," Bookshelf last on the right), since there's no "one
  level up" to link to when you're already at the top of the section. Both
  skill templates (`wetwear-brief`, `deep-dive`) generate the article
  version by default now.
- **Superseded 2026-09-09, Wetwear article pages only:** the middle
  `nav-links` entry, "Read the Book" (→ `original-bug-book/`), was swapped
  to "Podcast" (→ `wetwear/podcast.html`) on every `wetwear/YYYY-MM-DD.html`
  daily brief and every `wetwear/deep-dive-*.html` page — Sandy wanted a
  direct link to the Wetwear show itself there instead of a link to an
  unrelated book. AI Tools stays put on the right of it, unchanged. This
  applies to Wetwear article pages specifically; the hand-written Sandy's
  Blog issues (`issue-01.html` through `issue-04.html` and any future ones)
  still keep "Read the Book," since it's still relevant there. Both skill
  templates (`wetwear-brief`, `deep-dive`) generate this by default now.
- **No "All Issues" link on a Sandy's Blog page.** Renamed to "Sandy's Blog"
  on 2026-09-02 at Sandy's request — at which point it read identically to
  the masthead beside it and pointed at the same place, so it was dropped
  from those navs rather than printed twice. Pages outside the blog (SODA)
  still carry a "Sandy's Blog" nav link, because for them it is a
  link somewhere else rather than a link to the page they are already on.
- The AI-disclosure/accuracy note lives once, at the bottom of `index.html`
  only — not repeated on every issue page.

**Standing rules from Sandy (2026-11-25):**
- **Dating:** A post gets the date it was WRITTEN on, even if published the next day. Never backfill a missed date. Don't write for tomorrow until after 10 pm Central; if published after 10 pm Central it can take tomorrow's date.
- **AI-suspect sources:** A story from a source suspected of being AI-generated needs TWO more credible, well-known sources confirming parts of it before it counts as accurate.
- **Local exception:** For local Murfreesboro/Rutherford County stories, ONE credible local outlet doing its own reporting (named reporter, on-the-record quotes, on-camera) counts as confirmation. The suspect source's disputed details still do not stand alone.

**Wetwear Daily News Brief (`/ai-news/wetwear/`)** — a long-form daily news
digest (biology, misinformation, health/science policy, public health
data), written in full narrative paragraphs, one per notable story, plus a
"Biggest Story," "Good News," and "Sources" section each day. Originally
named "Wetworks" — renamed to "Wetwear" by Sandy's request 2026-08-23; both
the folder and every in-page reference were updated.

**Every day's brief gets its own permanent row on the `ai-news/index.html`
hub — it is never overwritten or removed.** An earlier version of this
rule said to update a single Wetwear row in place each day; Sandy
corrected this on 2026-08-23 (the 8/22 brief had disappeared from the hub
list when 8/23 replaced it, which she did not want) — do not reintroduce
the single-row behavior.
- Each day, **add a new row to the top** of the same unified Issues list
  as everything else, no separate section, exactly like a new hand-written
  Issue would be added. Older Wetwear rows stay exactly where they are,
  further down the newest-first list, permanently.
- That row **links straight to that day's specific brief**
  (`wetwear/YYYY-MM-DD.html`), never to `wetwear/index.html`. Sandy
  explicitly does not want an intermediate archive page in the click path
  — one click, straight to the article, like every other entry in the list.
- Its `.issue-title` is that day's real, specific headline (see below) —
  not "Wetwear Daily News Brief — [date]." Its `.issue-excerpt` starts
  with the date (`[Month Day, Year] — `) followed by that day's real
  teaser. This matches how every other row in the list already works —
  nothing marks a row as "from Wetwear" versus hand-written; the unified
  list doesn't distinguish sub-sources, by design.
- `wetwear/index.html` is a secondary, full archive of every daily brief and
  Deep Dive, newest first, still reachable by direct link. It exists in
  parallel to the hub rows, not instead of them. **Renamed its list from
  "Briefs" to "Issues" on 2026-08-29** for the same reason as the top-level
  rename — one consistent word for "a list of what's published here,"
  everywhere on the site. As part of the same change, the "All Briefs" nav
  link was removed from every individual Wetwear page (daily briefs and
  Deep Dives alike) — Sandy found having two differently-labeled nav links
  ("All Issues" vs "All Briefs") pointing to two different lists confusing,
  so those pages now carry only "All Issues," linking up to the one place
  everything actually lives. Don't reintroduce an "All Briefs" link.
  **Superseded 2026-09-02:** "All Issues" was renamed to "Sandy's Blog" and
  then dropped from these navs entirely, since the masthead on the same page
  already says "Sandy's Blog" and links to the same list. The way back to
  everything is now the masthead on the left and &larr; Bookshelf on the
  right. Don't reintroduce an "All Issues" link either.
- `wetwear/podcast.html` — added 2026-08-29, a dedicated landing page for
  the Wetwear podcast itself (distinct from `wetwear/index.html`, which is
  the written-issues archive, not a podcast page). Cover art, a "Copy
  Podcast RSS Link" button (same R2-hosted `.xml` feed), a link to all
  Wetwear Issues, and a link up to Sandy's Blog. Linked from the bookshelf
  as the top "book" cover — see the shelf section above.
- `wetwear/YYYY-MM-DD.html` — one page per day, matching `ai-news/issue-*.html`'s
  layout (masthead-strip, headline/deck/byline, `.section-label` dividers
  instead of a single continuous article, sources as a linked list at the bottom).
  **The `<h1 class="headline">` must be a real, specific news headline
  written from that day's biggest story** (e.g. "The Largest Ebola Outbreak
  in Congo's History Is Still Accelerating") — never the generic "Daily
  Brief — [date]" pattern used before 2026-08-23. The `.deck` teases the
  rest of the day's stories in one sentence. The date moves into the
  byline instead (`Sandy B. Patterson · [Month Day, Year]`), since it's no
  longer in the headline. `wetwear/index.html`'s archive row for that day
  uses the same real headline as its `.issue-title`, not the generic
  pattern either — keep both places in sync.
- Nav on every Wetwear page uses `nav-brand` = "Sandy's Blog" linking to
  `/ai-news/` (not to the Wetwear subfolder) — wayfinding always points up
  to the hub, matching how `issue-*.html` pages already do this.
- `wetwear/{MM-DD} {Daily Brief|Deep Dive} - {Headline}.txt` — a plain-text
  companion to every HTML brief, reformatted 2026-08-24 to read as a spoken
  script for narration, not a written article — per Sandy's example.
  **Renamed 2026-08-30** from the earlier `wetwear/YYYY-MM-DD.txt`
  predictable-URL scheme (built 2026-08-23 for a downstream consumer,
  `soda-bot`/SODA, before anyone had confirmed how SODA actually ingests
  files). It turns out SODA takes an episode's title directly from
  whatever filename its `.txt` is saved under when Sandy drops it into
  SODA's local `new_chapters` folder — there's no other title field — so
  the filename published here needs to already be the intended episode
  title, not a predictable date-only URL. `MM-DD` drops the year; the type
  label sits right after the date, before the headline — e.g.
  `08-30 Daily Brief - Kennedy Opens a Public Comment Period on Delaying
  Childhood Vaccines Past Infancy.txt`. Files published before 2026-08-30
  keep their old `YYYY-MM-DD.txt` names — this only applies going forward,
  nothing was retroactively renamed except that day's own file. Content,
  in order:
  - Fixed tagline line: `Coming up on Wetwear: Biology Corrected.` (said
    the same way every day, not a daily-changing tease), then a blank line.
  - The real headline, then the deck, each on their own line.
  - A spoken byline sentence: `I am Sandy B. Patterson, and today is
    [Month Day, Year].`
  - A blank line, then a row of `=` matching the headline's length.
  - Each section (Biggest Story, Biology, Misinformation, Public Health
    Data, Politics, Good News) as a spoken transition line — e.g. "Here is
    the BIGGEST STORY from [source name]," "Here is the latest in
    BIOLOGY" — naming a real source where that reads naturally, followed
    by a row of `-` matching the length of the UPPERCASE label itself
    (not the full sentence), then the section's paragraph(s) in reading
    order, each separated by a blank line.
  - **No Sources section** — the spoken script ends after Good News; drop
    the sources list entirely (it's on the HTML page for anyone who wants
    it, just not read aloud). Generate this alongside the HTML every
    day — never skip it.
  - **Two hard writing rules, added 2026-09-04, covering every Wetwear
    piece (Daily Brief and Deep Dive alike):** no em dashes anywhere, in
    the HTML or the `.txt` (rework with a comma, colon, semicolon, or a
    new sentence instead), and no sentence over 400 characters, in the
    HTML or the `.txt` (split it into two or three shorter sentences).
    Both are enforced as hard gates in `html_to_script.py`, which refuses
    to generate the `.txt` and prints the offending sentence if either is
    violated, so these need to be right in the source HTML before the
    script will run at all.
  - **The `.txt` converter also auto-formats numbers for speech**, added
    the same day: ordinal date suffixes, the five common name-suffix and
    title abbreviations (Jr./Sr./Dr./Sen./Rep.), dollar amounts spelled
    out fully in words, decimal numbers and percentages read digit by
    digit after the point, bare calendar years spelled out (a
    comma-grouped figure like "2,903 cases" is correctly left as digits,
    since it isn't a year), and domains meant to be read aloud (`cdc.gov`
    becomes "cdc dot gov"). This replaced what used to be a manual
    hand-edit pass after every publish.

The CCR Routine ("Daily Long-Form News Digest," fires 7pm Central / 0:00
UTC — set so it runs after most of the day's news has settled) generates
each day's Wetwear brief via web search, writes `ai-news/wetwear/YYYY-MM-DD.html`,
adds a row to `ai-news/wetwear/index.html`, updates the date on the
`ai-news/index.html` hub row, and pushes directly to `main` — no merge
step needed. (Its prompt briefly drifted to a nonexistent `news-digest/`
path on 2026-08-22; corrected back to `ai-news/wetwear/` on 2026-08-23.
Schedule moved from 14:00 UTC to 10pm Central on 2026-08-23, then from
10pm Central to 7pm Central on 2026-08-26 — Sandy asked for the run
moved a few hours earlier and for that evening's already-imminent 10pm
firing skipped, since that day's brief had already been published by
hand. Since this is a fixed UTC cron time, it'll drift an hour when US
clocks change off DST; revisit then.) If a day's brief doesn't appear or
the hub date goes stale, check whether that Routine actually ran.

A second Routine ("Daily Watch: Biology, Misinformation & Public Health")
was disabled 2026-08-23 — it covered the same four topic areas as a short
bullet-point digest, but its prompt never specified a file path or repo to
publish to, so it didn't appear to write anything to this site. Redundant
with the Routine above — Sandy confirmed it should be disabled.

**Tennessee Today (`/ai-news/tennessee-today/`)** — a Tennessee-focused
news digest, built 2026-11-23 at Sandy's request, with its own skill at
`.claude/skills/tennessee-today/` (`SKILL.md` +
`references/tennessee-template.html`). Structure: "The
Big Story" (the day's most significant Tennessee story, good or bad, up
to ~6 paragraphs), "The Sticks" (hard news at 1-2 paragraphs each:
politics and political quotes, bills, infrastructure, pollution and
green energy, misinformation, human rights, ranked choice voting,
corruption, politicians lying; standing feature "Bill Watch" when the
day's news supports it), and "Good News"
(good news to close; Tennessee history only occasionally, not a daily
fixture — Sandy does not want an "on this day" item every day). Same
invariants as Wetwear: every day's article is a permanent row at the
top of the unified Issues list on `ai-news/index.html` plus a row in
`tennessee-today/index.html`, real specific headline, one-sentence
deck, byline date, no em dashes, no sentence over 400 characters. No
podcast `.txt` companion — the HTML page is the whole product. When
Muse runs the skill, it also generates a header image for the top of
the article (dark-and-gold, tied to the Big Story, saved under
`tennessee-today/images/`); when Claude runs it, the page publishes
without one. Article
pages use the standard article nav (Bookshelf far left, Read the Book
and AI Tools in the middle, Sandy's Blog far right); the "Podcast"
middle link is Wetwear-only. Standing Tennessee source list (state
government and data, state and local news including Tennessee Holler
and the Murfreesboro papers, universities, nature and history) is
baked into the skill's research step.

---

## Cover Art

Book cover images live in this repo's `/images/` folder (not in the book's
own repo) — e.g. `images/tobcover.png` for The Original Bug. A book without
a cover file just uses the text/gold-ornament placeholder cover in
`bookshelf.html` (`.sbp-cover-title` + `.sbp-cover-ornament`) instead of an
`<img>`. Beyond Ice and Steam and Arden Remembers are currently in this
placeholder state — no cover files exist for either yet. Dead Men on Thrones
has a real cover: `images/dmotcover.jpeg`.

---

*Last updated: August 2026*
