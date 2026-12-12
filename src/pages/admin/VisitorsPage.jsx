import { useState, useEffect, useCallback } from "react";
import { fetchVisitorStats } from "../../services/api.js";

// Admin → Visitors: who visited the website and where they came
// from (Facebook, LinkedIn, Twitter / X, Instagram, Google, Direct…).

const SOURCE_ICONS = {
  Facebook: "🔵",
  Instagram: "📸",
  LinkedIn: "💼",
  "Twitter / X": "🐦",
  Google: "🔍",
  YouTube: "▶️",
  WhatsApp: "💬",
  Bing: "🔎",
  DuckDuckGo: "🦆",
  Pinterest: "📌",
  TikTok: "🎵",
  Fiverr: "🟢",
  Upwork: "🟩",
  Direct: "🔗",
  Internal: "🏠",
};

const card = {
  padding: "clamp(1.25rem, 2vw, 2rem)",
  borderRadius: "16px",
  backgroundColor: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
};

const heading = {
  color: "#ffffff",
  fontWeight: 700,
  fontSize: "1.1rem",
  marginBottom: "1.25rem",
};

const StatCard = ({ label, value, sub }) => (
  <div style={card}>
    <p
      style={{
        color: "#9ca3af",
        fontSize: "0.8rem",
        fontWeight: 600,
        textTransform: "uppercase",
        letterSpacing: "1.5px",
        margin: 0,
      }}
    >
      {label}
    </p>
    <p
      style={{
        color: "#ffffff",
        fontSize: "2.2rem",
        fontWeight: 800,
        margin: "0.35rem 0 0",
        lineHeight: 1.1,
      }}
    >
      {value ?? "—"}
    </p>
    {sub ? (
      <p style={{ color: "#6b7280", fontSize: "0.8rem", margin: "0.25rem 0 0" }}>
        {sub}
      </p>
    ) : null}
  </div>
);

// Simple horizontal bar list (sources, pages, countries, devices).
const BarList = ({ title, items, total, iconFor }) => (
  <div style={card}>
    <h3 style={heading}>{title}</h3>
    {!items?.length ? (
      <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>No data yet.</p>
    ) : (
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {items.map((item) => {
          const pct = total ? Math.round((item.count / total) * 100) : 0;
          return (
            <div key={item.name}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "12px",
                  marginBottom: "5px",
                }}
              >
                <span
                  style={{
                    color: "#e5e7eb",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {iconFor ? `${iconFor(item.name)} ` : ""}
                  {item.name}
                </span>
                <span style={{ color: "#9ca3af", fontSize: "0.8rem", flexShrink: 0 }}>
                  {item.count} · {pct}%
                </span>
              </div>
              <div
                style={{
                  height: "8px",
                  borderRadius: "9999px",
                  backgroundColor: "rgba(255,255,255,0.07)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${Math.max(pct, 2)}%`,
                    borderRadius: "9999px",
                    backgroundColor: "#06b6d4",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
);

const formatTime = (iso) => {
  try {
    return new Date(iso).toLocaleString("en-GB", {
      timeZone: "Asia/Karachi",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

export const VisitorsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setStats(await fetchVisitorStats());
    } catch (err) {
      setError(err.message || "Failed to load visitor stats.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <div>
          <h2
            style={{
              color: "#ffffff",
              fontWeight: 800,
              fontSize: "1.6rem",
              margin: 0,
            }}
          >
            🌍 Visitors
          </h2>
          <p style={{ color: "#6b7280", fontSize: "0.85rem", marginTop: "4px" }}>
            Who visited your website and where they came from — Facebook,
            LinkedIn, Twitter / X, Instagram, Google or direct.
          </p>
        </div>
        <button
          onClick={load}
          style={{
            padding: "9px 20px",
            backgroundColor: "#06b6d4",
            color: "#ffffff",
            border: "none",
            borderRadius: "10px",
            fontWeight: 700,
            cursor: "pointer",
            fontSize: "0.85rem",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = "#22d3ee")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "#06b6d4")
          }
        >
          ↻ Refresh
        </button>
      </div>

      {loading ? (
        <p style={{ color: "#9ca3af" }}>Loading visitor stats…</p>
      ) : error ? (
        <div
          style={{
            padding: "14px 18px",
            backgroundColor: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.25)",
            borderRadius: "10px",
            color: "#f87171",
            fontSize: "0.9rem",
          }}
        >
          {error}
        </div>
      ) : stats ? (
        <>
          {/* Summary cards */}
          <div
            style={{
              display: "grid",
              gap: "1rem",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              marginBottom: "1rem",
            }}
          >
            <StatCard label="Total Visits" value={stats.total} />
            <StatCard
              label="Today"
              value={stats.today}
              sub={`${stats.uniqueToday} unique visitor${
                stats.uniqueToday !== 1 ? "s" : ""
              }`}
            />
            <StatCard label="Last 7 Days" value={stats.last7Days} />
            <StatCard label="Unique Visitors" value={stats.uniqueVisitors} />
          </div>

          {stats.total === 0 ? (
            <div style={{ ...card, textAlign: "center", padding: "3rem 2rem" }}>
              <p style={{ fontSize: "2.5rem", margin: "0 0 0.75rem" }}>👀</p>
              <p style={{ color: "#e5e7eb", fontWeight: 700, fontSize: "1.05rem" }}>
                No visits recorded yet
              </p>
              <p style={{ color: "#9ca3af", fontSize: "0.9rem", marginTop: "0.5rem" }}>
                Tracking is live now — every visitor to your public pages
                will appear here with their source (Facebook, LinkedIn,
                Google…), location and device.
              </p>
            </div>
          ) : (
            <>
              {/* Breakdowns */}
              <div
                style={{
                  display: "grid",
                  gap: "1rem",
                  gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                  marginBottom: "1rem",
                }}
              >
                <BarList
                  title="🔗 Traffic Sources"
                  items={stats.bySource}
                  total={stats.total}
                  iconFor={(name) => SOURCE_ICONS[name] || "🌐"}
                />
                <BarList
                  title="📄 Top Pages"
                  items={stats.byPage}
                  total={stats.total}
                />
                <BarList
                  title="🌍 Top Countries"
                  items={stats.byCountry}
                  total={stats.total}
                />
                <BarList
                  title="📱 Devices"
                  items={stats.byDevice}
                  total={stats.total}
                />
              </div>

              {/* Recent visits */}
              <div style={card}>
                <h3 style={heading}>🕐 Recent Visits</h3>
                <div style={{ overflowX: "auto" }}>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      fontSize: "0.85rem",
                      minWidth: "640px",
                    }}
                  >
                    <thead>
                      <tr>
                        {["Time (PKT)", "Page", "Source", "Location", "Device"].map(
                          (h) => (
                            <th
                              key={h}
                              style={{
                                textAlign: "left",
                                color: "#9ca3af",
                                fontWeight: 600,
                                padding: "8px 12px",
                                borderBottom: "1px solid rgba(255,255,255,0.1)",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {h}
                            </th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recent.map((v, i) => (
                        <tr key={`${v.createdAt}-${i}`}>
                          <td
                            style={{
                              color: "#9ca3af",
                              padding: "9px 12px",
                              borderBottom: "1px solid rgba(255,255,255,0.05)",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {formatTime(v.createdAt)}
                          </td>
                          <td
                            style={{
                              color: "#e5e7eb",
                              padding: "9px 12px",
                              borderBottom: "1px solid rgba(255,255,255,0.05)",
                            }}
                          >
                            {v.page}
                          </td>
                          <td
                            style={{
                              color: "#22d3ee",
                              fontWeight: 600,
                              padding: "9px 12px",
                              borderBottom: "1px solid rgba(255,255,255,0.05)",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {SOURCE_ICONS[v.source] || "🌐"} {v.source}
                          </td>
                          <td
                            style={{
                              color: "#d1d5db",
                              padding: "9px 12px",
                              borderBottom: "1px solid rgba(255,255,255,0.05)",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {[v.city, v.country].filter(Boolean).join(", ") ||
                              "—"}
                          </td>
                          <td
                            style={{
                              color: "#9ca3af",
                              padding: "9px 12px",
                              borderBottom: "1px solid rgba(255,255,255,0.05)",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {v.device}
                            {v.browser ? ` · ${v.browser}` : ""}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </>
      ) : null}
    </div>
  );
};
