import { DOWNLOAD_TYPE_ICONS } from "../constants/downloads";

// Card grid of downloadable files — shared by the Downloads page
// and the homepage Downloads section.
export const DownloadsGrid = ({ items = [], limit }) => {
  const shown = limit ? items.slice(0, limit) : items;

  if (!shown.length) {
    return (
      <p style={{ color: "#9ca3af", textAlign: "center", fontSize: "1.05rem" }}>
        New downloads coming soon — check back shortly.
      </p>
    );
  }

  return (
    <div
      style={{
        display: "grid",
        gap: "1.5rem",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
      }}
    >
      {shown.map((item, i) => {
        const icon = DOWNLOAD_TYPE_ICONS[item.fileType] || "📦";
        const isLocal = (item.fileUrl || "").startsWith("/");
        return (
          <div
            key={`${item.title}-${i}`}
            style={{
              display: "flex",
              flexDirection: "column",
              padding: "clamp(1.5rem, 2vw, 2rem)",
              borderRadius: "1.5rem",
              backgroundColor: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "1rem",
              }}
            >
              <span
                style={{
                  width: "52px",
                  height: "52px",
                  borderRadius: "14px",
                  backgroundColor: "rgba(34,211,238,0.12)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.5rem",
                  flexShrink: 0,
                }}
              >
                {icon}
              </span>
              <span
                style={{
                  padding: "4px 12px",
                  borderRadius: "9999px",
                  backgroundColor: "rgba(34,211,238,0.1)",
                  color: "#22d3ee",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "1.5px",
                }}
              >
                {item.fileType || "File"}
              </span>
              {item.size ? (
                <span style={{ color: "#6b7280", fontSize: "0.8rem" }}>
                  {item.size}
                </span>
              ) : null}
            </div>

            <h3
              style={{
                color: "#ffffff",
                fontSize: "clamp(1.05rem, 1.4vw, 1.3rem)",
                fontWeight: 700,
                marginBottom: "0.6rem",
              }}
            >
              {item.title}
            </h3>
            {item.description ? (
              <p
                style={{
                  color: "#9ca3af",
                  fontSize: "clamp(0.875rem, 1.05vw, 1rem)",
                  lineHeight: 1.7,
                  marginBottom: "1.5rem",
                  flex: 1,
                }}
              >
                {item.description}
              </p>
            ) : (
              <div style={{ flex: 1 }} />
            )}

            <a
              href={item.fileUrl}
              {...(isLocal
                ? { download: true }
                : { target: "_blank", rel: "noopener noreferrer" })}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                padding: "12px 24px",
                backgroundColor: "#06b6d4",
                color: "#ffffff",
                borderRadius: "10px",
                textDecoration: "none",
                fontWeight: 700,
                fontSize: "0.95rem",
                transition: "background-color 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "#22d3ee")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "#06b6d4")
              }
            >
              ⬇ Download Free
            </a>
          </div>
        );
      })}
    </div>
  );
};
