#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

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
node scripts/render_visual.js --input visual.html --output visual.png

Options:
  --width 1080
  --height 1350
  --scale 1
`);
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.input || !args.output || args.help) {
    usage();
    process.exit(args.help ? 0 : 1);
  }

  const input = path.resolve(args.input);
  const output = path.resolve(args.output);
  const width = Number(args.width || 1080);
  const height = Number(args.height || 1350);
  const scale = Number(args.scale || 1);

  if (!fs.existsSync(input)) {
    throw new Error(`Input HTML not found: ${input}`);
  }

  let chromium;
  try {
    ({ chromium } = require("playwright"));
  } catch (error) {
    const chromeCandidates = [
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Chromium.app/Contents/MacOS/Chromium",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
      "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
    ];
    const chrome = chromeCandidates.find((candidate) => fs.existsSync(candidate));
    if (!chrome) {
      throw new Error(
        `No Playwright package or Chrome-compatible browser found. Open the HTML and export a ${width}x${height} screenshot manually.`
      );
    }

    const result = spawnSync(chrome, [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      `--window-size=${width},${height}`,
      `--screenshot=${output}`,
      `file://${input}`
    ], { encoding: "utf8" });

    if (result.status !== 0) {
      throw new Error(result.stderr || result.stdout || "Chrome screenshot failed");
    }

    console.log(`Rendered ${output}`);
    return;
  }

  fs.mkdirSync(path.dirname(output), { recursive: true });

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: scale
    });
    await page.goto(`file://${input}`, { waitUntil: "networkidle" });
    const capture = page.locator("#capture");
    await capture.screenshot({ path: output });
  } finally {
    await browser.close();
  }

  console.log(`Rendered ${output}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
