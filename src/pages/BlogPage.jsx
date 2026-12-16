import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { usePageMeta } from "../hooks/usePageMeta";
import { SectionHeader } from "../components/SectionHeader";
import { mergeBlogPosts } from "../constants/blog";
import { fetchBlogPosts } from "../services/api";

// Blog index — guides as indexable pages for Google ranking.
// Content lives in src/constants/blogPosts.js (converted from the
// free download guides); each card links to /blog/:slug.

const inner = { width: "100%", padding: "0 clamp(1.5rem, 5vw, 6rem)" };

export const BlogPage = () => {
  const [posts, setPosts] = useState(() => mergeBlogPosts([]));
  useEffect(() => {
    fetchBlogPosts()
      .then((rows) => setPosts(mergeBlogPosts(rows)))
      .catch(() => {});
  }, []);
  usePageMeta({
    title: "Blog — Shopify, WooCommerce & Freelancing Guides | SaleemiExpert",
    description:
      "Free guides by SaleemiExpert: Shopify and WooCommerce bulk uploading, dropshipping store setup, Fiverr, Upwork and LinkedIn growth, and AI tools for freelancers.",
  });

  return (
    <div style={{ backgroundColor: "#050816", paddingTop: "7rem" }}>
      <section style={{ width: "100%", padding: "2rem 0 4rem" }}>
        <div style={inner}>
          <SectionHeader
            eyebrow="Blog"
            title="Guides & Tutorials"
            subtitle="Practical, step-by-step guides on Shopify, WooCommerce, freelancing and AI tools — free to read, no sign-up."
          />
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "1.5rem",
              justifyContent: "center",
            }}
          >
            {posts.map((post) => (
              <Link
                key={post.slug}
                to={`/blog/${post.slug}`}
                style={{
                  width: "min(380px, 100%)",
                  padding: "1.75rem",
                  borderRadius: "1.25rem",
                  border: "1px solid rgba(255,255,255,0.1)",
                  backgroundColor: "rgba(255,255,255,0.04)",
                  textDecoration: "none",
                  display: "flex",
                  flexDirection: "column",
                  transition:
                    "transform 0.3s, box-shadow 0.3s, border-color 0.3s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform =
                    "translateY(-8px) scale(1.03)";
                  e.currentTarget.style.boxShadow =
                    "0 20px 60px rgba(28,155,236,0.19)";
                  e.currentTarget.style.borderColor = "rgba(28,155,236,0.55)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0) scale(1)";
                  e.currentTarget.style.boxShadow = "none";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                }}
              >
                <span
                  style={{
                    alignSelf: "flex-start",
                    padding: "4px 12px",
                    borderRadius: "999px",
                    backgroundColor: "rgba(28,155,236,0.14)",
                    color: "#1C9BEC",
                    fontSize: "0.72rem",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    marginBottom: "1rem",
                  }}
                >
                  {post.category}
                </span>
                <h2
                  style={{
                    color: "#ffffff",
                    fontSize: "1.25rem",
                    fontWeight: 800,
                    lineHeight: 1.35,
                    marginBottom: "0.7rem",
                  }}
                >
                  {post.title}
                </h2>
                <p
                  style={{
                    color: "#9ca3af",
                    fontSize: "0.92rem",
                    lineHeight: 1.65,
                    flex: 1,
                  }}
                >
                  {post.description}
                </p>
                <div
                  style={{
                    marginTop: "1.25rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    color: "#6b7280",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                  }}
                >
                  <span>{post.readMinutes} min read</span>
                  <span style={{ color: "#1C9BEC", fontWeight: 800 }}>
                    Read guide →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
