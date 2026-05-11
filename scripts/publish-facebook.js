#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const DEFAULT_GRAPH_VERSION = "v24.0";

function parseArgs(argv) {
  const args = {
    graphVersion: process.env.META_GRAPH_VERSION || DEFAULT_GRAPH_VERSION,
    dryRun: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];

    if (arg === "--dry-run") {
      args.dryRun = true;
    } else if (arg === "--page-id") {
      args.pageId = argv[++i];
    } else if (arg === "--caption") {
      args.caption = argv[++i];
    } else if (arg === "--image") {
      args.image = argv[++i];
    } else if (arg === "--graph-version") {
      args.graphVersion = argv[++i];
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return args;
}

function readText(filePath, label) {
  if (!filePath) {
    throw new Error(`Missing --${label} path.`);
  }

  const absolute = path.resolve(process.cwd(), filePath);
  return {
    absolute,
    value: fs.readFileSync(absolute, "utf8").trim(),
  };
}

function resolveFile(filePath, label) {
  if (!filePath) {
    throw new Error(`Missing --${label} path.`);
  }

  const absolute = path.resolve(process.cwd(), filePath);
  fs.accessSync(absolute, fs.constants.R_OK);
  return absolute;
}

async function graphJson(graphVersion, endpoint, accessToken, params = {}) {
  const url = new URL(`https://graph.facebook.com/${graphVersion}/${endpoint}`);
  url.searchParams.set("access_token", accessToken);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url);
  const body = await response.json().catch(() => null);
  if (!response.ok || body?.error) {
    throw new Error(`${endpoint} failed: ${JSON.stringify(body)}`);
  }

  return body;
}

async function resolvePageAccessToken(graphVersion, pageId, inputToken) {
  try {
    const page = await graphJson(graphVersion, pageId, inputToken, {
      fields: "id,name,link",
    });
    return {
      accessToken: inputToken,
      page,
      source: "provided_page_token",
    };
  } catch (error) {
    const accounts = await graphJson(graphVersion, "me/accounts", inputToken, {
      fields: "id,name,access_token,tasks",
    });
    const page = accounts.data?.find((item) => item.id === pageId);

    if (!page?.access_token) {
      throw new Error(
        `Cannot resolve Page access token for ${pageId}: ${error.message}`,
      );
    }

    return {
      accessToken: page.access_token,
      page,
      source: "resolved_from_user_token",
    };
  }
}

async function publishPhoto({ graphVersion, pageId, accessToken, caption, imagePath }) {
  const file = fs.openAsBlob
    ? await fs.openAsBlob(imagePath)
    : new Blob([fs.readFileSync(imagePath)]);

  const form = new FormData();
  form.append("access_token", accessToken);
  form.append("message", caption);
  form.append("published", "true");
  form.append("source", file, path.basename(imagePath));

  const response = await fetch(`https://graph.facebook.com/${graphVersion}/${pageId}/photos`, {
    method: "POST",
    body: form,
  });

  const body = await response.json().catch(() => null);
  if (!response.ok || body?.error) {
    throw new Error(`photo publish failed: ${JSON.stringify(body)}`);
  }

  return body;
}

function publicPostUrl(result) {
  const postId = result.post_id || result.id;
  return postId ? `https://www.facebook.com/${postId}` : "";
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const inputToken =
    process.env.NGHIEN_NGO_META_PAGE_ACCESS_TOKEN ||
    process.env.META_PAGE_ACCESS_TOKEN ||
    process.env.META_USER_ACCESS_TOKEN;
  const pageId = args.pageId || process.env.NGHIEN_NGO_META_PAGE_ID || process.env.META_PAGE_ID;
  const caption = readText(args.caption, "caption");
  const imagePath = resolveFile(args.image, "image");

  const plan = {
    pageId,
    graphVersion: args.graphVersion,
    captionPath: caption.absolute,
    imagePath,
    captionLength: caption.value.length,
    dryRun: args.dryRun,
  };

  if (args.dryRun) {
    console.log(JSON.stringify(plan, null, 2));
    return;
  }

  if (!inputToken) {
    throw new Error("Missing NGHIEN_NGO_META_PAGE_ACCESS_TOKEN environment variable.");
  }
  if (!pageId) {
    throw new Error("Missing --page-id or NGHIEN_NGO_META_PAGE_ID.");
  }

  const resolved = await resolvePageAccessToken(args.graphVersion, pageId, inputToken);
  console.log(`Page OK: ${resolved.page.name} (${resolved.page.id}) via ${resolved.source}`);

  const result = await publishPhoto({
    graphVersion: args.graphVersion,
    pageId,
    accessToken: resolved.accessToken,
    caption: caption.value,
    imagePath,
  });

  console.log(`Facebook photo post published: ${JSON.stringify(result)}`);
  const url = publicPostUrl(result);
  if (url) {
    console.log(`Facebook public URL: ${url}`);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
