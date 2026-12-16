import { useEffect, useRef, useState } from "react";
import { useSiteData } from "../../context/SiteDataContext";

// Admin → Chatbot: on/off, bot name and welcome message for the
// website chat widget (owner.chatbot). Class packages, prices,
// services and download count are read live by the bot from their
// own admin sections, so they never need editing here.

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
  botName: "SaleemiExpert Assistant",
  welcome:
    "Assalam-o-Alaikum! 👋 Welcome to SaleemiExpert.\nI am the SaleemiExpert assistant. How can I help you today?",
};

export const ChatbotAdminPage = () => {
  const { owner, updateOwner } = useSiteData();
  const [settings, setSettings] = useState(() => ({
    ...DEFAULTS,
    ...(owner?.chatbot || {}),
  }));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const syncedRef = useRef(false);

  useEffect(() => {
    if (!syncedRef.current && owner && Object.keys(owner).length > 0) {
      setSettings({ ...DEFAULTS, ...(owner.chatbot || {}) });
      syncedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner]);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      await updateOwner({
        ...owner,
        chatbot: {
          enabled: !!settings.enabled,
          botName: (settings.botName || "").trim() || DEFAULTS.botName,
          welcome: (settings.welcome || "").trim() || DEFAULTS.welcome,
        },
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || "Failed to save chatbot settings.");
    } finally {
      setSaving(false);
    }
  };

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
        🤖 Chatbot
      </h2>
      <p
        style={{
          color: "#9ca3af",
          fontSize: "0.92rem",
          lineHeight: 1.65,
          marginBottom: "1.75rem",
        }}
      >
        Website par chat widget — visitors ko Online Classes, Services aur
        Free Downloads ki maloomat khud deta hai, aur zaroorat par WhatsApp
        par bhej deta hai. Prices aur packages Online Classes / Services
        settings se khud live aate hain.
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
            ✓ Chatbot settings saved!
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
          Show chatbot on the website
        </label>

        <div style={{ marginBottom: "1rem" }}>
          <label style={labelStyle}>Bot name (chat window ke upar)</label>
          <input
            style={inputStyle}
            value={settings.botName}
            onChange={(e) =>
              setSettings({ ...settings, botName: e.target.value })
            }
            onFocus={focus}
            onBlur={blur}
          />
        </div>

        <div style={{ marginBottom: "1.25rem" }}>
          <label style={labelStyle}>Welcome message (pehla message)</label>
          <textarea
            style={{ ...inputStyle, minHeight: "90px", resize: "vertical" }}
            value={settings.welcome}
            onChange={(e) =>
              setSettings({ ...settings, welcome: e.target.value })
            }
            onFocus={focus}
            onBlur={blur}
          />
        </div>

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
  );
};
