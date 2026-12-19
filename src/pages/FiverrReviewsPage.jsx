import { useMemo, useState } from "react";
import { usePageMeta } from "../hooks/usePageMeta";
import { SectionHeader } from "../components/SectionHeader";
import { FiverrSummary, FiverrReviewsGrid, RepeatBuyersSection, isRepeatBuyer } from "../components/FiverrReviews";
import { FIVERR_PROFILE, FIVERR_REVIEWS } from "../constants/fiverrReviews";

const PAGE_SIZE = 24;
const FILTERS = [
  { label: "All Reviews", test: () => true },
  { label: "5 ★", test: (r) => r.rating >= 4.5 },
  { label: "4 ★", test: (r) => r.rating >= 3.5 && r.rating < 4.5 },
  { label: "Below 4 ★", test: (r) => r.rating < 3.5 },
  { label: "🔁 Repeat Buyers", test: (r) => isRepeatBuyer(r) },
];

export const FiverrReviewsPage = () => {
  usePageMeta({
    title: `Fiverr Reviews — ${FIVERR_PROFILE.rating.toFixed(1)}★ from ${FIVERR_PROFILE.totalReviews} Clients | SaleemiExpert`,
    description: `Read all ${FIVERR_PROFILE.totalReviews} Fiverr reviews for SaleemiExpert (@${FIVERR_PROFILE.username}), Level 2 Shopify & WooCommerce product upload specialist rated ${FIVERR_PROFILE.rating.toFixed(1)} out of 5.`,
  });
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(0);
  const [shown, setShown] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FIVERR_REVIEWS.filter(
      (r) =>
        FILTERS[filter].test(r) &&
        (!q ||
          r.text.toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q) ||
          r.country.toLowerCase().includes(q)),
    );
  }, [query, filter]);

  return (
    <section style={{ width: "100%", padding: "3rem 0 4rem", backgroundColor: "#050816" }}>
      <div style={{ width: "100%", padding: "0 clamp(1.5rem, 5vw, 6rem)", boxSizing: "border-box" }}>
        <SectionHeader eyebrow="⭐ Fiverr Reviews" title="What Clients Say on Fiverr" />
        <p
          style={{
            color: "#d1d5db",
            fontSize: "1.1rem",
            lineHeight: 1.8,
            maxWidth: "900px",
            margin: "0 auto 2.5rem",
            textAlign: "center",
          }}
        >
          Every review below is from a real Fiverr order for Shopify, WooCommerce and
          bulk product upload work — shown exactly as the client wrote it, newest first.
        </p>
        <FiverrSummary />
        <RepeatBuyersSection />

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.75rem",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "2rem",
          }}
        >
          {FILTERS.map((f, i) => (
            <button
              key={f.label}
              type="button"
              onClick={() => {
                setFilter(i);
                setShown(PAGE_SIZE);
              }}
              style={{
                padding: "0.6rem 1.2rem",
                borderRadius: "999px",
                border: "1px solid rgba(255,255,255,0.2)",
                backgroundColor: filter === i ? "#1C9BEC" : "transparent",
                color: "#ffffff",
                fontWeight: 600,
                cursor: "pointer",
                fontSize: "0.95rem",
              }}
            >
              {f.label}
            </button>
          ))}
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShown(PAGE_SIZE);
            }}
            placeholder="Search reviews, client or country…"
            style={{
              padding: "0.65rem 1.1rem",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.2)",
              backgroundColor: "rgba(255,255,255,0.05)",
              color: "#ffffff",
              fontSize: "0.95rem",
              minWidth: "min(300px, 100%)",
              outline: "none",
            }}
          />
        </div>

        <p style={{ color: "#9ca3af", textAlign: "center", marginBottom: "1.5rem" }}>
          Showing {Math.min(shown, filtered.length)} of {filtered.length} reviews
        </p>
        <FiverrReviewsGrid reviews={filtered.slice(0, shown)} />
        {shown < filtered.length && (
          <div style={{ textAlign: "center", marginTop: "2.5rem" }}>
            <button
              type="button"
              onClick={() => setShown((s) => s + PAGE_SIZE)}
              style={{
                padding: "clamp(12px, 1.2vw, 18px) clamp(24px, 2.5vw, 44px)",
                fontWeight: 600,
                borderRadius: "0.75rem",
                border: "1px solid rgba(255,255,255,0.2)",
                color: "#ffffff",
                backgroundColor: "transparent",
                fontSize: "clamp(0.875rem, 1.1vw, 1.1rem)",
                cursor: "pointer",
              }}
            >
              Show More Reviews
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
