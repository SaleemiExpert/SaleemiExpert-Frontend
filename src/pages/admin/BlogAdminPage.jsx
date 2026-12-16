import { useCallback, useEffect, useState } from "react";
import {
  fetchBlogPosts,
  upsertBlogPost,
  deleteBlogPostRow,
} from "../../services/api";
import { BLOG_POSTS } from "../../constants/blogPosts";
import {
  mergeBlogPosts,
  hiddenBuiltinSlugs,
  blocksToText,
  slugify,
} from "../../constants/blog";

// Admin → Blog: add, edit and delete blog guide pages.
// Built-in guides live in code; editing one saves your version
// to the database (it replaces the built-in on the website),
// deleting one hides it, and Restore brings the original back.

const inputStyle = {
  width: "100%",
  padding: "11px 16px",
  backgroundColor: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "10px",
  color: "#ffffff",
  fontSize: "0.9rem",
  outline: "none",
  transition: "border-color 0.2s",
  boxSizing: "border-box",
};
const labelStyle = {
  color: "#9ca3af",
  fontSize: "0.8rem",
  fontWeight: 500,
  display: "block",
  marginBottom: "6px",
};
const card = {
  padding: "clamp(1.25rem, 2vw, 2rem)",
  borderRadius: "16px",
  backgroundColor: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
  marginBottom: "2rem",
};
const focus = (e) => (e.currentTarget.style.borderColor = "#1C9BEC");
const blur = (e) =>
  (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)");

const btn = (bg, color = "#ffffff") => ({
  padding: "9px 18px",
  borderRadius: "999px",
  border: "none",
  background: bg,
  color,
  fontWeight: 700,
  fontSize: "0.85rem",
  cursor: "pointer",
});

const EMPTY = { slug: "", title: "", category: "Guides", description: "", content: "" };

export const BlogAdminPage = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null); // null = list view
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setRows(await fetchBlogPosts());
    } catch {
      setError("Could not load blog posts from the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const posts = mergeBlogPosts(rows);
  const hidden = hiddenBuiltinSlugs(rows);

  const startAdd = () => {
    setForm({ ...EMPTY });
    setMessage("");
    setError("");
  };

  const startEdit = (post) => {
    setForm({
      slug: post.slug,
      title: post.title,
      category: post.category,
      description: post.description,
      content: post.content || blocksToText(post.blocks),
    });
    setMessage("");
    setError("");
  };

  const save = async () => {
    const slug = form.slug.trim() || slugify(form.title);
    if (!form.title.trim() || !slug) {
      setError("Title is required.");
      return;
    }
    if (!form.content.trim()) {
      setError("Content is required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await upsertBlogPost(slug, {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim() || "Guides",
        date: new Date().toISOString().slice(0, 10),
        content: form.content,
        deleted: false,
      });
      await load();
      setForm(null);
      setMessage(`Saved. Live at saleemiexpert.com/blog/${slug}`);
    } catch {
      setError("Save failed. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (post) => {
    const isBuiltin = BLOG_POSTS.some((p) => p.slug === post.slug);
    const ok = window.confirm(
      isBuiltin
        ? `Delete "${post.title}" from the website? You can restore the original later from this page.`
        : `Delete "${post.title}" permanently?`,
    );
    if (!ok) return;
    setError("");
    try {
      if (isBuiltin) {
        await upsertBlogPost(post.slug, { deleted: true });
      } else {
        await deleteBlogPostRow(post.slug);
      }
      await load();
      setMessage(`Deleted "${post.title}".`);
    } catch {
      setError("Delete failed. Try again.");
    }
  };

  const restore = async (slug) => {
    setError("");
    try {
      await deleteBlogPostRow(slug);
      await load();
      setMessage("Original guide restored.");
    } catch {
      setError("Restore failed. Try again.");
    }
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <div>
          <h1 style={{ color: "#ffffff", fontSize: "1.6rem", fontWeight: 900 }}>
            📝 Blog
          </h1>
          <p style={{ color: "#9ca3af", fontSize: "0.9rem", marginTop: "4px" }}>
            Add, edit or delete the guide pages shown at
            saleemiexpert.com/blog
          </p>
        </div>
        {!form && (
          <button type="button" style={btn("linear-gradient(135deg,#0F7BC4,#1C9BEC)")} onClick={startAdd}>
            + Add New Post
          </button>
        )}
      </div>

      {message && (
        <div style={{ ...card, borderColor: "rgba(16,185,129,0.5)", color: "#6ee7b7", padding: "1rem 1.25rem" }}>
          ✅ {message}
        </div>
      )}
      {error && (
        <div style={{ ...card, borderColor: "rgba(239,68,68,0.5)", color: "#fca5a5", padding: "1rem 1.25rem" }}>
          {error}
        </div>
      )}

      {form ? (
        <div style={card}>
          <h2 style={{ color: "#ffffff", fontSize: "1.15rem", fontWeight: 800, marginBottom: "1.25rem" }}>
            {form.slug ? "Edit Post" : "Add New Post"}
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label style={labelStyle}>Title</label>
              <input
                style={inputStyle}
                value={form.title}
                onFocus={focus}
                onBlur={blur}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. How to Upload Products to Shopify in Bulk"
              />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label style={labelStyle}>Category</label>
                <input
                  style={inputStyle}
                  value={form.category}
                  onFocus={focus}
                  onBlur={blur}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Shopify / WooCommerce / Freelancing…"
                />
              </div>
              <div>
                <label style={labelStyle}>
                  URL slug {form.slug ? "(fixed)" : "(auto from title)"}
                </label>
                <input
                  style={{ ...inputStyle, opacity: form.slug ? 0.6 : 1 }}
                  value={form.slug || slugify(form.title)}
                  disabled={Boolean(form.slug)}
                  onFocus={focus}
                  onBlur={blur}
                  onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Short description (shown on blog list + Google)</label>
              <textarea
                style={{ ...inputStyle, minHeight: "70px", resize: "vertical" }}
                value={form.description}
                onFocus={focus}
                onBlur={blur}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="One or two sentences about this guide."
              />
            </div>
            <div>
              <label style={labelStyle}>Content</label>
              <textarea
                style={{
                  ...inputStyle,
                  minHeight: "420px",
                  resize: "vertical",
                  fontFamily: "monospace",
                  fontSize: "0.85rem",
                  lineHeight: 1.6,
                }}
                value={form.content}
                onFocus={focus}
                onBlur={blur}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder={"Write the guide here.\n\nFor a heading, write the heading line and put ==== under it:\n\nSTEP 1: PREPARE YOUR FILE\n=========================\n\nNormal paragraph text goes here.\n\n- Bullet points start with a dash\n- Like this"}
              />
              <p style={{ color: "#6b7280", fontSize: "0.78rem", marginTop: "6px", lineHeight: 1.6 }}>
                Format: heading line with <b>====</b> under it, bullet lines
                starting with <b>- </b>, blank line between paragraphs.
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
              <button
                type="button"
                style={{ ...btn("linear-gradient(135deg,#0F7BC4,#1C9BEC)"), opacity: saving ? 0.6 : 1 }}
                disabled={saving}
                onClick={save}
              >
                {saving ? "Saving…" : "💾 Save Post"}
              </button>
              <button
                type="button"
                style={btn("rgba(255,255,255,0.08)", "#d1d5db")}
                onClick={() => setForm(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div style={card}>
            {loading ? (
              <p style={{ color: "#9ca3af" }}>Loading posts…</p>
            ) : posts.length === 0 ? (
              <p style={{ color: "#9ca3af" }}>No blog posts yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column" }}>
                {posts.map((post, i) => (
                  <div
                    key={post.slug}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "1rem",
                      flexWrap: "wrap",
                      padding: "1rem 0",
                      borderTop: i === 0 ? "none" : "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <div style={{ minWidth: "220px", flex: 1 }}>
                      <div style={{ color: "#ffffff", fontWeight: 700, fontSize: "0.95rem" }}>
                        {post.title}
                      </div>
                      <div style={{ color: "#6b7280", fontSize: "0.8rem", marginTop: "3px" }}>
                        /blog/{post.slug} · {post.category}
                        {post.source === "edited" && " · edited by you"}
                        {post.source === "custom" && " · added by you"}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <a
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{ ...btn("rgba(255,255,255,0.08)", "#d1d5db"), textDecoration: "none" }}
                      >
                        View
                      </a>
                      <button type="button" style={btn("rgba(28,155,236,0.16)", "#1C9BEC")} onClick={() => startEdit(post)}>
                        ✏️ Edit
                      </button>
                      <button type="button" style={btn("rgba(239,68,68,0.14)", "#f87171")} onClick={() => remove(post)}>
                        🗑 Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {hidden.length > 0 && (
            <div style={card}>
              <h2 style={{ color: "#ffffff", fontSize: "1.05rem", fontWeight: 800, marginBottom: "0.5rem" }}>
                Deleted built-in guides
              </h2>
              <p style={{ color: "#9ca3af", fontSize: "0.85rem", marginBottom: "1rem" }}>
                These guides are hidden from the website. Restore brings the
                original back.
              </p>
              {hidden.map((slug) => {
                const original = BLOG_POSTS.find((p) => p.slug === slug);
                return (
                  <div
                    key={slug}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "1rem",
                      flexWrap: "wrap",
                      padding: "0.7rem 0",
                    }}
                  >
                    <span style={{ color: "#d1d5db", fontSize: "0.92rem" }}>
                      {original?.title || slug}
                    </span>
                    <button type="button" style={btn("rgba(16,185,129,0.16)", "#34d399")} onClick={() => restore(slug)}>
                      ↩ Restore
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
