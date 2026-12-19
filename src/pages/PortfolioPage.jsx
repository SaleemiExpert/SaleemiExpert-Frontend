import { useState } from "react";
import { useSiteData } from "../context/SiteDataContext";
import { Link } from "react-router-dom";
import { PortfolioGrid } from "../components/PortfolioGrid";
import { SectionHeader } from "../components/SectionHeader";
import { TestimonialsGrid } from "../components/TestimonialsGrid";
import { FiverrReviewsHome } from "../components/FiverrReviews";
import { usePageMeta } from "../hooks/usePageMeta";
import { AnimatedCounter } from "../components/AnimatedCounter";

const CATEGORIES = ["All", "E-commerce", "Automation", "Web Development"];
const inner = { width: "100%", padding: "0 clamp(1.5rem, 5vw, 6rem)" };

export const PortfolioPage = () => {
  usePageMeta({
    title: "Portfolio — Ecommerce Projects | SaleemiExpert",
    description:
      "See recent Shopify & WooCommerce work: bulk uploads, CSV imports, store setups and automation projects by SaleemiExpert.",
  });
  const { portfolio, stats, testimonials } = useSiteData();
  const loading = false;
  const [activeCategory, setActiveCategory] = useState("All");
  const [statsHover, setStatsHover] = useState(false);

  const filtered =
    activeCategory === "All"
      ? (portfolio ?? [])
      : (portfolio ?? []).filter((item) => item.category === activeCategory);

  return (
    <div style={{ paddingTop: "6rem" }}>
      {/* Header */}
      <section
        style={{ width: "100%", padding: "1.5rem 0 2rem", backgroundColor: "#070b1d" }}
      >
        <div style={{ ...inner, textAlign: "center" }}>
          <p
            style={{
              color: "#1C9BEC",
              textTransform: "uppercase",
              letterSpacing: "4px",
              fontSize: "clamp(0.75rem, 1vw, 1rem)",
              marginBottom: "1rem",
            }}
          >
            My Work
          </p>
          <h1
            style={{
              color: "#ffffff",
              fontSize: "clamp(2.5rem, 4vw, 6rem)",
              fontWeight: 900,
              marginBottom: "1.5rem",
            }}
          >
            Recent <span style={{ color: "#1C9BEC" }}>Projects</span>
          </h1>
          <p
            style={{
              color: "#9ca3af",
              fontSize: "clamp(1rem, 1.3vw, 1.4rem)",
              lineHeight: 1.7,
            }}
          >
            A showcase of projects spanning e-commerce, automation, and web
            development.
          </p>
        </div>
      </section>

      {/* Portfolio */}
      <section
        style={{ width: "100%", padding: "3rem 0", backgroundColor: "#050816" }}
      >
        <div style={inner}>
          {/* Filter tabs */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "0.75rem",
              marginBottom: "3.5rem",
            }}
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                style={{
                  padding: "clamp(8px, 0.8vw, 14px) clamp(16px, 2vw, 32px)",
                  borderRadius: "9999px",
                  fontSize: "clamp(0.8rem, 1vw, 1.1rem)",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  backgroundColor:
                    activeCategory === cat ? "#0F7BC4" : "transparent",
                  color: activeCategory === cat ? "#ffffff" : "#9ca3af",
                  border:
                    activeCategory === cat
                      ? "1px solid #0F7BC4"
                      : "1px solid rgba(255,255,255,0.2)",
                }}
                onMouseEnter={(e) => {
                  if (activeCategory !== cat) {
                    e.currentTarget.style.borderColor = "#1C9BEC";
                    e.currentTarget.style.color = "#1C9BEC";
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeCategory !== cat) {
                    e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                    e.currentTarget.style.color = "#9ca3af";
                  }
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div
              style={{
                display: "grid",
                gap: "2rem",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              }}
            >
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  style={{
                    height: "18rem",
                    borderRadius: "1.5rem",
                    backgroundColor: "rgba(255,255,255,0.05)",
                  }}
                />
              ))}
            </div>
          ) : filtered.length > 0 ? (
            <PortfolioGrid items={filtered} />
          ) : (
            <p
              style={{
                textAlign: "center",
                color: "#9ca3af",
                padding: "3rem 0",
              }}
            >
              No projects found in this category.
            </p>
          )}
        </div>
      </section>

      {/* Stats — from database */}
      <section
        style={{ width: "100%", padding: "1.5rem 0", backgroundColor: "#070b1d" }}
      >
        <div style={inner}>
          <div
            onMouseEnter={() => setStatsHover(true)}
            onMouseLeave={() => setStatsHover(false)}
            style={{
              display: "grid",
              gap: "2rem",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              textAlign: "center",
              padding: "2.5rem 1rem",
              borderRadius: "18px",
              border: `1px solid ${statsHover ? "#1C9BEC" : "rgba(28,155,236,0.4)"}`,
              background: statsHover
                ? "linear-gradient(135deg, rgba(28,155,236,0.28), rgba(28,155,236,0.08))"
                : "linear-gradient(135deg, rgba(28,155,236,0.14), rgba(28,155,236,0.04))",
              boxShadow: statsHover
                ? "0 18px 50px rgba(28,155,236,0.35)"
                : "0 6px 24px rgba(0,0,0,0.25)",
              transform: statsHover ? "translateY(-4px) scale(1.01)" : "none",
              transition: "all 0.35s ease",
              cursor: "default",
            }}
          >
            {(stats?.length > 0
              ? stats
              : [
                  { value: 100, suffix: "+", label: "Projects Completed" },
                  { value: 50, suffix: "+", label: "Happy Clients" },
                  { value: 5, suffix: "+", label: "Years Experience" },
                  { value: 99, suffix: "%", label: "Client Satisfaction" },
                ]
            ).map((stat, i) => (
              <div key={i}>
                <h3
                  style={{
                    color: "#1C9BEC",
                    fontSize: "clamp(2rem, 3.5vw, 5rem)",
                    fontWeight: 900,
                    marginBottom: "0.5rem",
                    transform: statsHover ? "scale(1.12)" : "none",
                    textShadow: statsHover
                      ? "0 0 30px rgba(28,155,236,0.65)"
                      : "none",
                    transition: "all 0.35s ease",
                  }}
                >
                  <AnimatedCounter
                    target={Number(stat.value) || 0}
                    suffix={stat.suffix || "+"}
                    duration={1800}
                  />
                </h3>
                <p
                  style={{
                    color: "#9ca3af",
                    fontSize: "clamp(0.875rem, 1.1vw, 1.3rem)",
                  }}
                >
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Client Reviews */}
      <section
        style={{ width: "100%", padding: "3rem 0", backgroundColor: "#070b1d" }}
      >
        <div style={inner}>
          <SectionHeader eyebrow="Testimonials" title="Client Reviews" />
          <TestimonialsGrid testimonials={testimonials || []} />
        </div>
      </section>

      {/* Fiverr Reviews */}
      <section
        style={{ width: "100%", padding: "3rem 0", backgroundColor: "#050816" }}
      >
        <div style={inner}>
          <SectionHeader eyebrow="⭐ Fiverr Reviews" title="Rated 4.9 on Fiverr" />
          <FiverrReviewsHome />
        </div>
      </section>

      {/* CTA */}
      <section
        style={{
          width: "100%",
          padding: "1.5rem 0 3rem",
          backgroundColor: "#050816",
          textAlign: "center",
        }}
      >
        <div style={inner}>
          <h2
            style={{
              color: "#ffffff",
              fontSize: "clamp(2rem, 3.5vw, 5rem)",
              fontWeight: 900,
              marginBottom: "1.5rem",
            }}
          >
            Have a Project in <span style={{ color: "#1C9BEC" }}>Mind?</span>
          </h2>
          <p
            style={{
              color: "#9ca3af",
              marginBottom: "2.5rem",
              fontSize: "clamp(1rem, 1.3vw, 1.4rem)",
            }}
          >
            Let's discuss and bring your vision to life.
          </p>
          <Link
            to="/contact"
            style={{
              display: "inline-block",
              padding: "clamp(12px, 1.2vw, 20px) clamp(32px, 3vw, 60px)",
              fontWeight: 700,
              backgroundColor: "#0F7BC4",
              color: "#ffffff",
              borderRadius: "0.75rem",
              textDecoration: "none",
              transition: "background-color 0.2s",
              fontSize: "clamp(0.875rem, 1.1vw, 1.2rem)",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "#1C9BEC")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "#0F7BC4")
            }
          >
            Get in Touch →
          </Link>
        </div>
      </section>
    </div>
  );
};
