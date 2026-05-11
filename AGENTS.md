# Ngo-Nghien-App Agent Guide

This folder is a self-contained production app for **Ngó Nghiên**, the Nghiên AI
social news recap series.

Use this app instead of the older scattered paths:

- Do not start new work in `tools/nghien-ngo-series/`.
- Do not start new work in `work/Nghien-Ngo-Series/`.
- Do not start new work in `work/Nghien-Ngo-Publisher/`.

Those older folders may exist as legacy/reference only.

## When To Use This App

Use `Ngo-Nghien-App/` when the user asks for:

- Ngó Nghiên / Nghiên Ngó daily or weekly AI news
- Facebook caption for Ngó Nghiên
- Telegram caption for Ngó Nghiên
- 4:3 AI news recap visual
- dry-run or publishing to Telegram/Facebook

## First Files To Read

For any substantial task in this app:

1. Read `SKILL.md`.
2. Read only the relevant reference:
   - `references/daily-operations.md` for finding/scoring/contexting news.
   - `references/writing-and-platforms.md` for Facebook/Telegram writing.
   - `references/visual-and-publishing.md` for visual render and publish.

Read external brand files only when changing the visual system itself:

- `../tools/vibe-design/SKILL.md`
- `../tools/nghienai-brand/BRAND_GUIDELINE.md`

## Folder Contract

Each task/run must live inside:

```text
runs/YYYY-MM-DD/
```

or, for tests/special cases:

```text
runs/YYYY-MM-DD-topic/
```

Default run files:

```text
raw-context.md
facebook-caption.md
telegram-caption.html
visual-spec.json
visual.html
visual.png
```

Optional only when needed:

```text
logos/
```

Keep the run folder lean. Do not create separate `RADAR.md`,
`SOURCE_PACKET.md`, `visual-brief.md`, or `QA.md` unless explicitly debugging.

## Daily Workflow

Use this default flow:

```text
RADAR -> SHORTLIST -> CONTEXT -> COPY -> VISUAL SPEC -> RENDER -> QA -> HANDOFF/PUBLISH
```

Daily content standard:

- 5-6 final news items.
- Each item must have enough fact + context to stand alone.
- Prefer official source plus 1-3 credible context sources.
- More information than insight.
- Prefer news that is both source-backed and compelling, not merely correct.
- Headlines must be easy for general readers to understand; avoid jargon when a
  clearer news headline is available.
- No long-form essay intro.

Telegram caption standard:

- File: `telegram-caption.html`
- Target length: **850-1000 visible characters** for single-photo posts.
- Must fit Telegram photo caption limit.
- For long-text Telegram after Facebook, publish Facebook first, then post text
  without image and append `Đọc thêm: Ngó Nghiên Fanpage » (<facebook_post_url>)`.

Facebook caption standard:

- File: `facebook-caption.md`
- Can be longer and more readable than Telegram.
- Write like a short news brief, not internal notes.
- Each item should be 1-2 paragraphs, with 2-3 short sentences per paragraph.

## Visual Workflow

Create or update:

```text
runs/YYYY-MM-DD/visual-spec.json
```

Then render from this app folder:

```bash
node scripts/ngon-nghien_daily.js \
  --workdir runs/YYYY-MM-DD \
  --spec visual-spec.json
```

Expected outputs:

```text
visual.html
visual.png
```

Visual quality standard:

- `1200x900`, 4:3.
- Two-panel layout.
- Left side uses the hottest story as title.
- Right side has 5 stacked cards.
- Nghiên AI logomark visible in footer.
- No cropped card, badge, logo, or headline.
- Halftone must not reduce text readability.

Logo handling:

- Prefer `logoKey` in `visual-spec.json`.
- Use `assets/logo-map.json`.
- Reuse run-local `logos/`, then the shared `assets/logos/` library, then
  `cache/logos/` if available.
- Store reusable AI project logos in `assets/logos/` with `manifest.json` so
  later runs can use them without re-collecting externally.
- Missing logos should fall back to monogram and warning, not broken images.

## Publishing

Only publish when the user explicitly approves, e.g.:

- `duyệt đăng`
- `đăng luôn`
- `đăng lên Telegram`
- `đăng lên Fanpage`

Never publish during draft/QA runs.

Secrets must stay in environment variables only. Do not write token values into
any file.

Primary env names:

```text
NGHIEN_NGO_TELEGRAM_BOT_TOKEN
NGHIEN_NGO_META_PAGE_ACCESS_TOKEN
NGHIEN_NGO_META_PAGE_ID
```

Telegram default channel:

```text
@nghienai_com
```

Telegram dry-run:

```bash
node scripts/publish-telegram.js \
  --caption runs/YYYY-MM-DD/telegram-caption.html \
  --text runs/YYYY-MM-DD/facebook-caption.md \
  --image runs/YYYY-MM-DD/visual.png \
  --dry-run
```

Facebook dry-run:

```bash
node scripts/publish-facebook.js \
  --page-id "$NGHIEN_NGO_META_PAGE_ID" \
  --caption runs/YYYY-MM-DD/facebook-caption.md \
  --image runs/YYYY-MM-DD/visual.png \
  --dry-run
```

Remove `--dry-run` only after target, caption, and image are confirmed.

When using long-text Telegram, publish Facebook first and use the returned public
Facebook URL in:

```bash
node scripts/publish-telegram.js \
  --mode text-only \
  --text runs/YYYY-MM-DD/facebook-caption.md \
  --facebook-url "https://www.facebook.com/<post_id>" \
  --dry-run
```

## Verification Before Handoff

Before final response:

- `visual.png` exists and is `1200x900`.
- Telegram dry-run reports `captionTargetStatus: "ok"` when posting to Telegram.
- Facebook dry-run points to the intended caption/image paths when publishing.
- No token value appears in output.
- Tell Hoan the run folder path and what was verified.
