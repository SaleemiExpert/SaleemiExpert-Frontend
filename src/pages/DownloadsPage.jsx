import { useState } from "react";
import { Link } from "react-router-dom";
import { useSiteData } from "../context/SiteDataContext";
import { usePageMeta } from "../hooks/usePageMeta";
import { SectionHeader } from "../components/SectionHeader";
import { DownloadsGrid } from "../components/DownloadsGrid";
import { getDownloads } from "../constants/downloads";

const inner = { width: "100%", padding: "0 clamp(1.5rem, 5vw, 6rem)" };

// Free downloads page — software, videos, text files, templates.
// The list is editable in Admin → About → Downloads; until Haroon
// saves his own list, the built-in starter files are shown.
export const DownloadsPage = () => {
  usePageMeta({
    title: "Free Downloads — Software, Videos & Templates | SaleemiExpert",
    description:
      "Free downloads from SaleemiExpert: Shopify & WooCommerce software, tutorial videos, CSV templates and guides. Click and download — no sign-up needed.",
  });

  const { owner, loading } = useSiteData();
  const items = getDownloads(owner);
  const [filter, setFilter] = useState("All");

  const types = ["All", ...new Set(items.map((i) => i.fileType || "Other"))];
  const shown =
    filter === "All"
      ? items
      : items.filter((i) => (i.fileType || "Other") === filter);

  return (
    <div style={{ paddingTop: "6rem", backgroundColor: "#050816" }}>
      <section style={{ width: "100%", padding: "3rem 0 6rem" }}>
        <div style={inner}>
          <SectionHeader
            eyebrow="Downloads"
            title="Free Downloads"
            subtitle="Free software, videos, templates and guides for Shopify & WooCommerce sellers. Click any file to download it — no sign-up, no payment."
            titleTag="h1"
          />

          {/* Type filter chips */}
          {types.length > 2 && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "10px",
                justifyContent: "center",
                marginBottom: "2.5rem",
              }}
            >
              {types.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilter(t)}
                  style={{
                    padding: "9px 20px",
                    borderRadius: "9999px",
                    border: `1px solid ${
                      filter === t
                        ? "rgba(34,211,238,0.6)"
                        : "rgba(255,255,255,0.15)"
                    }`,
                    backgroundColor:
                      filter === t
                        ? "rgba(34,211,238,0.15)"
                        : "rgba(255,255,255,0.04)",
                    color: filter === t ? "#22d3ee" : "#d1d5db",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          )}

          {loading && !owner?.downloads?.length ? (
            <p
              style={{
                color: "#9ca3af",
                textAlign: "center",
                fontSize: "1.05rem",
              }}
            >
              Loading downloads…
            </p>
          ) : (
            <DownloadsGrid items={shown} />
          )}

          <div style={{ textAlign: "center", marginTop: "4rem" }}>
            <p style={{ color: "#9ca3af", marginBottom: "1.25rem" }}>
              Need a custom tool, bulk product upload or full store setup?
            </p>
            <Link
              to="/contact"
              style={{
                display: "inline-block",
                padding: "14px 36px",
                backgroundColor: "#06b6d4",
                color: "#ffffff",
                borderRadius: "10px",
                textDecoration: "none",
                fontWeight: 700,
                transition: "background-color 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "#22d3ee")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "#06b6d4")
              }
            >
              Get a Free Quote →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
