import { useEffect } from "react";
import { Link } from "react-router-dom";

// Retrigger 2026-12-09: the soft-404 fix commit 48f487e6 never went live on
// Vercel (live bundle was still the older build), so this no-op commit
// re-triggers the Vercel deployment. No behaviour change in this file.

// 404 page — same look as before. NEW 2026-12-09 (Soft 404 fix):
// the page now tells Google not to index it. Before this, a dead URL
// rendered this page with a normal title and a canonical tag inherited
// from the previous page, so Google read it as a real page and flagged
// it "Soft 404". The real 404 HTTP status comes from vercel.json —
// unknown paths no longer rewrite to /index.html.
export const NotFoundPage = () => {
  useEffect(() => {
    document.title = "Page Not Found | SaleemiExpert";

    // robots noindex — this URL must not appear in search results.
    let robots = document.head.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    robots.setAttribute("content", "noindex");

    // A 404 page must not claim a canonical URL. If the visitor came
    // here from a real page, that page's canonical tag is still in
    // <head> — remove it so Google does not treat this dead URL as
    // the canonical version of a real page.
    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (canonical) canonical.remove();
  }, []);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "6rem 1.5rem", backgroundColor: "#050816" }}>
      <div style={{ position: "relative", marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "10rem", fontWeight: 900, color: "rgba(255,255,255,0.04)", lineHeight: 1, userSelect: "none" }}>404</h1>
        <p style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3.75rem", fontWeight: 900, color: "#22d3ee" }}>404</p>
      </div>
      <h2 style={{ color: "#ffffff", fontSize: "1.875rem", fontWeight: 700, marginBottom: "1rem" }}>Page Not Found</h2>
      <p style={{ color: "#9ca3af", marginBottom: "2.5rem", maxWidth: "28rem" }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" style={{
        padding: "16px 32px", fontWeight: 700, backgroundColor: "#06b6d4",
        color: "#ffffff", borderRadius: "0.75rem", textDecoration: "none", transition: "background-color 0.2s",
      }}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = "#22d3ee"}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = "#06b6d4"}
      >
        ← Back to Home
      </Link>
    </div>
  );
};
