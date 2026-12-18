import { useEffect, useState } from "react";
import { DOWNLOAD_TYPE_ICONS } from "../constants/downloads";
import { useSiteData } from "../context/SiteDataContext";

// Facebook follow prompt shown before EVERY download starts —
// all files, all visitors (Haroon, 2026-12-16: follow step first,
// then permission to download). NOTE: Facebook does not let any
// website verify whether a visitor actually follows a Page (the
// old "liked" check was removed in 2014 and like-gating is
// against Meta policy), so this is a friendly prompt, not a hard
// lock: visitors are asked to follow, then continue to download.
const FACEBOOK_PAGE_URL =
  "https://www.facebook.com/people/Learn-With-Saleemi/100089109350658/";

const startDownload = (item) => {
  const isLocal = (item.fileUrl || "").startsWith("/");
  if (isLocal) {
    const a = document.createElement("a");
    a.href = item.fileUrl;
    a.download = "";
    document.body.appendChild(a);
    a.click();
    a.remove();
  } else {
    window.open(item.fileUrl, "_blank", "noopener,noreferrer");
  }
};

// Card grid of downloadable files — shared by the Downloads page
// and the homepage Downloads section.
export const DownloadsGrid = ({ items = [], limit }) => {
  const { owner } = useSiteData();
  // Admin → Downloads settings; defaults keep current behaviour.
  const promptSettings = owner?.followPrompt || {};
  const promptEnabled = promptSettings.enabled !== false;
  const facebookPageUrl = promptSettings.pageUrl || FACEBOOK_PAGE_URL;
  const shown = limit ? items.slice(0, limit) : items;
  const [pendingItem, setPendingItem] = useState(null);
  // Download stays locked until the visitor clicks the Follow
  // button (Step 1). Facebook cannot verify an actual follow, so
  // the click is the gate: no click, no download permission.
  const [followClicked, setFollowClicked] = useState(false);

  // Haroon (2026-12-18): clicking Follow opens Facebook in a
  // separate window, and Step 2 must unlock automatically when the
  // visitor comes back. On mobile the Facebook app can cause the
  // browser tab to reload, wiping React state — so the pending
  // download + follow click are kept in sessionStorage and restored
  // on load, and returning to the tab auto-starts the download.
  const STORAGE_KEY = "se-follow-download";

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
      if (saved?.item && saved.followClicked) {
        setPendingItem(saved.item);
        setFollowClicked(true);
      }
    } catch {
      // storage unavailable — popup still works in-memory
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!pendingItem || !followClicked) return undefined;
    // Only auto-download after the visitor actually LEFT for
    // Facebook (tab hidden / window blurred) and came back.
    // Firing on the first focus event made the popup vanish the
    // moment Follow was clicked (Haroon's test, 2026-12-18).
    let done = false;
    let leftPage = false;
    const startedAt = Date.now();
    const markLeft = () => {
      leftPage = true;
    };
    const autoDownload = () => {
      if (done || !leftPage) return;
      if (document.visibilityState !== "visible") return;
      if (Date.now() - startedAt < 3000) return;
      done = true;
      setTimeout(() => {
        startDownload(pendingItem);
        try {
          sessionStorage.removeItem(STORAGE_KEY);
        } catch {
          // ignore
        }
        setPendingItem(null);
        setFollowClicked(false);
      }, 700);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") markLeft();
      else autoDownload();
    };
    window.addEventListener("blur", markLeft);
    window.addEventListener("focus", autoDownload);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("blur", markLeft);
      window.removeEventListener("focus", autoDownload);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [pendingItem, followClicked]);

  const handleFollowClick = (e) => {
    // Haroon (2026-12-18): Facebook opens in a SMALL popup window
    // while the download page stays full-size behind it.
    e.preventDefault();
    const w = 560;
    const h = 720;
    const left = Math.max(0, (window.screen.width - w) / 2);
    const top = Math.max(0, (window.screen.height - h) / 2);
    const popup = window.open(
      facebookPageUrl,
      "saleemiexpert-facebook",
      `popup=yes,width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`,
    );
    if (!popup) {
      // Popup blocked — fall back to a normal new tab.
      window.open(facebookPageUrl, "_blank", "noopener,noreferrer");
    }
    setFollowClicked(true);
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ item: pendingItem, followClicked: true }),
      );
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (!pendingItem) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setPendingItem(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [pendingItem]);

  const handleDownloadClick = (e, item) => {
    if (!promptEnabled) return;
    // Haroon (2026-12-18): clicking Download starts the download
    // DIRECTLY, and Facebook opens in a small window at the side.
    e.preventDefault();
    startDownload(item);
    const w = 420;
    const h = 640;
    const left = Math.max(0, window.screen.width - w - 16);
    const top = Math.max(0, (window.screen.height - h) / 2);
    const popup = window.open(
      facebookPageUrl,
      "saleemiexpert-facebook",
      `popup=yes,width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`,
    );
    if (!popup) {
      window.open(facebookPageUrl, "_blank", "noopener,noreferrer");
    }
  };

  const continueToDownload = () => {
    if (!pendingItem || !followClicked) return;
    startDownload(pendingItem);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setPendingItem(null);
    setFollowClicked(false);
  };

  if (!shown.length) {
    return (
      <p style={{ color: "#9ca3af", textAlign: "center", fontSize: "1.05rem" }}>
        New downloads coming soon — check back shortly.
      </p>
    );
  }

  return (
    <>
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "1.5rem",
        // Fixed-width cards, centred — a single download must NOT
        // stretch across the whole page on desktop (Haroon,
        // 2026-12-15). Flex + a capped card width keeps every card
        // the same normal size and centred, 1 file or many.
        justifyContent: "center",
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
              flex: "1 1 320px",
              maxWidth: "380px",
              padding: "clamp(1.5rem, 2vw, 2rem)",
              borderRadius: "1.5rem",
              backgroundColor: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              transition: "transform 0.3s, box-shadow 0.3s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-8px)";
              e.currentTarget.style.boxShadow =
                "0 20px 60px rgba(28,155,236,0.19)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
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
                  backgroundColor: "rgba(28,155,236,0.12)",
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
                  backgroundColor: "rgba(28,155,236,0.1)",
                  color: "#1C9BEC",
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
              onClick={(e) => handleDownloadClick(e, item)}
              {...(isLocal
                ? { download: true }
                : { target: "_blank", rel: "noopener noreferrer" })}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                padding: "12px 24px",
                backgroundColor: "#0F7BC4",
                color: "#ffffff",
                borderRadius: "10px",
                textDecoration: "none",
                fontWeight: 700,
                fontSize: "0.95rem",
                transition: "background-color 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "#1C9BEC")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "#0F7BC4")
              }
            >
              ⬇ Download Free
            </a>
          </div>
        );
      })}
    </div>

    {pendingItem && (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Follow Learn With Saleemi on Facebook"
        onClick={() => setPendingItem(null)}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem",
          backgroundColor: "rgba(0,0,0,0.72)",
        }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            width: "100%",
            maxWidth: "420px",
            padding: "2rem",
            borderRadius: "1.25rem",
            backgroundColor: "#0b1226",
            border: "1px solid rgba(28,155,236,0.35)",
            textAlign: "center",
            boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              margin: "0 auto 1rem",
              borderRadius: "50%",
              backgroundColor: "#1877f2",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.9rem",
              fontWeight: 800,
              fontFamily: "Arial, sans-serif",
            }}
          >
            f
          </div>
          <h3
            style={{
              color: "#ffffff",
              fontSize: "1.3rem",
              fontWeight: 700,
              marginBottom: "0.6rem",
            }}
          >
            One quick step before your download
          </h3>
          <p
            style={{
              color: "#9ca3af",
              fontSize: "0.95rem",
              lineHeight: 1.65,
              marginBottom: "1.5rem",
            }}
          >
            Follow <strong style={{ color: "#e5e7eb" }}>Learn With Saleemi</strong>{" "}
            on Facebook for new free tools, templates and Shopify tips —
            then continue to download{" "}
            <strong style={{ color: "#e5e7eb" }}>{pendingItem.title}</strong>.
          </p>
          <a
            href={facebookPageUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleFollowClick}
            style={{
              display: "block",
              padding: "13px 24px",
              marginBottom: "0.75rem",
              backgroundColor: followClicked ? "#16a34a" : "#1877f2",
              color: "#ffffff",
              borderRadius: "10px",
              textDecoration: "none",
              fontWeight: 700,
              fontSize: "0.95rem",
            }}
          >
            {followClicked
              ? "✓ Step 1 Done — Thank You!"
              : "1. Follow on Facebook"}
          </a>
          <button
            type="button"
            onClick={continueToDownload}
            disabled={!followClicked}
            style={{
              display: "block",
              width: "100%",
              padding: "13px 24px",
              backgroundColor: followClicked ? "#0F7BC4" : "rgba(255,255,255,0.08)",
              color: followClicked ? "#ffffff" : "#6b7280",
              border: "none",
              borderRadius: "10px",
              fontWeight: 700,
              fontSize: "0.95rem",
              cursor: followClicked ? "pointer" : "not-allowed",
            }}
          >
            {followClicked
              ? "2. Download will start automatically ⬇"
              : "🔒 2. Continue to Download"}
          </button>
          {!followClicked && (
            <p
              style={{
                color: "#6b7280",
                fontSize: "0.82rem",
                marginTop: "0.7rem",
                lineHeight: 1.55,
              }}
            >
              Please complete Step 1 first — follow the Page on Facebook,
              then the download button will unlock.
            </p>
          )}
          <button
            type="button"
            onClick={() => setPendingItem(null)}
            style={{
              marginTop: "0.9rem",
              background: "none",
              border: "none",
              color: "#6b7280",
              fontSize: "0.85rem",
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    )}
    </>
  );
};
