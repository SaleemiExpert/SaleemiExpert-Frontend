import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useSiteData } from "../context/SiteDataContext";

// Social-proof booking popup (owner.socialProof, Admin → Booking Popup).
// Shows REAL bookings the owner adds by hand in Admin — first name,
// city, package and booking date only. No entries = no popup, ever:
// nothing here is generated or invented. Bottom-left so it never
// overlaps the WhatsApp / chatbot buttons on the right.

const DEFAULTS = {
  enabled: true,
  durationSec: 5,
  gapSec: 25,
  initialDelaySec: 6,
  entries: [],
};

const clamp = (value, fallback, min, max) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};

const relativeTime = (bookedAt) => {
  if (!bookedAt) return "";
  const then = new Date(bookedAt).getTime();
  if (!Number.isFinite(then)) return "";
  const diffMs = Date.now() - then;
  if (diffMs < 0) return "";
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 2) return "just now";
  if (minutes < 60) return `${minutes} minutes ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "1 month ago" : `${months} months ago`;
};

export const BookingPopup = () => {
  const { owner } = useSiteData();
  const settings = { ...DEFAULTS, ...(owner?.socialProof || {}) };
  const entries = useMemo(
    () =>
      (Array.isArray(settings.entries) ? settings.entries : []).filter(
        (e) => e && String(e.name || "").trim(),
      ),
    [settings.entries],
  );
  const enabled = settings.enabled !== false && entries.length > 0;
  const durationMs = clamp(settings.durationSec, 5, 2, 30) * 1000;
  const gapMs = clamp(settings.gapSec, 25, 5, 600) * 1000;
  const delayMs = clamp(settings.initialDelaySec, 6, 0, 120) * 1000;

  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem("se-booking-popup-dismissed") === "1",
  );
  const timers = useRef([]);

  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (!enabled || dismissed) {
      setVisible(false);
      return undefined;
    }
    let cancelled = false;
    const cycle = (i, first) => {
      if (cancelled) return;
      timers.current.push(
        setTimeout(
          () => {
            if (cancelled) return;
            setIndex(i % entries.length);
            setVisible(true);
            timers.current.push(
              setTimeout(() => {
                if (cancelled) return;
                setVisible(false);
                cycle(i + 1, false);
              }, durationMs),
            );
          },
          first ? delayMs : gapMs,
        ),
      );
    };
    cycle(0, true);
    return () => {
      cancelled = true;
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [enabled, dismissed, entries.length, durationMs, gapMs, delayMs]);

  if (!enabled || dismissed || !visible) return null;
  const entry = entries[index % entries.length];
  if (!entry) return null;

  const firstName = String(entry.name).trim().split(/\s+/)[0];
  const city = String(entry.city || "").trim();
  const pkg = String(entry.packageName || "").trim();
  const when = relativeTime(entry.bookedAt);

  const dismiss = () => {
    sessionStorage.setItem("se-booking-popup-dismissed", "1");
    setDismissed(true);
    setVisible(false);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        left: "1rem",
        bottom: "1rem",
        zIndex: 998,
        width: "min(320px, calc(100vw - 2rem))",
        boxSizing: "border-box",
        backgroundColor: "rgba(5,8,22,0.96)",
        border: "1px solid rgba(28,155,236,0.55)",
        borderRadius: "14px",
        boxShadow: "0 12px 36px rgba(0,0,0,0.5), 0 0 18px rgba(28,155,236,0.25)",
        padding: "0.85rem 2.2rem 0.85rem 0.95rem",
        color: "#ffffff",
        fontFamily: "inherit",
      }}
    >
      <button
        type="button"
        aria-label="Close booking notification"
        onClick={dismiss}
        style={{
          position: "absolute",
          top: "6px",
          right: "8px",
          background: "none",
          border: "none",
          color: "#9ca3af",
          fontSize: "1rem",
          lineHeight: 1,
          cursor: "pointer",
          padding: "4px",
        }}
      >
        ×
      </button>
      <div style={{ display: "flex", gap: "0.7rem", alignItems: "flex-start" }}>
        <div
          aria-hidden="true"
          style={{
            flex: "0 0 auto",
            width: "38px",
            height: "38px",
            borderRadius: "9999px",
            backgroundColor: "rgba(28,155,236,0.18)",
            border: "1px solid rgba(28,155,236,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.05rem",
          }}
        >
          🎓
        </div>
        <div style={{ minWidth: 0 }}>
          <p
            style={{
              margin: 0,
              fontSize: "0.9rem",
              lineHeight: 1.45,
              fontWeight: 600,
            }}
          >
            {firstName}
            {city ? ` from ${city}` : ""} booked{" "}
            {pkg ? `the ${pkg}` : "an Online Class"}
          </p>
          <p
            style={{
              margin: "0.2rem 0 0",
              fontSize: "0.78rem",
              lineHeight: 1.4,
              color: "#9ca3af",
            }}
          >
            <span style={{ color: "#1C9BEC", fontWeight: 700 }}>✓</span>{" "}
            Online Class booking{when ? ` · ${when}` : ""} ·{" "}
            <Link
              to="/online-classes"
              style={{ color: "#1C9BEC", fontWeight: 700, textDecoration: "none" }}
            >
              Book yours
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
