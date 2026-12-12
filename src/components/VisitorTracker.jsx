import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

// Visitor tracking beacon — records each public page view with its
// source (Facebook / LinkedIn / Google / Direct…) so Haroon can see
// in Admin → Visitors who visited and where they came from.
// Admin pages are never tracked.

const getId = (storage, key) => {
  try {
    let id = storage.getItem(key);
    if (!id) {
      id =
        Math.random().toString(36).slice(2, 10) +
        Date.now().toString(36);
      storage.setItem(key, id);
    }
    return id;
  } catch {
    return "";
  }
};

export const VisitorTracker = () => {
  const location = useLocation();
  const lastTracked = useRef("");

  useEffect(() => {
    const page = location.pathname;
    if (page.startsWith("/admin")) return;

    const key = page + location.search;
    if (lastTracked.current === key) return;
    lastTracked.current = key;

    const params = new URLSearchParams(location.search);

    const payload = {
      page,
      // document.referrer is the external site the visitor arrived
      // from (Facebook, LinkedIn, Google…) — set on first load.
      referrer: document.referrer || "",
      visitorId: getId(localStorage, "se_visitor_id"),
      sessionId: getId(sessionStorage, "se_session_id"),
      language: navigator.language || "",
      screen: `${window.screen.width}x${window.screen.height}`,
      utmSource: params.get("utm_source") || "",
      utmMedium: params.get("utm_medium") || "",
      utmCampaign: params.get("utm_campaign") || "",
    };

    try {
      fetch("/api/visitors/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Tracking must never break the page.
    }
  }, [location.pathname, location.search]);

  return null;
};
