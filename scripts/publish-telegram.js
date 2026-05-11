#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const DEFAULT_CHANNEL = "@nghienai_com";
const TELEGRAM_API = "https://api.telegram.org";
const TELEGRAM_PHOTO_CAPTION_LIMIT = 1024;
const TELEGRAM_MESSAGE_LIMIT = 4096;
const TELEGRAM_TARGET_MIN = 850;
const TELEGRAM_TARGET_MAX = 1000;

function parseArgs(argv) {
  const args = {
    channel: DEFAULT_CHANNEL,
    dryRun: false,
    mode: "single-photo",
    previewChannel: "",
    previewUrl: "",
    maxItems: 0,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];

    if (arg === "--dry-run") {
      args.dryRun = true;
    } else if (arg === "--text") {
      args.text = argv[++i];
    } else if (arg === "--image") {
      args.image = argv[++i];
    } else if (arg === "--caption") {
      args.caption = argv[++i];
    } else if (arg === "--mode") {
      args.mode = argv[++i];
    } else if (arg === "--channel") {
      args.channel = argv[++i];
    } else if (arg === "--facebook-url") {
      args.facebookUrl = argv[++i];
    } else if (arg === "--preview-channel") {
      args.previewChannel = argv[++i];
    } else if (arg === "--preview-url") {
      args.previewUrl = argv[++i];
    } else if (arg === "--max-items") {
      args.maxItems = Number(argv[++i]);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!["single-photo", "full-thread", "text-only", "linked-preview"].includes(args.mode)) {
    throw new Error("--mode must be single-photo, full-thread, text-only, or linked-preview.");
  }

  return args;
}

function readText(textPath) {
  if (!textPath) {
    throw new Error("Missing --text path.");
  }

  const absolute = path.resolve(process.cwd(), textPath);
  return {
    absolute,
    value: fs.readFileSync(absolute, "utf8").trim(),
  };
}

function resolveOptionalFile(filePath) {
  if (!filePath) return null;
  const absolute = path.resolve(process.cwd(), filePath);
  fs.accessSync(absolute, fs.constants.R_OK);
  return absolute;
}

function toTelegramText(markdown) {
  return markdown
    .replace(/^#\s+/gm, "")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
}

function appendFacebookUrl(text, facebookUrl) {
  if (!facebookUrl) return text;
  return `${text.trim()}\n\nĐọc thêm: Ngó Nghiên Fanpage » (${facebookUrl})`;
}

function publicTelegramUrl(channel, messageId) {
  const username = String(channel || "").replace(/^@/, "").trim();
  if (!username) return "";
  return `https://t.me/${username}/${messageId}`;
}

function htmlEscape(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function titleToUpper(title) {
  return title.toLocaleUpperCase("vi-VN");
}

function readOptionalText(textPath) {
  if (!textPath) return null;
  const absolute = path.resolve(process.cwd(), textPath);
  return fs.readFileSync(absolute, "utf8").trim();
}

function linkedTitleHtml(title, previewUrl) {
  const clean = String(title || "Bản tin Ngó Nghiên").trim();
  return `<b>${htmlEscape(clean)}</b>`;
}

function hiddenPreviewLinkHtml(previewUrl) {
  return previewUrl ? `<a href="${htmlEscape(previewUrl)}">\u200b</a>` : "";
}

function markdownToTelegramHtml(markdown, { previewUrl, facebookUrl, maxItems = 0 }) {
  const title = markdown
    .split(/\r?\n/)
    .find((line) => line.startsWith("# "))
    ?.replace(/^#\s+/, "")
    .trim() || "Bản tin Ngó Nghiên";

  const blocks = markdown
    .replace(/^#\s+.*(?:\r?\n)+/, "")
    .trim()
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  const chunks = [`${hiddenPreviewLinkHtml(previewUrl)}${linkedTitleHtml(title, previewUrl)}`];
  let itemCount = 0;
  let includeCurrentItem = true;

  for (const block of blocks) {
    const cleanBlock = block.replace(/`([^`]+)`/g, "$1");
    if (/^Nguồn chính:/i.test(cleanBlock)) {
      chunks.push(htmlEscape(cleanBlock));
      continue;
    }

    const heading = cleanBlock.match(/^(\d+)\.\s+(.+)$/);
    if (heading) {
      itemCount += 1;
      includeCurrentItem = !maxItems || itemCount <= maxItems;
      if (!includeCurrentItem) continue;
      chunks.push(`<b>${htmlEscape(`${heading[1]}. ${heading[2]}`)}</b>`);
      continue;
    }

    if (!includeCurrentItem) continue;
    chunks.push(htmlEscape(cleanBlock));
  }

  if (facebookUrl) {
    chunks.push(`Đọc thêm: <a href="${htmlEscape(facebookUrl)}">Ngó Nghiên Fanpage</a> »`);
  }

  return chunks.join("\n\n");
}

function makeBriefCaption(text) {
  const firstLine = text.split("\n").find((line) => line.trim());
  return `<b>${htmlEscape(titleToUpper(firstLine || "Nghiên Ngó"))}</b>\n\nFull recap ở tin nhắn tiếp theo.`;
}

function parseDraft(markdown) {
  const lines = markdown.trim().split(/\r?\n/);
  const title = lines
    .find((line) => line.startsWith("# "))
    ?.replace(/^#\s+/, "")
    .trim();
  const body = lines
    .filter((line) => !line.startsWith("# "))
    .join("\n")
    .trim();
  const matches = [...body.matchAll(/^(\d+)\.\s+(.+?)\n\n([\s\S]*?)(?=\n\n\d+\.\s+|\n\nNguồn:|$)/gm)];

  return {
    title: title || "Nghiên Ngó",
    items: matches.map((match) => ({
      number: match[1],
      heading: match[2].trim(),
      body: match[3].replace(/\s+/g, " ").trim(),
    })),
    source: body.match(/Nguồn:\s*(.+)$/m)?.[0] || "",
  };
}

function pickSummary(body) {
  const sentence = body.split(/(?<=[.!?。])\s+/)[0] || body;
  return sentence.replace(/`/g, "").trim();
}

function boldKeywords(text, keywords) {
  let output = htmlEscape(text);
  for (const keyword of keywords) {
    const escapedKeyword = htmlEscape(keyword);
    output = output.replace(
      new RegExp(escapedKeyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"),
      `<b>${escapedKeyword}</b>`,
    );
  }
  return output;
}

function keywordHints(item) {
  const candidates = [
    "OpenAI",
    "Codex",
    "GPT-Realtime-2",
    "gpt-realtime-2",
    "Lovable",
    "MCP server",
    "Claude Code",
    "Claude API",
    "SpaceX",
    "compute capacity",
  ];

  return candidates
    .filter((keyword) => item.heading.includes(keyword) || item.body.includes(keyword))
    .slice(0, 2);
}

function makeSinglePhotoCaption(markdown) {
  const draft = parseDraft(markdown);
  const chunks = [`<b>${htmlEscape(titleToUpper(draft.title))}</b>`];

  for (const item of draft.items) {
    const heading = `<b>${item.number}. ${htmlEscape(item.heading)}</b>`;
    const summary = boldKeywords(pickSummary(item.body), keywordHints(item));
    chunks.push(`${heading}\n${summary}`);
  }

  if (draft.source) {
    chunks.push(htmlEscape(draft.source));
  }

  return chunks.join("\n\n");
}

function visibleLength(html) {
  return html
    .replace(/<tg-emoji\b[^>]*>(.*?)<\/tg-emoji>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .length;
}

function assertCaptionFits(caption) {
  const length = visibleLength(caption);
  if (length > TELEGRAM_PHOTO_CAPTION_LIMIT) {
    throw new Error(
      `Caption is too long for Telegram photo: ${length}/${TELEGRAM_PHOTO_CAPTION_LIMIT} visible characters. Use a shorter --caption file or --mode full-thread.`,
    );
  }
}

function assertMessageFits(text) {
  if (text.length > TELEGRAM_MESSAGE_LIMIT) {
    throw new Error(
      `Telegram text is too long: ${text.length}/${TELEGRAM_MESSAGE_LIMIT} characters. Shorten --text before publishing.`,
    );
  }
}

function captionTargetStatus(caption) {
  const length = visibleLength(caption);
  if (length < TELEGRAM_TARGET_MIN) return "short";
  if (length > TELEGRAM_TARGET_MAX) return "long";
  return "ok";
}

async function telegramJson(token, method, payload) {
  const response = await fetch(`${TELEGRAM_API}/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });

  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.ok) {
    throw new Error(`${method} failed: ${JSON.stringify(body)}`);
  }

  return body.result;
}

async function telegramForm(token, method, formData) {
  const response = await fetch(`${TELEGRAM_API}/bot${token}/${method}`, {
    method: "POST",
    body: formData,
  });

  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.ok) {
    throw new Error(`${method} failed: ${JSON.stringify(body)}`);
  }

  return body.result;
}

async function sendPhoto(token, channel, imagePath, caption) {
  const file = fs.openAsBlob
    ? await fs.openAsBlob(imagePath)
    : new Blob([fs.readFileSync(imagePath)]);

  const form = new FormData();
  form.append("chat_id", channel);
  form.append("photo", file, path.basename(imagePath));
  form.append("caption", caption);
  form.append("parse_mode", "HTML");

  return telegramForm(token, "sendPhoto", form);
}

async function sendHtmlMessage(token, channel, text, disableWebPagePreview) {
  return telegramJson(token, "sendMessage", {
    chat_id: channel,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: disableWebPagePreview,
  });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const token = process.env.NGHIEN_NGO_TELEGRAM_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN;
  const text = readText(args.text);
  const imagePath = resolveOptionalFile(args.image);
  const postText = appendFacebookUrl(toTelegramText(text.value), args.facebookUrl);
  const linkedPreviewUrl = args.previewUrl || (args.previewChannel ? publicTelegramUrl(args.previewChannel, "PREVIEW_MESSAGE_ID") : "");
  const linkedPreviewText = args.mode === "linked-preview"
    ? markdownToTelegramHtml(text.value, {
      previewUrl: linkedPreviewUrl,
      facebookUrl: args.facebookUrl,
      maxItems: args.maxItems,
    })
    : "";
  const customCaption = readOptionalText(args.caption);
  const caption =
    customCaption ||
    (args.mode === "single-photo"
      ? makeSinglePhotoCaption(text.value)
      : makeBriefCaption(postText));

  if (args.mode === "linked-preview") {
    if (!args.previewUrl && !args.previewChannel) {
      throw new Error("--mode linked-preview requires --preview-channel or --preview-url.");
    }
    if (!args.facebookUrl) {
      throw new Error("--mode linked-preview requires --facebook-url.");
    }
    if (!args.dryRun && !args.previewUrl && !imagePath) {
      throw new Error("--mode linked-preview requires --image unless --preview-url is provided.");
    }
    assertMessageFits(linkedPreviewText);
  } else if (args.mode === "text-only") {
    assertMessageFits(postText);
  } else {
    assertCaptionFits(caption);
  }

  const plan = {
    channel: args.channel,
    mode: args.mode,
    textPath: text.absolute,
    imagePath,
    textLength: postText.length,
    facebookUrl: args.facebookUrl || "",
    previewChannel: args.previewChannel || "",
    previewUrl: args.mode === "linked-preview" ? linkedPreviewUrl : "",
    maxItems: args.maxItems || null,
    linkedPreviewTextLength: args.mode === "linked-preview" ? linkedPreviewText.length : null,
    visibleCaptionLength: args.mode === "text-only" ? null : visibleLength(caption),
    targetCaptionRange: args.mode === "text-only" ? null : `${TELEGRAM_TARGET_MIN}-${TELEGRAM_TARGET_MAX}`,
    captionTargetStatus: args.mode === "text-only" ? null : captionTargetStatus(caption),
    caption: args.mode === "text-only" ? "" : caption,
    text: args.mode === "text-only" ? postText : undefined,
    htmlText: args.mode === "linked-preview" ? linkedPreviewText : undefined,
    dryRun: args.dryRun,
  };

  if (args.dryRun) {
    console.log(JSON.stringify(plan, null, 2));
    return;
  }

  if (!token) {
    throw new Error("Missing NGHIEN_NGO_TELEGRAM_BOT_TOKEN environment variable.");
  }

  const bot = await telegramJson(token, "getMe", {});
  console.log(`Bot OK: @${bot.username || bot.first_name}`);

  if (args.mode === "linked-preview") {
    let previewUrl = args.previewUrl;
    if (!previewUrl) {
      const photoResult = await sendPhoto(token, args.previewChannel, imagePath, "");
      previewUrl = publicTelegramUrl(args.previewChannel, photoResult.message_id);
      console.log(`Preview image posted: ${previewUrl}`);
    }
    const htmlText = markdownToTelegramHtml(text.value, {
      previewUrl,
      facebookUrl: args.facebookUrl,
      maxItems: args.maxItems,
    });
    assertMessageFits(htmlText);

    const messageResult = await sendHtmlMessage(token, args.channel, htmlText, false);
    console.log(`Linked-preview post published: message_id=${messageResult.message_id}`);
    console.log(`Linked-preview public URL: ${publicTelegramUrl(args.channel, messageResult.message_id)}`);
    return;
  }

  if (args.mode === "text-only") {
    const messageResult = await telegramJson(token, "sendMessage", {
      chat_id: args.channel,
      text: postText,
      disable_web_page_preview: false,
    });
    console.log(`Text-only post published: message_id=${messageResult.message_id}`);
    return;
  }

  if (args.mode === "single-photo") {
    if (!imagePath) {
      throw new Error("--mode single-photo requires --image.");
    }

    const photoResult = await sendPhoto(token, args.channel, imagePath, caption);
    console.log(`Single photo post published: message_id=${photoResult.message_id}`);
    return;
  }

  if (imagePath) {
    const photoResult = await sendPhoto(token, args.channel, imagePath, caption);
    console.log(`Photo posted: message_id=${photoResult.message_id}`);
  }

  const messageResult = await telegramJson(token, "sendMessage", {
    chat_id: args.channel,
    text: postText,
    disable_web_page_preview: true,
  });
  console.log(`Text posted: message_id=${messageResult.message_id}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
