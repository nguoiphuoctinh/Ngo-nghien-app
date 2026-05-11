# Visual and Publishing

## Visual Defaults

- ratio: 4:3
- size: 1200x900
- layout: two-panel
- left: hot-story title inside a large Neon Coral human-made shape
- right: 5 stacked cards
- NghienAI logo bottom-left
- series label bottom-right
- halftone mainly under/bottom areas
- human-shape card language through radius, offsets, marks, shadows

## Hero Shape Rule

The left hero should not place title separately above a decorative orange block.
The title must live inside the large Neon Coral shape. Use sharp text on top of a
rough-edge wrapper shape: apply roughness/filter only to the shape, never to the
text or logo. The reference feel is a hand-cut paper/print block with irregular
edges, similar to NghienAI brand screenshots, not a rounded rectangle.

## Logo Rule

Prefer:

1. run-local `logos/`
2. app shared logo library `assets/logos/`
3. app cache `cache/logos/`
4. LobeHub icon lookup via `logoKey`
5. official logo source if needed

Use `assets/logos/` as the reusable logo library for AI projects that appear
often. New daily runs should not re-collect a logo that already exists there.

## Render

Use from `Ngo-Nghien-App/`:

```bash
node scripts/ngon-nghien_daily.js --workdir runs/YYYY-MM-DD --spec visual-spec.json
```

## Publish Routing

Use this app folder only:

```text
scripts/publish-telegram.js
scripts/publish-facebook.js
```

## Publish Handoff Rule

After a successful live publish, always return public post links to Hoan, not
only API ids. For Telegram public channels, construct:

```text
https://t.me/<channel_without_at>/<message_id>
```

For Facebook Page posts, construct:

```text
https://www.facebook.com/<post_id>
```

Keep ids in the response as secondary debugging context only.

Primary env names:

- `NGHIEN_NGO_TELEGRAM_BOT_TOKEN`
- `NGHIEN_NGO_META_PAGE_ACCESS_TOKEN`
- `NGHIEN_NGO_META_PAGE_ID`

Legacy fallback names may still work, but prefer the `NGHIEN_NGO_*` names.

## Telegram Publish

Default mode for image-led posts is `single-photo`.

Inputs:

- `telegram-caption.html`
- `visual.png`

Dry-run:

```bash
NGHIEN_NGO_TELEGRAM_BOT_TOKEN="$NGHIEN_NGO_TELEGRAM_BOT_TOKEN" node scripts/publish-telegram.js \
  --caption runs/YYYY-MM-DD/telegram-caption.html \
  --text runs/YYYY-MM-DD/facebook-caption.md \
  --image runs/YYYY-MM-DD/visual.png \
  --dry-run
```

Then remove `--dry-run` only after approval.

### Telegram Long Text After Facebook

When Telegram should optimize for a longer recap instead of an image caption,
publish Facebook first, get the public Facebook URL, then post Telegram in
`text-only` mode. This mode does not send `visual.png` and does not use the
1024-character photo caption limit. It must stay under Telegram's 4096-character
message limit.

Use the Facebook link footer exactly:

```text
Đọc thêm: Ngó Nghiên Fanpage » (<facebook_post_url>)
```

Dry-run:

```bash
node scripts/publish-telegram.js \
  --mode text-only \
  --text runs/YYYY-MM-DD/facebook-caption.md \
  --facebook-url "https://www.facebook.com/<post_id>" \
  --dry-run
```

Then remove `--dry-run` only after the Facebook URL and Telegram text are
confirmed.

### Telegram Linked Preview Image

Use this when Telegram should show an image preview while keeping the main post
as long text. First post `visual.png` to the public image host channel
`@public_jpge`, then link that image message to a single `.` in the title of the
main post on `@ngonghien`.

Format:

```html
<b>Bản tin Ngó Nghiên ngày <a href="https://t.me/public_jpge/<message_id>">.</a> 11.05</b>
```

Item headings should be bold:

```html
<b>1. Codex chạy trực tiếp trong Chrome</b>
```

Footer:

```html
Đọc thêm: <a href="https://www.facebook.com/<post_id>">Ngó Nghiên Fanpage</a> »
```

Dry-run with a fake preview URL:

```bash
node scripts/publish-telegram.js \
  --mode linked-preview \
  --channel @ngonghien \
  --preview-channel @public_jpge \
  --preview-url "https://t.me/public_jpge/2" \
  --text runs/YYYY-MM-DD/facebook-caption.md \
  --facebook-url "https://www.facebook.com/<post_id>" \
  --dry-run
```

Live:

```bash
node scripts/publish-telegram.js \
  --mode linked-preview \
  --channel @ngonghien \
  --preview-channel @public_jpge \
  --image runs/YYYY-MM-DD/visual.png \
  --text runs/YYYY-MM-DD/facebook-caption.md \
  --facebook-url "https://www.facebook.com/<post_id>"
```

## Facebook Publish

Inputs:

- `facebook-caption.md`
- `visual.png`

Dry-run:

```bash
NGHIEN_NGO_META_PAGE_ACCESS_TOKEN="$NGHIEN_NGO_META_PAGE_ACCESS_TOKEN" node scripts/publish-facebook.js \
  --page-id "$NGHIEN_NGO_META_PAGE_ID" \
  --caption runs/YYYY-MM-DD/facebook-caption.md \
  --image runs/YYYY-MM-DD/visual.png \
  --dry-run
```

Then remove `--dry-run` only after approval.

After a live Facebook publish, use the printed `Facebook public URL` as the
`--facebook-url` value for Telegram long-text publishing.
