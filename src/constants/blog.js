import { BLOG_POSTS } from "./blogPosts.js";

// Blog helpers. Posts edited/added in Admin → Blog are stored in
// the database as plain text (heading line + "====" underline,
// "- " bullets, blank line between paragraphs) and merged over
// the built-in guide posts from blogPosts.js by slug.

export const slugify = (text) =>
  String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

const titleCaseHeading = (heading) => {
  if (heading.upper !== undefined) return heading;
  if (heading.toUpperCase() !== heading) return heading;
  return heading
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\b(The|A|An|To|For|Of|In|On|And|Or)\b/g, (w, _g, offset) =>
      offset === 0 ? w : w.toLowerCase(),
    )
    .replace(/\bAi\b/g, "AI")
    .replace(/\bCsv\b/g, "CSV")
    .replace(/\bSeo\b/g, "SEO")
    .replace(/\bApk\b/g, "APK")
    .replace(/\bUrl\b/g, "URL");
};

// Older guide text used long dash runs as separators, e.g.
// "Who this guide is for --------------------- This guide is for..."
// Never show those break lines: turn the label into a proper heading
// and the rest into a paragraph or bullet list, whichever fits.
const headingIcon = (heading) => {
  const h = heading.toLowerCase();
  if (h.includes("who this guide")) return "👥 ";
  if (h.includes("what you need")) return "🧰 ";
  if (h.includes("warning") || h.includes("mistakes")) return "⚠️ ";
  if (h.includes("need help")) return "📞 ";
  if (h.includes("good news")) return "🎉 ";
  if (h.includes("tip")) return "💡 ";
  if (h.includes("urdu")) return "🗣️ ";
  if (h.includes("android") || h.includes("app does not appear")) return "📱 ";
  if (h.includes("website")) return "🌐 ";
  if (h.includes("step")) return "🪜 ";
  if (h.includes("method")) return "✅ ";
  return "";
};

const formatHeading = (raw) => {
  let heading = raw.trim().replace(/[:\s]+$/, "");
  if (/^who this guide is for$/i.test(heading)) heading = "Who This Guide Is For";
  else heading = titleCaseHeading(heading);
  return `${headingIcon(heading)}${heading}`;
};

const splitNumbered = (text) => {
  if (!/^1\.\s/.test(text)) return null;
  const items = text
    .split(/\s+(?=\d+\.\s)/)
    .map((item) => item.replace(/^\d+\.\s*/, "").trim())
    .filter(Boolean);
  return items.length > 1 ? items : null;
};

export const cleanDescription = (description) =>
  String(description || "")
    .replace(/^who this guide is for\s*-{4,}\s*/i, "")
    .replace(/\s*-{4,}\s*/g, ": ")
    .replace(/\s+/g, " ")
    .trim();

export const cleanBlocks = (blocks) => {
  const out = [];
  for (const block of blocks || []) {
    if (block.type === "ul") {
      out.push({
        type: "ul",
        items: (block.items || []).map((item) =>
          String(item).replace(/\s*-{4,}\s*/g, " ").replace(/\s+/g, " ").trim(),
        ),
      });
      continue;
    }
    const text = String(block.text || "").trim();
    if (block.type === "h2") {
      out.push({ type: "h2", text: text.replace(/\s*-{4,}\s*/g, " ").trim() });
      continue;
    }
    // A paragraph that is only a dash separator plus trailing text.
    const dashOnly = text.match(/^-{4,}\s*(.*)$/s);
    if (dashOnly) {
      if (dashOnly[1].trim()) out.push({ type: "p", text: dashOnly[1].trim() });
      continue;
    }
    const labelled = text.match(/^(.{3,90}?)\s*-{4,}\s*(.*)$/s);
    const label = labelled ? labelled[1].trim() : "";
    const labelIsHeading =
      labelled &&
      (label.toUpperCase() === label ||
        /^who this guide is for$/i.test(label) ||
        label.endsWith("?"));
    if (!labelIsHeading) {
      out.push({ ...block, text: text.replace(/\s*-{4,}\s*/g, " ").trim() });
      continue;
    }
    out.push({ type: "h2", text: formatHeading(label) });
    const rest = labelled[2].trim();
    if (!rest) continue;
    const numbered = splitNumbered(rest);
    if (numbered) {
      out.push({ type: "ul", items: numbered });
      continue;
    }
    const contact = rest.match(
      /^(.*?contact SaleemiExpert:)\s*Website:\s*(\S+)\s+WhatsApp:\s*(.+?)\s+Email:\s*(\S+)\s*(.*)$/s,
    );
    if (contact) {
      out.push({ type: "p", text: contact[1].trim() });
      out.push({
        type: "ul",
        items: [
          `Website: ${contact[2]}`,
          `WhatsApp: ${contact[3].trim()}`,
          `Email: ${contact[4]}`,
        ],
      });
      if (contact[5].trim()) out.push({ type: "p", text: contact[5].trim() });
      continue;
    }
    out.push({ type: "p", text: rest });
  }
  return out;
};

export const cleanHtmlSeparators = (html) =>
  String(html || "").replace(/\s*-{4,}\s*/g, " ");

// Plain-text guide format -> render blocks [{type:'h2'|'p'|'ul'}]
export const parseGuideText = (text) => {
  const lines = String(text || "").split("\n");
  const blocks = [];
  let para = [];
  let bullets = [];
  const flushPara = () => {
    if (para.length) blocks.push({ type: "p", text: para.join(" ").trim() });
    para = [];
  };
  const flushBullets = () => {
    if (bullets.length) blocks.push({ type: "ul", items: bullets });
    bullets = [];
  };
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const stripped = line.trim();
    const next = (lines[i + 1] || "").trim();
    if (stripped && /^(={3,}|-{4,})$/.test(next)) {
      flushPara();
      flushBullets();
      blocks.push({ type: "h2", text: titleCaseHeading(stripped) });
      i += 1;
      continue;
    }
    if (!stripped) {
      flushPara();
      flushBullets();
      continue;
    }
    if (stripped.startsWith("- ") || stripped.startsWith("• ")) {
      flushPara();
      bullets.push(stripped.slice(2).trim());
      continue;
    }
    if (bullets.length && /^\s/.test(line)) {
      bullets[bullets.length - 1] += ` ${stripped}`;
      continue;
    }
    flushBullets();
    para.push(stripped);
  }
  flushPara();
  flushBullets();
  return cleanBlocks(blocks);
};

// Render blocks -> plain-text guide format (for the admin editor)
export const blocksToText = (blocks) =>
  (blocks || [])
    .map((block) => {
      if (block.type === "h2") return `${block.text}\n${"=".repeat(Math.max(3, block.text.length))}`;
      if (block.type === "ul") return block.items.map((item) => `- ${item}`).join("\n");
      return block.text;
    })
    .join("\n\n");

// Content saved from the rich text editor is HTML; older content
// is the plain-text guide format parsed above.
export const isHtmlContent = (content) => /^\s*</.test(String(content || ""));

const escapeHtml = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Render blocks -> HTML (to open a built-in guide in the editor)
export const blocksToHtml = (blocks) =>
  cleanBlocks(blocks)
    .map((block) => {
      if (block.type === "h2") return `<h2>${escapeHtml(block.text)}</h2>`;
      if (block.type === "ul")
        return `<ul>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
      return `<p>${escapeHtml(block.text)}</p>`;
    })
    .join("\n");

export const stripTags = (html) =>
  String(html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

export const readMinutesFor = (blocks) => {
  const words = (blocks || []).reduce(
    (sum, b) =>
      sum +
      (b.text ? b.text.split(/\s+/).length : 0) +
      (b.items ? b.items.join(" ").split(/\s+/).length : 0),
    0,
  );
  return Math.max(2, Math.round(words / 200));
};

// Merge database posts over built-in guides.
// Returns visible posts; deleted database rows hide built-ins.
export const mergeBlogPosts = (dbPosts) => {
  const bySlug = new Map();
  for (const post of BLOG_POSTS) {
    bySlug.set(post.slug, {
      ...post,
      description: cleanDescription(post.description),
      blocks: cleanBlocks(post.blocks),
      source: "builtin",
    });
  }
  for (const row of dbPosts || []) {
    if (row.deleted) {
      bySlug.delete(row.slug);
      continue;
    }
    const html = isHtmlContent(row.content) ? cleanHtmlSeparators(row.content) : null;
    const blocks = html ? [] : parseGuideText(row.content);
    bySlug.set(row.slug, {
      slug: row.slug,
      title: row.title,
      description: cleanDescription(row.description),
      category: row.category || "Guides",
      date: row.date || "",
      content: row.content || "",
      html,
      blocks,
      readMinutes: html
        ? Math.max(2, Math.round(stripTags(html).split(/\s+/).length / 200))
        : readMinutesFor(blocks),
      source: bySlug.has(row.slug) ? "edited" : "custom",
    });
  }
  return [...bySlug.values()];
};

// Slugs of built-in guides currently hidden by a deleted row.
export const hiddenBuiltinSlugs = (dbPosts) =>
  (dbPosts || [])
    .filter((row) => row.deleted && BLOG_POSTS.some((p) => p.slug === row.slug))
    .map((row) => row.slug);
