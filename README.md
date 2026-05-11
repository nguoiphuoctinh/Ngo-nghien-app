# Ngo-Nghien-App

Small self-contained app for **Ngó Nghiên** AI news recaps.

## Daily Run

Create or use:

```text
runs/YYYY-MM-DD/
```

Required output files:

```text
raw-context.md
facebook-caption.md
telegram-caption.html
visual-spec.json
visual.html
visual.png
```

## Render Visual

```bash
node scripts/ngon-nghien_daily.js --workdir runs/YYYY-MM-DD --spec visual-spec.json
```

## Telegram Dry-Run

```bash
node scripts/publish-telegram.js \
  --caption runs/YYYY-MM-DD/telegram-caption.html \
  --text runs/YYYY-MM-DD/facebook-caption.md \
  --image runs/YYYY-MM-DD/visual.png \
  --dry-run
```

Target Telegram caption length: `850-1000` visible characters.

## Facebook Dry-Run

```bash
node scripts/publish-facebook.js \
  --page-id "$NGHIEN_NGO_META_PAGE_ID" \
  --caption runs/YYYY-MM-DD/facebook-caption.md \
  --image runs/YYYY-MM-DD/visual.png \
  --dry-run
```

## Secrets

Use environment variables only:

```text
NGHIEN_NGO_TELEGRAM_BOT_TOKEN
NGHIEN_NGO_META_PAGE_ACCESS_TOKEN
NGHIEN_NGO_META_PAGE_ID
```

Never save token values in this folder.
