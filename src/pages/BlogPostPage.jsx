import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { usePageMeta } from "../hooks/usePageMeta";
import { mergeBlogPosts } from "../constants/blog";
import { fetchBlogPosts } from "../services/api";

// One blog guide page. Article structured data is injected so
// Google can index it as an article; the closing CTA links to
// Online Classes, Free Downloads and Services.

// Strip anything unsafe from admin-written HTML before rendering.
const sanitizeHtml = (html) => {
  const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
  doc.querySelectorAll("script, iframe, object, embed, form, link, meta").forEach((el) => el.remove());
  doc.querySelectorAll("*").forEach((el) => {
    [...el.attributes].forEach((attr) => {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith("on") || ((name === "href" || name === "src") && val.startsWith("javascript:"))) {
        el.removeAttribute(attr.name);
      }
    });
    if (el.tagName === "IMG") {
      el.setAttribute("style", `${el.getAttribute("style") || ""};max-width:100%;height:auto;border-radius:12px;`);
    }
    if (el.tagName === "A") {
      el.setAttribute("style", `${el.getAttribute("style") || ""};color:#1C9BEC;`);
    }
  });
  return doc.body.innerHTML;
};

const blogContentCss = `
.blog-content { color:#d1d5db; font-size:1.16rem; line-height:1.85; overflow-wrap:anywhere; }
.blog-content h1 { color:#fff; font-size:2rem; font-weight:900; line-height:1.25; margin:2.2rem 0 1rem; }
.blog-content h2 { color:#fff; font-size:1.45rem; font-weight:800; line-height:1.3; margin:2.4rem 0 0.9rem; }
.blog-content h3 { color:#fff; font-size:1.2rem; font-weight:800; margin:1.8rem 0 0.7rem; }
.blog-content p { margin-bottom:1.2rem; }
.blog-content ul, .blog-content ol { margin:0 0 1.2rem 1.4rem; display:flex; flex-direction:column; gap:0.5rem; }
.blog-content blockquote { border-left:4px solid #1C9BEC; padding:0.4rem 1.1rem; margin:1.4rem 0; color:#e5e7eb; background:rgba(28,155,236,0.07); border-radius:0 12px 12px 0; }
.blog-content img { max-width:100%; height:auto; border-radius:12px; margin:0.6rem 0; }
.blog-content table { width:100%; border-collapse:collapse; margin:1.2rem 0; font-size:1.05rem; display:block; overflow-x:auto; }
.blog-content td, .blog-content th { border:1px solid rgba(255,255,255,0.2); padding:10px; }
.blog-content hr { border:none; border-top:1px solid rgba(255,255,255,0.15); margin:2rem 0; }
.blog-content a { color:#1C9BEC; }
`;


// Inline markdown used by built-in blog posts: [label](/path),
// **bold** and `code`. Only internal paths and https links render.
const renderInline = (text) => {
  const parts = String(text || "").split(
    /(\[[^\]]+\]\((?:\/[^)\s]+|https:\/\/[^)\s]+)\)|\*\*[^*]+\*\*|`[^`]+`)/g,
  );
  return parts.map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\((\/[^)\s]+|https:\/\/[^)\s]+)\)$/);
    if (link) {
      const style = { color: "#1C9BEC", fontWeight: 700 };
      return link[2].startsWith("/") ? (
        <Link key={i} to={link[2]} style={style}>{link[1]}</Link>
      ) : (
        <a key={i} href={link[2]} style={style} target="_blank" rel="noreferrer">{link[1]}</a>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} style={{ color: "#ffffff" }}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={i} style={{ background: "rgba(28,155,236,0.12)", padding: "1px 6px", borderRadius: "6px", fontSize: "0.92em" }}>
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
};

export const BlogPostPage = () => {
  const { slug } = useParams();
  const [posts, setPosts] = useState(() => mergeBlogPosts([]));
  useEffect(() => {
    fetchBlogPosts()
      .then((rows) => setPosts(mergeBlogPosts(rows)))
      .catch(() => {});
  }, []);
  const post = posts.find((p) => p.slug === slug);

  usePageMeta({
    title: post
      ? `${post.title} | SaleemiExpert`
      : "Guide Not Found | SaleemiExpert",
    description: post
      ? post.description
      : "This guide could not be found. Browse all free guides on the SaleemiExpert blog.",
    robots: post ? undefined : "noindex",
  });

  useEffect(() => {
    if (!post) return undefined;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      author: {
        "@type": "Person",
        name: "Haroon Saleemi",
        url: "https://www.saleemiexpert.com/about",
      },
      publisher: {
        "@type": "Organization",
        name: "SaleemiExpert",
        url: "https://www.saleemiexpert.com/",
      },
      mainEntityOfPage: `https://www.saleemiexpert.com/blog/${post.slug}`,
    });
    document.head.appendChild(script);
    return () => script.remove();
  }, [post]);

  if (!post) {
    return (
      <div
        style={{
          backgroundColor: "#050816",
          padding: "10rem 1.5rem 5rem",
          textAlign: "center",
        }}
      >
        <h1 style={{ color: "#ffffff", fontSize: "2rem", marginBottom: "1rem" }}>
          Guide not found
        </h1>
        <Link to="/blog" style={{ color: "#1C9BEC", fontWeight: 700 }}>
          ← Browse all guides
        </Link>
      </div>
    );
  }

  const related = posts.filter((p) => p.slug !== post.slug)
    .sort((a, b) =>
      a.category === post.category ? -1 : b.category === post.category ? 1 : 0,
    )
    .slice(0, 3);

  return (
    <div style={{ backgroundColor: "#050816", paddingTop: "7rem" }}>
      <article
        style={{
          // Fill the screen width on every device instead of leaving
          // large empty bands at the sides on wide monitors.
          width: "min(96vw, 1600px)",
          boxSizing: "border-box",
          margin: "0 auto",
          padding: "2rem clamp(1rem, 3vw, 3rem) 4rem",
        }}
      >
        <Link
          to="/blog"
          style={{ color: "#1C9BEC", fontWeight: 700, fontSize: "0.92rem" }}
        >
          ← All guides
        </Link>
        <div style={{ marginTop: "1.5rem", marginBottom: "1rem" }}>
          <span
            style={{
              padding: "4px 12px",
              borderRadius: "999px",
              backgroundColor: "rgba(28,155,236,0.14)",
              color: "#1C9BEC",
              fontSize: "0.72rem",
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {post.category}
          </span>
        </div>
        <h1
          style={{
            color: "#ffffff",
            fontSize: "clamp(1.9rem, 4.5vw, 3rem)",
            fontWeight: 900,
            lineHeight: 1.18,
            marginBottom: "1rem",
          }}
        >
          {post.title}
        </h1>
        <p
          style={{
            color: "#6b7280",
            fontSize: "0.92rem",
            fontWeight: 600,
            marginBottom: "2.5rem",
          }}
        >
          By Haroon Saleemi · {post.readMinutes} min read
        </p>

        {post.html ? (
          <>
            <style>{blogContentCss}</style>
            <div
              className="blog-content"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.html) }}
            />
          </>
        ) : null}
        {!post.html && post.blocks.map((block, i) => {
          if (block.type === "h2") {
            return (
              <h2
                key={i}
                style={{
                  color: "#ffffff",
                  fontSize: "1.45rem",
                  fontWeight: 800,
                  lineHeight: 1.3,
                  marginTop: "2.4rem",
                  marginBottom: "0.9rem",
                }}
              >
                {renderInline(block.text)}
              </h2>
            );
          }
          if (block.type === "ul") {
            return (
              <ul
                key={i}
                style={{
                  listStyle: "none",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.6rem",
                  marginBottom: "1.2rem",
                }}
              >
                {block.items.map((item, j) => (
                  <li
                    key={j}
                    style={{
                      display: "flex",
                      gap: "0.7rem",
                      color: "#d1d5db",
                      fontSize: "1.16rem",
                      lineHeight: 1.8,
                    }}
                  >
                    <span style={{ color: "#1C9BEC", flexShrink: 0 }}>✓</span>
                    <span>{renderInline(item)}</span>
                  </li>
                ))}
              </ul>
            );
          }
          return (
            <p
              key={i}
              style={{
                color: "#d1d5db",
                fontSize: "1.16rem",
                lineHeight: 1.85,
                marginBottom: "1.2rem",
              }}
            >
              {renderInline(block.text)}
            </p>
          );
        })}

        {/* CTA */}
        <div
          style={{
            marginTop: "3rem",
            padding: "2rem",
            borderRadius: "1.25rem",
            border: "1px solid rgba(28,155,236,0.4)",
            backgroundColor: "rgba(28,155,236,0.07)",
            textAlign: "center",
          }}
        >
          <h2
            style={{
              color: "#ffffff",
              fontSize: "1.5rem",
              fontWeight: 900,
              marginBottom: "0.7rem",
            }}
          >
            Want to learn this live, 1-on-1?
          </h2>
          <p
            style={{
              color: "#9ca3af",
              lineHeight: 1.7,
              marginBottom: "1.5rem",
            }}
          >
            Join Haroon Saleemi's live online classes, download the free
            guides, or get your store work done for you.
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.8rem",
              justifyContent: "center",
            }}
          >
            <Link to="/online-classes" style={ctaPrimary}>
              🎓 Online Classes
            </Link>
            <Link to="/downloads" style={ctaSecondary}>
              📥 Free Downloads
            </Link>
            <Link to="/services" style={ctaSecondary}>
              🛍️ E-Commerce Services
            </Link>
          </div>
        </div>

        {/* Related guides */}
        <h2
          style={{
            color: "#ffffff",
            fontSize: "1.45rem",
            fontWeight: 800,
            marginTop: "3rem",
            marginBottom: "1.2rem",
          }}
        >
          More free guides
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))",
            gap: "0.8rem",
          }}
        >
          {related.map((rel) => (
            <Link
              key={rel.slug}
              to={`/blog/${rel.slug}`}
              style={{
                padding: "1.1rem 1.4rem",
                borderRadius: "1rem",
                border: "1px solid rgba(255,255,255,0.1)",
                backgroundColor: "rgba(255,255,255,0.04)",
                color: "#ffffff",
                fontWeight: 700,
                textDecoration: "none",
                display: "flex",
                justifyContent: "space-between",
                gap: "1rem",
                alignItems: "center",
              }}
            >
              <span>{rel.title}</span>
              <span style={{ color: "#1C9BEC", flexShrink: 0 }}>→</span>
            </Link>
          ))}
        </div>
      </article>
    </div>
  );
};

const ctaPrimary = {
  padding: "13px 26px",
  borderRadius: "999px",
  background: "linear-gradient(135deg, #0F7BC4, #1C9BEC)",
  color: "#ffffff",
  fontWeight: 800,
  textDecoration: "none",
  fontSize: "0.95rem",
};

const ctaSecondary = {
  padding: "13px 26px",
  borderRadius: "999px",
  border: "1px solid rgba(28,155,236,0.55)",
  backgroundColor: "rgba(28,155,236,0.1)",
  color: "#BFE3FB",
  fontWeight: 800,
  textDecoration: "none",
  fontSize: "0.95rem",
};
