---
name: ngo-nghien-app
description: >
  Create and publish Ngó Nghiên AI daily or weekly recap posts from one app folder:
  fast radar, shortlist, context-rich captions for Facebook and Telegram, 4:3 branded
  visuals, and approved publishing via local Telegram/Facebook publisher scripts.
version: 1.0.0
created: 2026-05-08
---

# Ngó Nghiên App

Official series name: **Ngó Nghiên**.
Older alias: **Nghiên Ngó**.

This app combines:

- daily AI news discovery
- concise but context-rich social writing
- template-driven visual rendering
- approved publishing

## Quick Start

Always read this file.

Then read only what is needed:

- `references/daily-operations.md` for radar, shortlist, context, QA
- `references/writing-and-platforms.md` for tone, item structure, Facebook/Telegram differences
- `references/visual-and-publishing.md` for visual spec, logo sourcing, render, publish routing

Only read `tools/vibe-design/SKILL.md` and `tools/nghienai-brand/BRAND_GUIDELINE.md` when changing the visual system itself.

## Core Output Contract

Each run lives in:

```text
runs/YYYY-MM-DD/
```

Default files only:

```text
raw-context.md
facebook-caption.md
telegram-caption.html
visual-spec.json
visual.html
visual.png
```

Optional:

```text
logos/
```

## Default Workflow

```text
RADAR -> SHORTLIST -> CONTEXT -> COPY -> VISUAL SPEC -> RENDER -> QA -> HANDOFF/PUBLISH
```

## Daily Rules

- Start from `assets/source-watchlist.json` plus fast X/Google News trend scan.
- Create a short radar of 10-15 items in `raw-context.md`.
- Pick 5-8 candidates, then cut to 5-6 final daily items.
- For each final item, collect official source plus 1-3 strong secondary sources.
- Writing must be fact-first, but not thin. Every item should carry enough context to stand on its own.
- Choose stories that are compelling for readers, not only stories that are easy
  to verify.
- Headlines should read like clear news headlines for general readers, not
  internal labels or technical shorthand.

## Copy Rules

Write:

- `facebook-caption.md`
- `telegram-caption.html`

Telegram single-photo caption target:

- **850-1000 visible characters**
- Preserve key facts, names, dates, numbers, and practical context.
- Compress wording, not information quality.

Facebook caption:

- Can be longer than Telegram.
- Keep same fact packet, expand slightly for readability.
- Write like a short news brief.
- Each item should be 1-2 paragraphs, with 2-3 short sentences per paragraph.

## Visual Rules

Create `visual-spec.json` from:

```text
assets/visual-specs/daily-5.json
```

Use:

- 4:3 `1200x900`
- two-panel layout
- hot-story title
- 5 right-side cards
- `logoKey` where possible
- Nghiên AI brand visual language

Render:

```bash
node scripts/ngon-nghien_daily.js --workdir runs/YYYY-MM-DD --spec visual-spec.json
```

## Publishing

Only publish when explicitly approved.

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

Always dry-run first.
