#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { applyVisualHeadlines } = require("./visual_headlines");

const APP_ROOT = path.resolve(__dirname, "..");
const BRAIN_ROOT = path.resolve(APP_ROOT, "..");
const DEFAULT_TEMPLATE = path.join(APP_ROOT, "assets/ngo-nghien-recap-4x3.html");
const DEFAULT_LOGO_MAP = path.join(APP_ROOT, "assets/logo-map.json");
const RENDER_SCRIPT = path.join(APP_ROOT, "scripts/render_visual.js");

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
node scripts/ngon-nghien_daily.js \\
  --workdir runs/YYYY-MM-DD \\
  --spec visual-spec.json

Options:
  --html visual.html
  --png visual.png
  --template assets/ngo-nghien-recap-4x3.html
  --logo-map assets/logo-map.json
  --no-render true
`);
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function asExistingPath(candidate, baseDir) {
  if (!candidate) return "";
  if (/^https?:\/\//i.test(candidate)) return candidate;
  const resolved = path.isAbsolute(candidate) ? candidate : path.resolve(baseDir, candidate);
  return fs.existsSync(resolved) ? resolved : "";
}

function toHtmlPath(filePath, htmlDir) {
  if (!filePath) return "";
  if (/^https?:\/\//i.test(filePath)) return filePath;
  return path.relative(htmlDir, filePath).split(path.sep).join("/");
}

function escapeForScriptJson(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

function normalizeSpec(spec) {
  const items = Array.isArray(spec.items) ? spec.items : [];
  return {
    canvas: { width: 1200, height: 900, ratio: "4:3", ...(spec.canvas || {}) },
    series: {
      kicker: "Ngó Nghiên by Nghiên AI",
      footerLabel: "Ngó Nghiên",
      ...(spec.series || {})
    },
    title: {
      text: "AI hôm nay\nCó gì mới?",
      sourceItem: 1,
      tag: "Daily AI Recap",
      note: "5 cập nhật đáng chú ý cho builder và operator.",
      ...(spec.title || {})
    },
    layout: {
      type: "two-panel",
      left: "hero",
      right: "stacked-news-list",
      footer: "bottom-tight",
      ...(spec.layout || {})
    },
    style: {
      theme: "nghienai-halftone-human",
      titleFont: "IBM Plex Sans",
      titleWeight: 800,
      background: "halftone-bottom-weighted",
      cardShape: "human-layer",
      ...(spec.style || {})
    },
    meta: {
      updated: "",
      source: "",
      ...(spec.meta || {})
    },
    items: applyVisualHeadlines(items.slice(0, 8).map((item, index) => ({
      number: item.number || index + 1,
      company: item.company || "",
      headline: item.headline || "",
      desc: item.desc || "",
      logoKey: item.logoKey || "",
      logo: item.logo || "",
      monogram: item.monogram || (item.company || "?").slice(0, 1)
    })))
  };
}

function injectSpec(template, spec) {
  const payload = `<script id="ng-data" type="application/json">${escapeForScriptJson(spec)}</script>`;
  if (template.includes("<!-- NG_DATA -->")) return template.replace("<!-- NG_DATA -->", payload);
  return template.replace("</body>", `${payload}\n</body>`);
}

function findCachedLogo(workdir, key, mapEntry) {
  const candidates = [];
  if (Array.isArray(mapEntry?.localFiles)) candidates.push(...mapEntry.localFiles);
  candidates.push(`${key}.svg`, `${key}.png`, `${key}.webp`, `${key}.jpg`, `${key}.jpeg`);
  for (const filename of candidates) {
    const found = asExistingPath(path.join("logos", filename), workdir);
    if (found) return found;
    const assetLogo = asExistingPath(path.join("assets", "logos", filename), APP_ROOT);
    if (assetLogo) return assetLogo;
    const cached = asExistingPath(path.join("cache", "logos", filename), APP_ROOT);
    if (cached) return cached;
  }
  if (mapEntry?.localPath) {
    return asExistingPath(mapEntry.localPath, APP_ROOT) || asExistingPath(mapEntry.localPath, BRAIN_ROOT);
  }
  return "";
}

function resolveLogos(spec, workdir, htmlDir, logoMap) {
  const warnings = [];
  const warnedKeys = new Set();
  const brandLogo = logoMap?.brand?.nghienaiLogomark || "assets/nghienai-logo-mark.svg";
  const brandLogoPath =
    asExistingPath(spec.style.logo, workdir) ||
    asExistingPath(spec.style.logo, APP_ROOT) ||
    asExistingPath(spec.style.logo, BRAIN_ROOT) ||
    asExistingPath(brandLogo, APP_ROOT) ||
    asExistingPath(brandLogo, BRAIN_ROOT);

  if (!brandLogoPath) {
    throw new Error(`Missing NghienAI logo. Expected style.logo or ${brandLogo}`);
  }

  spec.style.logo = toHtmlPath(brandLogoPath, htmlDir);

  spec.items = spec.items.map((item) => {
    const key = String(item.logoKey || "").trim().toLowerCase();
    const mapEntry = key ? logoMap?.logos?.[key] : null;
    const explicitLogo =
      asExistingPath(item.logo, workdir) ||
      asExistingPath(item.logo, BRAIN_ROOT) ||
      asExistingPath(item.logo, APP_ROOT);
    const cachedLogo = key ? findCachedLogo(workdir, key, mapEntry) : "";
    const logoPath = explicitLogo || cachedLogo;

    if (logoPath) {
      return { ...item, logo: toHtmlPath(logoPath, htmlDir), monogram: item.monogram || mapEntry?.fallbackMonogram || item.company.slice(0, 1) };
    }

    if (key && !warnedKeys.has(key)) {
      const lookup = mapEntry?.lobehub || `https://lobehub.com/icons/${key}`;
      warnings.push(`Logo "${key}" missing in ${path.join(workdir, "logos")}; used monogram. Lookup: ${lookup}`);
      warnedKeys.add(key);
    }

    return {
      ...item,
      logo: "",
      monogram: item.monogram || mapEntry?.fallbackMonogram || item.company.slice(0, 1) || "?"
    };
  });

  return warnings;
}

function pngSize(filePath) {
  const buffer = fs.readFileSync(filePath);
  const signature = buffer.subarray(0, 8).toString("hex");
  if (signature !== "89504e470d0a1a0a") throw new Error(`Output is not a PNG: ${filePath}`);
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20)
  };
}

function runNode(script, args, cwd) {
  const result = spawnSync(process.execPath, [script, ...args], {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"]
  });
  if (result.status !== 0) {
    throw new Error(`${path.basename(script)} failed:\n${result.stderr || result.stdout}`);
  }
  return `${result.stdout || ""}${result.stderr || ""}`.trim();
}

function main() {
  const args = parseArgs(process.argv);
  if (args.help || !args.workdir) {
    usage();
    process.exit(args.help ? 0 : 1);
  }

  const workdir = path.resolve(args.workdir);
  const specPath = path.resolve(workdir, args.spec || "visual-spec.json");
  const htmlPath = path.resolve(workdir, args.html || "visual.html");
  const pngPath = path.resolve(workdir, args.png || "visual.png");
  const templatePath = path.resolve(args.template || DEFAULT_TEMPLATE);
  const logoMapPath = path.resolve(args["logo-map"] || DEFAULT_LOGO_MAP);

  if (!fs.existsSync(workdir)) throw new Error(`Workdir not found: ${workdir}`);
  if (!fs.existsSync(specPath)) throw new Error(`Spec not found: ${specPath}`);
  if (!fs.existsSync(templatePath)) throw new Error(`Template not found: ${templatePath}`);
  if (!fs.existsSync(logoMapPath)) throw new Error(`Logo map not found: ${logoMapPath}`);
  if (!fs.existsSync(RENDER_SCRIPT)) throw new Error(`Render script not found: ${RENDER_SCRIPT}`);

  const spec = normalizeSpec(readJson(specPath));
  const logoMap = readJson(logoMapPath);
  const warnings = resolveLogos(spec, workdir, path.dirname(htmlPath), logoMap);
  const template = fs.readFileSync(templatePath, "utf8");
  fs.writeFileSync(htmlPath, injectSpec(template, spec));
  console.log(`Built ${htmlPath}`);

  if (args["no-render"] === "true") {
    warnings.forEach((warning) => console.warn(`Warning: ${warning}`));
    return;
  }

  const width = Number(spec.canvas.width || 1200);
  const height = Number(spec.canvas.height || 900);
  const renderOutput = runNode(RENDER_SCRIPT, [
    "--input", htmlPath,
    "--output", pngPath,
    "--width", String(width),
    "--height", String(height)
  ], APP_ROOT);
  if (renderOutput) console.log(renderOutput);

  const actual = pngSize(pngPath);
  if (actual.width !== width || actual.height !== height) {
    throw new Error(`PNG size mismatch: expected ${width}x${height}, got ${actual.width}x${actual.height}`);
  }

  warnings.forEach((warning) => console.warn(`Warning: ${warning}`));
  console.log(`Verified PNG ${actual.width}x${actual.height}: ${pngPath}`);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
