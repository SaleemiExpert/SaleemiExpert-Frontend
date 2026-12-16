import { BLOG_POSTS } from "./blogPosts";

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
    .replace(/\bAi\b/g, "AI")
    .replace(/\bCsv\b/g, "CSV")
    .replace(/\bSeo\b/g, "SEO");
};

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
    if (stripped && /^={3,}$/.test(next)) {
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
  return blocks;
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
  (blocks || [])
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
    bySlug.set(post.slug, { ...post, source: "builtin" });
  }
  for (const row of dbPosts || []) {
    if (row.deleted) {
      bySlug.delete(row.slug);
      continue;
    }
    const html = isHtmlContent(row.content) ? row.content : null;
    const blocks = html ? [] : parseGuideText(row.content);
    bySlug.set(row.slug, {
      slug: row.slug,
      title: row.title,
      description: row.description,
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
