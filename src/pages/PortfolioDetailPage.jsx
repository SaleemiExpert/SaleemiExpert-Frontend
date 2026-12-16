import { useParams, Link, useNavigate } from "react-router-dom";
import { useSiteData } from "../context/SiteDataContext";
import { usePageMeta } from "../hooks/usePageMeta";

const inner = { width: "100%", padding: "0 clamp(1.5rem, 5vw, 6rem)" };

// Render the stored description professionally: ✅ lines become a clean
// checklist with a styled check badge, an intro line ending in ":" becomes
// a subheading, everything else stays as normal paragraphs. The stored
// text itself is never edited — only its presentation changes.
const renderDescription = (text) => {
  const lines = String(text || "").split(/\n+/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return null;
  const hasChecks = lines.some((l) => l.startsWith("✅"));
  if (!hasChecks) {
    return lines.map((l, i) => (
      <p key={i} style={{ color: "#9ca3af", fontSize: "clamp(1rem, 1.3vw, 1.25rem)", lineHeight: 1.8, marginBottom: "1rem" }}>{l}</p>
    ));
  }
  return (
    <div style={{ marginBottom: "0.5rem" }}>
      {lines.map((l, i) => {
        if (l.startsWith("✅")) {
          return (
            <div key={i} style={{ display: "flex", gap: "12px", alignItems: "flex-start", marginBottom: "0.85rem" }}>
              <span style={{ flexShrink: 0, width: "24px", height: "24px", borderRadius: "50%", backgroundColor: "rgba(28,155,236,0.15)", color: "#1C9BEC", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 700, marginTop: "2px" }}>✓</span>
              <p style={{ color: "#d1d5db", fontSize: "clamp(0.95rem, 1.2vw, 1.15rem)", lineHeight: 1.7, margin: 0 }}>{l.replace(/^✅\s*/, "")}</p>
            </div>
          );
        }
        return (
          <h3 key={i} style={{ color: "#ffffff", fontSize: "clamp(1rem, 1.3vw, 1.2rem)", fontWeight: 700, marginBottom: "1.25rem" }}>{l}</h3>
        );
      })}
    </div>
  );
};

export const PortfolioDetailPage = () => {
  const { id }   = useParams();
  const { portfolio: PORTFOLIO_ITEMS, loading } = useSiteData();
  const navigate = useNavigate();
  const item     = PORTFOLIO_ITEMS.find(p => p._id === id);

  // Per-page title/meta/canonical (H1 fix) — before this the detail pages
  // all showed the homepage title and no canonical. Unknown ids get a
  // noindex + "Project Not Found" title (H2) instead of a soft 404:
  // a true HTTP 404 is not possible for these URLs in a client-side SPA,
  // so noindex is the correct mitigation. While data is still loading,
  // keep a neutral portfolio title — never flash "Not Found" to Google.
  const metaTitle = loading
    ? "Portfolio | SaleemiExpert"
    : item
      ? `${item.title} | SaleemiExpert`
      : "Project Not Found | SaleemiExpert";
  const metaDescription = loading
    ? "SaleemiExpert portfolio project — Shopify & WooCommerce work."
    : item
      ? `${item.result || item.category} — ${item.title}. ${item.category}${item.duration ? `, completed in ${item.duration}` : ""}.`.slice(0, 155)
      : "This project could not be found.";
  usePageMeta({
    title: metaTitle,
    description: metaDescription,
    robots: !loading && !item ? "noindex" : undefined,
  });

  // Data still loading (e.g. direct visit / refresh) — don't flash "Not Found"
  // while the portfolio list is being fetched from the API.
  if (!item && loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", backgroundColor: "#050816", textAlign: "center", padding: "2rem", paddingTop: "8rem" }}>
        <h1 style={{ color: "#ffffff", fontSize: "2rem", fontWeight: 900, marginBottom: "1rem" }}>Loading project…</h1>
        <Link to="/portfolio" style={{ color: "#1C9BEC", textDecoration: "none", fontWeight: 600 }}>← Back to Portfolio</Link>
      </div>
    );
  }

  if (!item) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", backgroundColor: "#050816", textAlign: "center", padding: "2rem", paddingTop: "8rem" }}>
        <h1 style={{ color: "#ffffff", fontSize: "2rem", fontWeight: 900, marginBottom: "1rem" }}>Project Not Found</h1>
        <Link to="/portfolio" style={{ color: "#1C9BEC", textDecoration: "none", fontWeight: 600 }}>← Back to Portfolio</Link>
      </div>
    );
  }

  // Prev / Next navigation
  const currentIndex = PORTFOLIO_ITEMS.findIndex(p => p._id === item._id);
  const prev = PORTFOLIO_ITEMS[currentIndex - 1];
  const next = PORTFOLIO_ITEMS[currentIndex + 1];

  return (
    <div style={{ paddingTop: "6rem", backgroundColor: "#050816" }}>

      {/* Back button */}
      <div style={{ ...inner, paddingTop: "2rem", paddingBottom: "1rem" }}>
        <button onClick={() => navigate(-1)} style={{ display: "flex", alignItems: "center", gap: "8px", background: "none", border: "none", color: "#9ca3af", cursor: "pointer", fontSize: "clamp(0.875rem, 1.1vw, 1.1rem)", transition: "color 0.2s", padding: 0 }}
          onMouseEnter={e => e.currentTarget.style.color = "#1C9BEC"}
          onMouseLeave={e => e.currentTarget.style.color = "#9ca3af"}
        >← Back to Portfolio</button>
      </div>

      {/* Hero */}
      <section style={{ width: "100%", padding: "3rem 0 4rem" }}>
        <div style={inner}>
          {/* Full-width title over both columns */}
          <div style={{ marginBottom: "2.5rem" }}>
            <span style={{ display: "inline-block", padding: "4px 14px", borderRadius: "9999px", backgroundColor: "rgba(28,155,236,0.1)", color: "#1C9BEC", fontSize: "clamp(0.75rem, 0.9vw, 0.9rem)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "2px", marginBottom: "1rem" }}>
              {item.category}
            </span>
            <h1 style={{ color: "#ffffff", fontSize: "clamp(2rem, 3.5vw, 4.5rem)", fontWeight: 900, lineHeight: 1.15, margin: 0 }}>{item.title}</h1>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "3rem", alignItems: "center" }}>
            <div>
              {renderDescription(item.description)}

              {/* Tags */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "2rem" }}>
                {item.tags.map(tag => (
                  <span key={tag} style={{ padding: "6px 16px", borderRadius: "9999px", backgroundColor: "rgba(255,255,255,0.07)", color: "#d1d5db", fontSize: "clamp(0.8rem, 1vw, 1rem)", border: "1px solid rgba(255,255,255,0.1)" }}>{tag}</span>
                ))}
              </div>

              <Link to="/contact" style={{ display: "inline-block", padding: "clamp(12px, 1.2vw, 18px) clamp(28px, 3vw, 48px)", backgroundColor: "#0F7BC4", color: "#ffffff", borderRadius: "10px", textDecoration: "none", fontWeight: 700, fontSize: "clamp(0.875rem, 1.1vw, 1.1rem)", transition: "background-color 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = "#1C9BEC"}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = "#0F7BC4"}
              >Start Similar Project →</Link>
            </div>

            {/* Project visual — designed cover card (no photo is stored for projects) */}
            <div style={{
              position: "relative",
              minHeight: "clamp(280px, 25vw, 400px)",
              borderRadius: "1.5rem",
              background: "linear-gradient(135deg, rgba(15,123,196,0.25), rgba(99,102,241,0.2))",
              border: "1px solid rgba(255,255,255,0.12)",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              padding: "2.5rem",
            }}>
              <div style={{ position: "absolute", top: "-60px", right: "-60px", width: "220px", height: "220px", borderRadius: "50%", background: "rgba(28,155,236,0.25)", filter: "blur(60px)" }} />
              <div style={{ position: "absolute", bottom: "-80px", left: "-40px", width: "240px", height: "240px", borderRadius: "50%", background: "rgba(99,102,241,0.3)", filter: "blur(70px)" }} />
              <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span style={{ width: "84px", height: "84px", borderRadius: "50%", backgroundColor: "#0F7BC4", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.4rem", fontWeight: 700, marginBottom: "1.25rem" }}>✓</span>
                <p style={{ color: "#1C9BEC", fontSize: "0.95rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "3px", marginBottom: "0.75rem" }}>Project Delivered</p>
                <p style={{ color: "#ffffff", fontSize: "clamp(1.4rem, 2.2vw, 2rem)", fontWeight: 700, lineHeight: 1.4, maxWidth: "26rem", marginBottom: "1.75rem" }}>{item.result || "Delivered on time"}</p>
                <div style={{ display: "flex", gap: "2.5rem" }}>
                  <div>
                    <p style={{ color: "#9ca3af", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "4px" }}>Duration</p>
                    <p style={{ color: "#ffffff", fontWeight: 700, fontSize: "clamp(1rem, 1.3vw, 1.3rem)", margin: 0 }}>{item.duration || "Custom"}</p>
                  </div>
                  <div>
                    <p style={{ color: "#9ca3af", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "4px" }}>Category</p>
                    <p style={{ color: "#ffffff", fontWeight: 700, fontSize: "clamp(1rem, 1.3vw, 1.3rem)", margin: 0 }}>{item.category}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What was done */}
      <section style={{ width: "100%", padding: "5rem 0" }}>
        <div style={inner}>
          <div style={{ display: "grid", gap: "3rem", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
            {[
              { num: "01", title: "The Challenge",  text: "The client needed this project handled professionally, accurately and fast — with zero margin for error." },
              { num: "02", title: "My Approach",    text: "I analyzed the full scope of work first, planned a structured workflow, then executed step by step with regular client check-ins to ensure everything was on track." },
              { num: "03", title: "The Result",     text: item.result ? `${item.result}. The client was extremely satisfied with the quality and turnaround time.` : "Delivered on time, within budget, and to the exact specifications provided by the client." },
            ].map(({ num, title, text }) => (
              <div key={title} style={{ padding: "clamp(1.5rem, 2vw, 2.5rem)", borderRadius: "1.5rem", backgroundColor: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <div style={{ fontSize: "2rem", fontWeight: 900, color: "#1C9BEC", marginBottom: "1rem" }}>{num}</div>
                <h3 style={{ color: "#ffffff", fontSize: "clamp(1.1rem, 1.5vw, 1.5rem)", fontWeight: 700, marginBottom: "0.75rem" }}>{title}</h3>
                <p style={{ color: "#9ca3af", fontSize: "clamp(0.875rem, 1.1vw, 1.1rem)", lineHeight: 1.8 }}>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Prev / Next navigation */}
      <section style={{ width: "100%", padding: "3rem 0 5rem", backgroundColor: "#070b1d" }}>
        <div style={inner}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
            {prev ? (
              <Link to={`/portfolio/${prev._id}`} style={{ padding: "1.25rem 2rem", borderRadius: "1rem", border: "1px solid rgba(255,255,255,0.1)", textDecoration: "none", backgroundColor: "rgba(255,255,255,0.04)", transition: "border-color 0.2s", maxWidth: "45%" }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "#1C9BEC"}
                onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"}
              >
                <p style={{ color: "#9ca3af", fontSize: "0.75rem", marginBottom: "4px" }}>← Previous</p>
                <p style={{ color: "#ffffff", fontWeight: 700, fontSize: "clamp(0.875rem, 1.1vw, 1.1rem)" }}>{prev.title}</p>
              </Link>
            ) : <div />}

            {next && (
              <Link to={`/portfolio/${next._id}`} style={{ padding: "1.25rem 2rem", borderRadius: "1rem", border: "1px solid rgba(255,255,255,0.1)", textDecoration: "none", backgroundColor: "rgba(255,255,255,0.04)", transition: "border-color 0.2s", textAlign: "right", maxWidth: "45%" }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "#1C9BEC"}
                onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"}
              >
                <p style={{ color: "#9ca3af", fontSize: "0.75rem", marginBottom: "4px" }}>Next →</p>
                <p style={{ color: "#ffffff", fontWeight: 700, fontSize: "clamp(0.875rem, 1.1vw, 1.1rem)" }}>{next.title}</p>
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
