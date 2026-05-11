#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    const value = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
    args[key] = value;
  }
  return args;
}

function usage() {
  console.log(`Usage:
node scripts/collect_logos.js --input logos.json --output logos/

Input JSON:
[
  {
    "name": "OpenAI",
    "url": "https://unpkg.com/@lobehub/icons-static-svg@latest/icons/openai.svg",
    "source": "LobeHub Icons",
    "filename": "openai.svg",
    "provider": "lobehub",
    "variant": "color",
    "usage_note": "editorial identifier, not endorsement"
  }
]
`);
}

function safeName(name, url) {
  const extFromUrl = new URL(url).pathname.split(".").pop();
  const ext = extFromUrl && extFromUrl.length <= 5 ? extFromUrl.toLowerCase() : "png";
  const base = String(name || "logo")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "logo";
  return `${base}.${ext}`;
}

async function downloadLogo(entry, outputDir) {
  const allowedProviders = new Set(["lobehub", "official", "wikimedia", "simple-icons", "clearbit", "fallback"]);
  const record = {
    name: entry.name || "",
    url: entry.url || "",
    source: entry.source || "",
    provider: entry.provider || "",
    variant: entry.variant || "",
    usage_note: entry.usage_note || "",
    file: "",
    status: "pending",
    error: ""
  };

  try {
    if (!entry.name || !entry.url || !entry.source) {
      throw new Error("Missing required name, url, or source");
    }
    if (entry.provider && !allowedProviders.has(entry.provider)) {
      throw new Error(`Invalid provider: ${entry.provider}`);
    }

    const url = new URL(entry.url);
    if (!["https:", "http:"].includes(url.protocol)) {
      throw new Error("Logo URL must be http or https");
    }

    const response = await fetch(url, {
      headers: {
        "user-agent": "nghien-ngo-logo-collector/1.0"
      }
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("image") && !entry.url.match(/\.(svg|png|jpe?g|webp)(\?|$)/i)) {
      throw new Error(`Response does not look like an image: ${contentType || "unknown"}`);
    }

    const filename = entry.filename || safeName(entry.name, entry.url);
    const outputPath = path.join(outputDir, filename);
    const buffer = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(outputPath, buffer);

    record.file = outputPath;
    record.status = "downloaded";
  } catch (error) {
    record.status = "failed";
    record.error = error.message;
  }

  return record;
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.input || !args.output || args.help) {
    usage();
    process.exit(args.help ? 0 : 1);
  }

  const input = path.resolve(args.input);
  const outputDir = path.resolve(args.output);
  if (!fs.existsSync(input)) {
    throw new Error(`Input JSON not found: ${input}`);
  }

  const entries = JSON.parse(fs.readFileSync(input, "utf8"));
  if (!Array.isArray(entries)) {
    throw new Error("Input JSON must be an array");
  }

  fs.mkdirSync(outputDir, { recursive: true });
  const manifest = [];
  for (const entry of entries) {
    manifest.push(await downloadLogo(entry, outputDir));
  }

  const manifestPath = path.join(outputDir, "manifest.json");
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  const ok = manifest.filter((item) => item.status === "downloaded").length;
  const failed = manifest.length - ok;
  console.log(`Downloaded ${ok} logo(s), failed ${failed}. Manifest: ${manifestPath}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
