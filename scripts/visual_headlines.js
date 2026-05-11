"use strict";

const MAX_HEADLINE_CHARS = 76;

const VISUAL_HEADLINE_RULES = [
  {
    match: /\bgpt-?5\.5\b.*\b(chatgpt|default|mặc định)\b/i,
    headline: "GPT-5.5 là model mặc định của ChatGPT"
  },
  {
    match: /\b(caisi|nist|pre[- ]?deployment|pre[- ]?release|test.*model|frontier)\b/i,
    headline: "Chính phủ Mỹ được test trước AI"
  },
  {
    match: /\b(pentagon|war department|classified|il6|il7|quốc phòng|defense)\b/i,
    headline: "Đưa AI vào hạ tầng Quốc Phòng"
  },
  {
    match: /\b(enterprise ai services|blackstone|goldman|hellman|company|công ty ai)\b/i,
    headline: "Anthropic lập công ty AI mới"
  },
  {
    match: /\banthropic\b.*\b(finance|financial|insurance|compute|colossus|spacex|xai)\b/i,
    headline: "Anthropic lập công ty AI mới"
  },
  {
    match: /\b(grok\s*4\.3|xai)\b/i,
    headline: "xAI tung Grok 4.3"
  }
];

function cleanWhitespace(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function truncateHeadline(value, maxChars = MAX_HEADLINE_CHARS) {
  const headline = cleanWhitespace(value);
  if ([...headline].length <= maxChars) return headline;

  const words = headline.split(" ");
  let output = "";
  for (const word of words) {
    const next = output ? `${output} ${word}` : word;
    if ([...next].length > maxChars - 1) break;
    output = next;
  }
  return output ? `${output}…` : [...headline].slice(0, maxChars - 1).join("") + "…";
}

function normalizeVisualHeadline(item) {
  const haystack = cleanWhitespace([
    item?.company,
    item?.headline,
    item?.desc,
    item?.copyHeadline,
    item?.visualHeadline
  ].filter(Boolean).join(" "));

  for (const rule of VISUAL_HEADLINE_RULES) {
    if (rule.match.test(haystack)) return rule.headline;
  }

  return truncateHeadline(item?.visualHeadline || item?.headline || "");
}

function applyVisualHeadlines(items) {
  return (items || []).map((item) => ({
    ...item,
    headline: normalizeVisualHeadline(item)
  }));
}

module.exports = {
  MAX_HEADLINE_CHARS,
  normalizeVisualHeadline,
  applyVisualHeadlines
};
