import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FIVERR_PROFILE, FIVERR_REVIEWS } from "../constants/fiverrReviews";

// Repeat buyers: clients with more than one reviewed Fiverr order.
// Order counts are counted from their reviews on the public profile.
export const buyerKey = (name) => name.split(" (")[0].trim().toLowerCase();
export const BUYER_ORDER_COUNTS = FIVERR_REVIEWS.reduce((acc, r) => {
  const k = buyerKey(r.name);
  acc[k] = (acc[k] || 0) + 1;
  return acc;
}, {});
export const REPEAT_BUYERS = Object.values(
  FIVERR_REVIEWS.reduce((acc, r) => {
    const k = buyerKey(r.name);
    if (!acc[k]) acc[k] = { name: r.name, country: r.country, orders: 0, ratingSum: 0 };
    acc[k].orders += 1;
    acc[k].ratingSum += r.rating;
    return acc;
  }, {}),
)
  .filter((b) => b.orders > 1)
  .map((b) => ({ ...b, avgRating: b.ratingSum / b.orders }))
  .sort((a, b) => b.orders - a.orders || a.name.localeCompare(b.name));
export const isRepeatBuyer = (review) => (BUYER_ORDER_COUNTS[buyerKey(review.name)] || 0) > 1;

export const RepeatBuyersSection = () => {
  const [expanded, setExpanded] = useState(false);
  const [perRow, setPerRow] = useState(3);
  const gridRef = useRef(null);
  useEffect(() => {
    const measure = () => {
      const el = gridRef.current;
      if (el) setPerRow(Math.max(1, Math.floor((el.clientWidth + 16) / 276)));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const visible = expanded ? REPEAT_BUYERS : REPEAT_BUYERS.slice(0, perRow * 2);
  return (
  <div style={{ marginBottom: "2.5rem" }}>
    <h2 style={{ color: "#ffffff", textAlign: "center", fontSize: "clamp(1.6rem, 2.6vw, 2.4rem)", fontWeight: 800, margin: "0 0 0.5rem" }}>
      🔁 Repeat Buyers
    </h2>
    <p style={{ color: "#9ca3af", textAlign: "center", margin: "0 auto 1.75rem", maxWidth: "820px", lineHeight: 1.7 }}>
      {REPEAT_BUYERS.length} clients came back and ordered again and again. Orders below are
      counted from each client&apos;s reviews on Fiverr.
    </p>
    <div ref={gridRef} style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))" }}>
      {visible.map((b) => (
        <div key={b.name} style={{ padding: "1.1rem 1.25rem", border: "1px solid rgba(29,191,115,0.4)", borderRadius: "1rem", backgroundColor: "rgba(29,191,115,0.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.75rem" }}>
            <div style={{ color: "#ffffff", fontWeight: 700, overflowWrap: "anywhere" }}>{b.name}</div>
            <span style={{ flexShrink: 0, backgroundColor: "#1dbf73", color: "#ffffff", fontWeight: 700, fontSize: "0.8rem", padding: "0.25rem 0.65rem", borderRadius: "999px" }}>
              {b.orders} orders
            </span>
          </div>
          <div style={{ color: "#9ca3af", fontSize: "0.85rem", marginTop: "0.35rem" }}>
            {b.country} · avg {b.avgRating.toFixed(1)} ★
          </div>
        </div>
      ))}
    </div>
    <div style={{ textAlign: "center", marginTop: "1.75rem" }}>
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        style={{ padding: "0.8rem 2rem", fontWeight: 700, borderRadius: "0.75rem", border: "1px solid rgba(29,191,115,0.5)", color: "#34d399", backgroundColor: "transparent", fontSize: "1rem", cursor: "pointer" }}
      >
        {expanded ? "Show Less ▲" : `Show More Repeat Buyers (${REPEAT_BUYERS.length}) ▼`}
      </button>
    </div>
  </div>
  );
};

export const Stars = ({ rating, size = "1.05rem" }) => (
  <span style={{ display: "inline-flex", gap: "2px", alignItems: "center" }}>
    {[1, 2, 3, 4, 5].map((star) => (
      <span
        key={star}
        style={{
          fontSize: size,
          lineHeight: 1,
          color: star <= Math.round(rating) ? "#facc15" : "#374151",
        }}
      >
        ★
      </span>
    ))}
    <span style={{ color: "#facc15", fontWeight: 700, marginLeft: "6px", fontSize: "0.95rem" }}>
      {Number(rating).toFixed(1)}
    </span>
  </span>
);

export const FiverrSummary = () => {
  const p = FIVERR_PROFILE;
  const rows = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: p.breakdown[String(star)] || 0,
  }));
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "2rem",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.75rem clamp(1.25rem, 3vw, 2.5rem)",
        border: "1px solid rgba(28,155,236,0.35)",
        borderRadius: "1.5rem",
        backgroundColor: "rgba(28,155,236,0.06)",
        marginBottom: "2.5rem",
      }}
    >
      <div style={{ textAlign: "center", minWidth: "170px" }}>
        <div style={{ fontSize: "3.2rem", fontWeight: 800, color: "#ffffff", lineHeight: 1 }}>
          {p.rating.toFixed(1)}
        </div>
        <div style={{ margin: "0.5rem 0" }}>
          <Stars rating={p.rating} size="1.3rem" />
        </div>
        <div style={{ color: "#d1d5db", fontSize: "0.95rem" }}>
          {p.totalReviews} reviews on Fiverr
        </div>
        <div style={{ color: "#9ca3af", fontSize: "0.85rem", marginTop: "0.25rem" }}>
          {p.level} seller · @{p.username} · since {p.memberSince}
        </div>
        <div style={{ color: "#34d399", fontSize: "0.9rem", fontWeight: 700, marginTop: "0.35rem" }}>
          🔁 {REPEAT_BUYERS.length} repeat buyers
        </div>
      </div>
      <div style={{ minWidth: "min(320px, 100%)", flex: "1 1 280px", maxWidth: "420px" }}>
        {rows.map(({ star, count }) => (
          <div
            key={star}
            style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.35rem" }}
          >
            <span style={{ color: "#d1d5db", fontSize: "0.85rem", width: "42px" }}>{star} ★</span>
            <div
              style={{
                flex: 1,
                height: "8px",
                borderRadius: "999px",
                backgroundColor: "rgba(255,255,255,0.1)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${p.totalReviews ? (count / p.totalReviews) * 100 : 0}%`,
                  height: "100%",
                  backgroundColor: "#facc15",
                }}
              />
            </div>
            <span style={{ color: "#9ca3af", fontSize: "0.85rem", width: "34px", textAlign: "right" }}>
              {count}
            </span>
          </div>
        ))}
      </div>
      <div style={{ textAlign: "center" }}>
        <a
          href={p.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-block",
            padding: "0.85rem 1.6rem",
            borderRadius: "0.75rem",
            backgroundColor: "#1dbf73",
            color: "#ffffff",
            fontWeight: 700,
            textDecoration: "none",
            fontSize: "1rem",
          }}
        >
          View Profile on Fiverr ↗
        </a>
        <div style={{ color: "#9ca3af", fontSize: "0.8rem", marginTop: "0.6rem" }}>
          Reviews update weekly from Fiverr
        </div>
      </div>
    </div>
  );
};

export const FiverrReviewCard = ({ review }) => {
  const [expanded, setExpanded] = useState(false);
  const [isLong, setIsLong] = useState(false);
  const textRef = useRef(null);
  useEffect(() => {
    const el = textRef.current;
    if (el) setIsLong(el.scrollHeight > 74); // more than 3 rows (72px)
  }, [review.text]);
  return (
  <div
    style={{
      padding: "1.5rem",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: "1.25rem",
      backgroundColor: "rgba(255,255,255,0.05)",
      display: "flex",
      flexDirection: "column",
      height: expanded ? "auto" : "235px",
      overflow: expanded ? "visible" : "hidden",
      boxSizing: "border-box",
      transition: "transform 0.3s, box-shadow 0.3s, border-color 0.3s",
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = "translateY(-6px)";
      e.currentTarget.style.boxShadow = "0 18px 50px rgba(28,155,236,0.18)";
      e.currentTarget.style.borderColor = "rgba(28,155,236,0.55)";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = "translateY(0)";
      e.currentTarget.style.boxShadow = "none";
      e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
    }}
  >
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
      <Stars rating={review.rating} />
      {isRepeatBuyer(review) && (
        <span style={{ flexShrink: 0, backgroundColor: "rgba(29,191,115,0.15)", color: "#34d399", border: "1px solid rgba(29,191,115,0.45)", fontWeight: 700, fontSize: "0.72rem", padding: "0.2rem 0.55rem", borderRadius: "999px", whiteSpace: "nowrap" }}>
          🔁 Repeat buyer · {BUYER_ORDER_COUNTS[buyerKey(review.name)]} orders
        </span>
      )}
    </div>
    <p
      ref={textRef}
      style={{
        color: "#d1d5db",
        lineHeight: "24px",
        height: expanded ? "auto" : "72px",
        flexShrink: 0,
        margin: "1rem 0 0.5rem",
        fontSize: "16px",
        overflowWrap: "anywhere",
        overflow: "hidden",
      }}
    >
      “{review.text}”
    </p>
    <div style={{ height: "32px" }}>
    {isLong && (
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        style={{ alignSelf: "flex-start", background: "none", border: "none", padding: 0, marginBottom: "0.75rem", color: "#1C9BEC", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer" }}
      >
        {expanded ? "Read less ▲" : "Read more ▼"}
      </button>
    )}
    </div>
    <div>
      <div style={{ color: "#ffffff", fontWeight: 700, fontSize: "1rem", overflowWrap: "anywhere" }}>
        {review.name}
      </div>
      <div style={{ color: "#9ca3af", fontSize: "0.85rem", marginTop: "0.15rem" }}>
        {review.country} · {review.when} · via Fiverr
      </div>
    </div>
  </div>
  );
};

export const FiverrReviewsGrid = ({ reviews }) => (
  <div
    style={{
      display: "grid",
      gap: "1.25rem",
      gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))",
      alignItems: "start",
    }}
  >
    {reviews.map((review, i) => (
      <FiverrReviewCard key={`${review.name}-${i}`} review={review} />
    ))}
  </div>
);

// Compact homepage block: summary + latest reviews + link to the full page.
export const FiverrReviewsHome = () => (
  <>
    <FiverrSummary />
    <RepeatBuyersSection />
    <FiverrReviewsGrid reviews={FIVERR_REVIEWS.slice(0, 6)} />
    <div style={{ textAlign: "center", marginTop: "2.5rem" }}>
      <Link
        to="/fiverr-reviews"
        style={{
          display: "inline-block",
          padding: "clamp(12px, 1.2vw, 18px) clamp(24px, 2.5vw, 44px)",
          fontWeight: 600,
          borderRadius: "0.75rem",
          border: "1px solid rgba(255,255,255,0.2)",
          color: "#ffffff",
          textDecoration: "none",
          fontSize: "clamp(0.875rem, 1.1vw, 1.1rem)",
        }}
      >
        ⭐ Read All {FIVERR_PROFILE.totalReviews} Fiverr Reviews
      </Link>
    </div>
  </>
);
