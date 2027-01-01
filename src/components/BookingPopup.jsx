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

  return (<>
    <style>{`@keyframes sePopupIn{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}`}</style>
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
        padding: "0.95rem 2.2rem 0.95rem 0.95rem", animation: "sePopupIn .45s cubic-bezier(.2,.9,.3,1.2)",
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
        <div aria-hidden="true" style={{position:"relative",flex:"0 0 auto",width:"52px",height:"52px"}}>
          <div style={{width:"52px",height:"52px",borderRadius:"9999px",background:"linear-gradient(135deg,#1C9BEC 0%,#0F7BC4 55%,#FF5757 130%)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 6px 18px rgba(28,155,236,0.55), inset 0 1px 0 rgba(255,255,255,0.45)",border:"2px solid rgba(255,255,255,0.85)"}}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none"><path d="M12 3 1.5 8.2 12 13.4 21 9v5.2h1.5V8.2L12 3Z" fill="#fff"/><path d="M5.5 10.8v4.4c0 1.9 2.9 3.3 6.5 3.3s6.5-1.4 6.5-3.3v-4.4L12 14 5.5 10.8Z" fill="#BFE3FB"/><circle cx="21.7" cy="15.6" r="1.3" fill="#FFD93D"/></svg>
          </div>
          <div style={{position:"absolute",right:"-3px",bottom:"-3px",width:"18px",height:"18px",borderRadius:"9999px",background:"#22c55e",border:"2px solid #050816",color:"#fff",fontSize:"11px",fontWeight:900,display:"flex",alignItems:"center",justifyContent:"center",lineHeight:1}}>✓</div>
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
            <span style={{display:"block",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{firstName}{city ? ` from ${city}` : ""}</span>
            <span style={{display:"block",color:"#BFE3FB"}}>booked {pkg ? `the ${pkg}` : "an Online Class"}</span>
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
    </>
  );
};