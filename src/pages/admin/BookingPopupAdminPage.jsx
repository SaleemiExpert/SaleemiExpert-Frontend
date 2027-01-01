import { useEffect, useRef, useState } from "react";
import { useSiteData } from "../../context/SiteDataContext";

// Admin → Booking Popup: social-proof popup settings
// (owner.socialProof). Entries are REAL bookings added by hand —
// first name, city, package, booking date. The popup never shows
// anything that is not in this list.

const inputStyle = {
  width: "100%",
  padding: "11px 16px",
  backgroundColor: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "10px",
  color: "#ffffff",
  fontSize: "0.9rem",
  outline: "none",
  transition: "border-color 0.2s",
  boxSizing: "border-box",
  colorScheme: "dark",
};
const labelStyle = {
  color: "#9ca3af",
  fontSize: "0.8rem",
  fontWeight: 500,
  display: "block",
  marginBottom: "6px",
};
const sectionCard = {
  padding: "clamp(1.25rem, 2vw, 2rem)",
  borderRadius: "16px",
  backgroundColor: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
  marginBottom: "2rem",
};
const focus = (e) => (e.currentTarget.style.borderColor = "#1C9BEC");
const blur = (e) =>
  (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)");

const DEFAULTS = {
  enabled: true,
  durationSec: 5,
  gapSec: 25,
  initialDelaySec: 6,
  entries: [],
};

const todayInput = () => new Date().toISOString().slice(0, 10);
const emptyEntry = () => ({
  name: "",
  city: "",
  packageName: "",
  bookedAt: todayInput(),
});

export const BookingPopupAdminPage = () => {
  const { owner, updateOwner } = useSiteData();
  const [settings, setSettings] = useState(() => ({
    ...DEFAULTS,
    ...(owner?.socialProof || {}),
    entries: Array.isArray(owner?.socialProof?.entries)
      ? owner.socialProof.entries
      : [],
  }));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const syncedRef = useRef(false);

  useEffect(() => {
    if (!syncedRef.current && owner && Object.keys(owner).length > 0) {
      setSettings({
        ...DEFAULTS,
        ...(owner.socialProof || {}),
        entries: Array.isArray(owner.socialProof?.entries)
          ? owner.socialProof.entries
          : [],
      });
      syncedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner]);

  const packageNames = (Array.isArray(owner?.classPackages)
    ? owner.classPackages
    : []
  )
    .map((p) => p?.name)
    .filter(Boolean);

  const setEntry = (i, field, value) =>
    setSettings((s) => ({
      ...s,
      entries: s.entries.map((e, j) =>
        j === i ? { ...e, [field]: value } : e,
      ),
    }));

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const entries = settings.entries
        .map((e) => ({
          // First name only — full names never reach the popup.
          name: String(e.name || "").trim().split(/\s+/)[0] || "",
          city: String(e.city || "").trim(),
          packageName: String(e.packageName || "").trim(),
          bookedAt: String(e.bookedAt || "").trim(),
        }))
        .filter((e) => e.name);
      await updateOwner({
        ...owner,
        socialProof: {
          enabled: !!settings.enabled,
          durationSec: Math.min(30, Math.max(2, Number(settings.durationSec) || 5)),
          gapSec: Math.min(600, Math.max(5, Number(settings.gapSec) || 25)),
          initialDelaySec: Math.min(
            120,
            Math.max(0, Number(settings.initialDelaySec) || 0),
          ),
          entries,
        },
      });
      setSettings((s) => ({ ...s, entries }));
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || "Failed to save booking popup settings.");
    } finally {
      setSaving(false);
    }
  };

  const numberField = (label, field, hint) => (
    <div style={{ flex: "1 1 160px" }}>
      <label style={labelStyle}>{label}</label>
      <input
        type="number"
        style={inputStyle}
        value={settings[field]}
        onChange={(e) =>
          setSettings({ ...settings, [field]: e.target.value })
        }
        onFocus={focus}
        onBlur={blur}
      />
      <p style={{ color: "#6b7280", fontSize: "0.75rem", margin: "5px 0 0" }}>
        {hint}
      </p>
    </div>
  );

  return (
    <div>
      <h2
        style={{
          color: "#ffffff",
          fontSize: "1.6rem",
          fontWeight: 800,
          marginBottom: "0.4rem",
        }}
      >
        🔔 Booking Popup
      </h2>
      <p
        style={{
          color: "#9ca3af",
          fontSize: "0.92rem",
          lineHeight: 1.65,
          marginBottom: "1.75rem",
        }}
      >
        Website ke bottom corner mein chhoti si notification aati hai ke
        kis student ne Online Class book ki — naye students ka trust
        barhta hai. Sirf asal bookings yahan add karein: pehla naam,
        sheher, package aur booking ki date. Jo entry yahan nahi, wo
        popup mein kabhi nahi dikhegi. Save karne se pehle purani Admin
        tab ko hard-refresh (Ctrl+Shift+R) kar lein.
      </p>

      <div style={sectionCard}>
        {saved && (
          <div
            style={{
              padding: "10px 14px",
              backgroundColor: "rgba(16,185,129,0.1)",
              border: "1px solid rgba(16,185,129,0.25)",
              borderRadius: "8px",
              color: "#10b981",
              fontSize: "0.8rem",
              marginBottom: "1rem",
            }}
          >
            ✓ Booking popup settings saved!
          </div>
        )}
        {error && (
          <div
            style={{
              padding: "10px 14px",
              backgroundColor: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.25)",
              borderRadius: "8px",
              color: "#f87171",
              fontSize: "0.8rem",
              marginBottom: "1rem",
            }}
          >
            {error}
          </div>
        )}

        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.6rem",
            color: "#e5e7eb",
            fontWeight: 700,
            fontSize: "0.92rem",
            marginBottom: "1.25rem",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={!!settings.enabled}
            onChange={(e) =>
              setSettings({ ...settings, enabled: e.target.checked })
            }
            style={{ width: "18px", height: "18px", accentColor: "#1C9BEC" }}
          />
          Show booking popup on the website
        </label>

        <div
          style={{
            display: "flex",
            gap: "1rem",
            flexWrap: "wrap",
            marginBottom: "1.5rem",
          }}
        >
          {numberField(
            "Show duration (seconds)",
            "durationSec",
            "Popup kitni dair dikhe (2–30)",
          )}
          {numberField(
            "Gap between popups (seconds)",
            "gapSec",
            "Do popups ke darmiyan waqfa (5–600)",
          )}
          {numberField(
            "First popup delay (seconds)",
            "initialDelaySec",
            "Page khulne ke kitni dair baad pehla popup (0–120)",
          )}
        </div>

        <h3
          style={{
            color: "#ffffff",
            fontSize: "1.05rem",
            fontWeight: 800,
            margin: "0 0 0.35rem",
          }}
        >
          Real booking entries
        </h3>
        <p
          style={{
            color: "#9ca3af",
            fontSize: "0.85rem",
            lineHeight: 1.6,
            margin: "0 0 1rem",
          }}
        >
          Jab koi student class book kare, yahan aik entry add kar dein.
          Sirf pehla naam save hota hai — poora naam ya number kabhi
          show nahi hota. Entries bari bari popup mein ghoomti hain.
        </p>

        {settings.entries.length === 0 && (
          <p
            style={{
              color: "#fbbf24",
              fontSize: "0.88rem",
              margin: "0 0 1rem",
            }}
          >
            Abhi koi entry nahi hai, is liye popup website par nahi
            dikhega. Pehli asal booking add karein.
          </p>
        )}

        {settings.entries.map((entry, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              gap: "0.75rem",
              flexWrap: "wrap",
              alignItems: "flex-end",
              padding: "1rem",
              borderRadius: "12px",
              backgroundColor: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
              marginBottom: "0.85rem",
            }}
          >
            <div style={{ flex: "1 1 130px" }}>
              <label style={labelStyle}>First name</label>
              <input
                style={inputStyle}
                value={entry.name || ""}
                placeholder="Ahmed"
                onChange={(e) => setEntry(i, "name", e.target.value)}
                onFocus={focus}
                onBlur={blur}
              />
            </div>
            <div style={{ flex: "1 1 130px" }}>
              <label style={labelStyle}>City</label>
              <input
                style={inputStyle}
                value={entry.city || ""}
                placeholder="Lahore"
                onChange={(e) => setEntry(i, "city", e.target.value)}
                onFocus={focus}
                onBlur={blur}
              />
            </div>
            <div style={{ flex: "1 1 170px" }}>
              <label style={labelStyle}>Package</label>
              <input
                style={inputStyle}
                value={entry.packageName || ""}
                placeholder="Weekly Package"
                list="booking-popup-packages"
                onChange={(e) => setEntry(i, "packageName", e.target.value)}
                onFocus={focus}
                onBlur={blur}
              />
            </div>
            <div style={{ flex: "1 1 150px" }}>
              <label style={labelStyle}>Booking date</label>
              <input
                type="date"
                style={inputStyle}
                value={String(entry.bookedAt || "").slice(0, 10)}
                onChange={(e) => setEntry(i, "bookedAt", e.target.value)}
                onFocus={focus}
                onBlur={blur}
              />
            </div>
            <button
              type="button"
              aria-label="Delete this entry"
              onClick={() =>
                setSettings((s) => ({
                  ...s,
                  entries: s.entries.filter((_, j) => j !== i),
                }))
              }
              style={{
                padding: "11px 16px",
                borderRadius: "10px",
                border: "1px solid rgba(239,68,68,0.4)",
                backgroundColor: "rgba(239,68,68,0.1)",
                color: "#f87171",
                fontWeight: 700,
                fontSize: "0.88rem",
                cursor: "pointer",
              }}
            >
              🗑 Delete
            </button>
          </div>
        ))}
        <datalist id="booking-popup-packages">
          {packageNames.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>

        <div
          style={{
            display: "flex",
            gap: "0.85rem",
            flexWrap: "wrap",
            marginTop: "0.5rem",
          }}
        >
          <button
            type="button"
            onClick={() =>
              setSettings((s) => ({
                ...s,
                entries: [...s.entries, emptyEntry()],
              }))
            }
            style={{
              padding: "11px 22px",
              borderRadius: "10px",
              border: "1px solid rgba(28,155,236,0.55)",
              backgroundColor: "rgba(28,155,236,0.12)",
              color: "#1C9BEC",
              fontWeight: 800,
              fontSize: "0.92rem",
              cursor: "pointer",
            }}
          >
            + Add booking entry
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              padding: "11px 26px",
              borderRadius: "10px",
              border: "none",
              cursor: saving ? "wait" : "pointer",
              background: "linear-gradient(135deg, #0F7BC4, #1C9BEC)",
              color: "#ffffff",
              fontWeight: 800,
              fontSize: "0.92rem",
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};
