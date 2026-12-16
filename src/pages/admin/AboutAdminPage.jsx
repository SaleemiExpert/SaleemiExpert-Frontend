import { useState, useEffect, useRef } from "react";
import { useSiteData } from "../../context/SiteDataContext";
import { RichTextEditor } from "../../components/admin/RichTextEditor";
import {
  DEFAULT_DOWNLOADS,
  DOWNLOAD_TYPES,
  DOWNLOAD_TYPE_ICONS,
} from "../../constants/downloads";
import {
  DEFAULT_CLASS_PACKAGES,
  DEFAULT_CLASS_INFO,
  CLASS_SLOT_HOURS,
  slotShortLabel,
  monthCalendar,
} from "../../constants/classes";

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
const focus = (color) => (e) =>
  (e.currentTarget.style.borderColor = color || "#22d3ee");
const blur = (e) =>
  (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)");

const DarkSelect = ({ value, options, onChange }) => {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => String(o.value) === String(value));
  return (
    <div style={{ position: "relative" }}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        style={{
          width: "100%",
          textAlign: "left",
          padding: "10px 14px",
          borderRadius: "10px",
          border: `1px solid ${open ? "#22d3ee" : "rgba(255,255,255,0.15)"}`,
          backgroundColor: "rgba(255,255,255,0.05)",
          color: "#e5e7eb",
          fontSize: "0.92rem",
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span>{current ? current.label : value}</span>
        <span style={{ color: "#22d3ee", fontSize: "0.75rem" }}>▼</span>
      </button>
      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            left: 0,
            right: 0,
            zIndex: 50,
            maxHeight: "260px",
            overflowY: "auto",
            borderRadius: "12px",
            border: "1px solid rgba(34,211,238,0.45)",
            backgroundColor: "#0b1622",
            boxShadow: "0 18px 44px rgba(0,0,0,0.6)",
            padding: "6px",
          }}
        >
          {options.map((o) => {
            const active = String(o.value) === String(value);
            return (
              <button
                key={o.value}
                type="button"
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  padding: "9px 12px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: active
                    ? "rgba(34,211,238,0.22)"
                    : "transparent",
                  color: active ? "#22d3ee" : "#e5e7eb",
                  fontWeight: active ? 800 : 500,
                  fontSize: "0.92rem",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  if (!active)
                    e.currentTarget.style.backgroundColor =
                      "rgba(255,255,255,0.07)";
                }}
                onMouseLeave={(e) => {
                  if (!active)
                    e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                {active ? "✓ " : ""}
                {o.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const SaveBtn = ({ onClick, saved, saving }) => (
  <button
    onClick={onClick}
    disabled={saving}
    style={{
      padding: "10px 28px",
      backgroundColor: saved ? "#10b981" : saving ? "#0e7490" : "#06b6d4",
      color: "#ffffff",
      border: "none",
      borderRadius: "10px",
      fontWeight: 700,
      cursor: saving ? "not-allowed" : "pointer",
      fontSize: "0.875rem",
      transition: "all 0.3s",
    }}
    onMouseEnter={(e) => {
      if (!saving && !saved) e.currentTarget.style.backgroundColor = "#22d3ee";
    }}
    onMouseLeave={(e) => {
      if (!saving && !saved) e.currentTarget.style.backgroundColor = "#06b6d4";
    }}
  >
    {saved ? "✓ Saved!" : saving ? "Saving..." : "Save Changes"}
  </button>
);

export const AboutAdminPage = () => {
  const {
    owner,
    updateOwner,
    skills,
    updateSkills,
    timeline,
    updateTimeline,
    certs,
    certsOps,
  } = useSiteData();

  // ── Profile ───────────────────────────────────────────────
  const [profile, setProfile] = useState({ ...owner });
  const [profSaved, setProfSaved] = useState(false);
  const [profSaving, setProfSaving] = useState(false);

  useEffect(() => {
    setProfile({ ...owner });
  }, [owner]);

  const handleProfile = (e) => {
    setProfile((p) => ({ ...p, [e.target.name]: e.target.value }));
    setProfSaved(false);
  };
  const saveProfile = async () => {
    setProfSaving(true);
    try {
      await updateOwner(profile);
      setProfSaved(true);
      setTimeout(() => setProfSaved(false), 2500);
    } catch (e) {
      alert(e.message);
    } finally {
      setProfSaving(false);
    }
  };

  // ── Skills ─────────────────────────────────────────────────
  const [localSkills, setLocalSkills] = useState(
    JSON.parse(JSON.stringify(skills || [])),
  );
  const [skillsSaved, setSkillsSaved] = useState(false);
  const [skillsSaving, setSkillsSaving] = useState(false);

  useEffect(() => {
    setLocalSkills(JSON.parse(JSON.stringify(skills || [])));
  }, [skills]);

  const updateSkillItem = (ci, si, field, val) => {
    setLocalSkills((prev) => {
      const n = JSON.parse(JSON.stringify(prev));
      n[ci].items[si][field] =
        field === "level" ? Math.min(100, Math.max(0, Number(val))) : val;
      return n;
    });
  };
  const addSkill = (ci) =>
    setLocalSkills((prev) => {
      const n = JSON.parse(JSON.stringify(prev));
      n[ci].items.push({ name: "New Skill", level: 80 });
      return n;
    });
  const removeSkill = (ci, si) =>
    setLocalSkills((prev) => {
      const n = JSON.parse(JSON.stringify(prev));
      n[ci].items.splice(si, 1);
      return n;
    });
  const saveSkills = async () => {
    setSkillsSaving(true);
    try {
      await updateSkills(localSkills);
      setSkillsSaved(true);
      setTimeout(() => setSkillsSaved(false), 2500);
    } catch (e) {
      alert(e.message);
    } finally {
      setSkillsSaving(false);
    }
  };

  // ── Timeline ───────────────────────────────────────────────
  const [localTimeline, setLocalTimeline] = useState([...(timeline || [])]);
  const [tlSaved, setTlSaved] = useState(false);
  const [tlSaving, setTlSaving] = useState(false);

  useEffect(() => {
    setLocalTimeline([...(timeline || [])]);
  }, [timeline]);

  const updateTl = (i, field, val) =>
    setLocalTimeline((prev) =>
      prev.map((t, idx) => (idx === i ? { ...t, [field]: val } : t)),
    );
  const addTl = () =>
    setLocalTimeline((prev) => [
      { year: "", role: "", company: "", desc: "" },
      ...prev,
    ]);
  const removeTl = (i) =>
    setLocalTimeline((prev) => prev.filter((_, idx) => idx !== i));
  const saveTl = async () => {
    setTlSaving(true);
    try {
      await updateTimeline(localTimeline);
      setTlSaved(true);
      setTimeout(() => setTlSaved(false), 2500);
    } catch (e) {
      alert(e.message);
    } finally {
      setTlSaving(false);
    }
  };

  // ── Certs ──────────────────────────────────────────────────
  const [certForm, setCertForm] = useState({ name: "", issuer: "", year: "" });
  const [certSaved, setCertSaved] = useState(false);
  const [editCert, setEditCert] = useState(null);

  const saveCert = async () => {
    if (!certForm.name.trim()) return;
    try {
      if (editCert !== null) {
        await certsOps.update(editCert, certForm);
      } else {
        await certsOps.add({ ...certForm });
      }
      setCertForm({ name: "", issuer: "", year: "" });
      setEditCert(null);
      setCertSaved(true);
      setTimeout(() => setCertSaved(false), 2500);
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: "2rem" }}>
        <h2
          style={{
            color: "#ffffff",
            fontSize: "clamp(1.5rem, 2.5vw, 2rem)",
            fontWeight: 900,
            marginBottom: "4px",
          }}
        >
          About Me
        </h2>
        <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>
          Edit your profile, skills, experience, certifications and social
          links.
        </p>
      </div>

      {/* ── Profile ── */}
      <div style={sectionCard}>
        <h3
          style={{
            color: "#ffffff",
            fontWeight: 700,
            fontSize: "1.1rem",
            marginBottom: "1.5rem",
          }}
        >
          👤 Profile Info
        </h3>
        <div
          style={{
            display: "grid",
            gap: "1rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            marginBottom: "1rem",
          }}
        >
          {[
            ["name", "Display Name"],
            ["title", "Professional Title"],
            ["email", "Email Address"],
            ["whatsapp", "WhatsApp (+92...)"],
            ["location", "Location"],
            ["responseTime", "Response Time", "e.g. 1 hour"],
          ].map(([name, label, ph]) => (
            <div key={name}>
              <label style={labelStyle}>{label}</label>
              <input
                name={name}
                value={profile[name] || ""}
                placeholder={ph || ""}
                onChange={handleProfile}
                style={inputStyle}
                onFocus={focus()}
                onBlur={blur}
              />
            </div>
          ))}
        </div>
        <p
          style={{ color: "#6b7280", fontSize: "0.75rem", marginTop: "-5px", marginBottom: "1rem" }}
        >
          Response Time shows on the Contact page (Response card + badge).
          Just type the duration, e.g. 1 hour — no need to write "Within".
        </p>

        {/* CV URL */}
        <div style={{ marginBottom: "1rem" }}>
          <label style={labelStyle}>CV / Resume URL</label>
          <input
            name="cvUrl"
            value={profile.cvUrl || ""}
            onChange={handleProfile}
            placeholder="https://drive.google.com/file/d/YOUR_FILE_ID/view or any direct PDF link"
            style={inputStyle}
            onFocus={focus()}
            onBlur={blur}
          />
          <p
            style={{ color: "#6b7280", fontSize: "0.75rem", marginTop: "5px" }}
          >
            Upload your CV to Google Drive → right click → Get link → change to
            "Anyone with link" → paste here. Leave empty to hide the Download CV
            button.
          </p>
        </div>

        {/* Photo URL with live preview */}
        <div style={{ marginBottom: "1rem" }}>
          <label style={labelStyle}>Profile Photo</label>
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            {/* Input field */}
            <input
              name="photo"
              value={profile.photo || ""}
              onChange={handleProfile}
              placeholder="Paste image URL: https://... or /images/photo.jpg"
              style={{ ...inputStyle, flex: 1 }}
              onFocus={focus()}
              onBlur={blur}
            />
            {/* Live preview circle — same height as input, aligned center */}
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "9999px",
                flexShrink: 0,
                border: "2px solid rgba(34,211,238,0.35)",
                overflow: "hidden",
                backgroundColor: "#0d1224",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.75rem",
                color: "#22d3ee",
                fontWeight: 700,
              }}
            >
              {profile.photo ? (
                <img
                  key={profile.photo}
                  src={profile.photo}
                  alt="preview"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    e.currentTarget.nextSibling.style.display = "flex";
                  }}
                />
              ) : null}
              <span
                style={{
                  display: profile.photo ? "none" : "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "100%",
                  height: "100%",
                }}
              >
                SE
              </span>
            </div>
          </div>
          <p
            style={{ color: "#6b7280", fontSize: "0.75rem", marginTop: "6px" }}
          >
            Paste any public image URL — or put a photo in{" "}
            <code style={{ color: "#9ca3af" }}>public/images/</code> and type{" "}
            <code style={{ color: "#9ca3af" }}>/images/yourphoto.jpg</code>
          </p>
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <label style={labelStyle}>Bio (Paragraph 1)</label>
          <textarea
            name="bio"
            rows="3"
            value={profile.bio || ""}
            onChange={handleProfile}
            style={{ ...inputStyle, resize: "none" }}
            onFocus={focus()}
            onBlur={blur}
          />
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <label style={labelStyle}>Bio (Paragraph 2)</label>
          <textarea
            name="bio2"
            rows="3"
            value={profile.bio2 || ""}
            onChange={handleProfile}
            style={{ ...inputStyle, resize: "none" }}
            onFocus={focus()}
            onBlur={blur}
          />
        </div>
        <div style={{ marginBottom: "1.25rem" }}>
          <label style={labelStyle}>Tagline</label>
          <input
            name="tagline"
            value={profile.tagline || ""}
            onChange={handleProfile}
            style={inputStyle}
            onFocus={focus()}
            onBlur={blur}
          />
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "1.5rem",
          }}
        >
          <div
            onClick={() => {
              setProfile((p) => ({ ...p, available: !p.available }));
              setProfSaved(false);
            }}
            style={{
              width: "48px",
              height: "26px",
              borderRadius: "9999px",
              backgroundColor: profile.available
                ? "#10b981"
                : "rgba(255,255,255,0.1)",
              position: "relative",
              cursor: "pointer",
              transition: "background-color 0.3s",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: "3px",
                left: profile.available ? "24px" : "3px",
                width: "20px",
                height: "20px",
                borderRadius: "9999px",
                backgroundColor: "#ffffff",
                transition: "left 0.3s",
              }}
            />
          </div>
          <span
            style={{
              color: profile.available ? "#10b981" : "#9ca3af",
              fontSize: "0.9rem",
              fontWeight: 600,
            }}
          >
            {profile.available ? "Available for Work" : "Not Available"}
          </span>
        </div>
        <SaveBtn onClick={saveProfile} saved={profSaved} saving={profSaving} />
      </div>

      {/* ── Social Links ── */}
      <SocialLinksSection owner={owner} updateOwner={updateOwner} />

      {/* ── Skills ── */}
      <div style={sectionCard}>
        <h3
          style={{
            color: "#ffffff",
            fontWeight: 700,
            fontSize: "1.1rem",
            marginBottom: "1.5rem",
          }}
        >
          ⚡ Skills & Proficiency
        </h3>
        {localSkills.map((group, ci) => (
          <div key={group.category || ci} style={{ marginBottom: "2rem" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "1rem",
              }}
            >
              <h4
                style={{
                  color: "#22d3ee",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                {group.category}
              </h4>
              <button
                onClick={() => addSkill(ci)}
                style={{
                  padding: "5px 14px",
                  backgroundColor: "rgba(34,211,238,0.1)",
                  color: "#22d3ee",
                  border: "1px solid rgba(34,211,238,0.25)",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                }}
              >
                + Add Skill
              </button>
            </div>
            {group.items.map((skill, si) => (
              <div
                key={si}
                style={{
                  display: "grid",
                  gap: "8px",
                  gridTemplateColumns: "1fr 80px 36px",
                  alignItems: "center",
                  marginBottom: "8px",
                }}
              >
                <input
                  value={skill.name}
                  onChange={(e) =>
                    updateSkillItem(ci, si, "name", e.target.value)
                  }
                  style={{ ...inputStyle, padding: "8px 12px" }}
                  onFocus={focus()}
                  onBlur={blur}
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={skill.level}
                  onChange={(e) =>
                    updateSkillItem(ci, si, "level", e.target.value)
                  }
                  style={{ ...inputStyle, padding: "8px 12px" }}
                  onFocus={focus()}
                  onBlur={blur}
                />
                <button
                  onClick={() => removeSkill(ci, si)}
                  style={{
                    width: "36px",
                    height: "36px",
                    backgroundColor: "rgba(239,68,68,0.1)",
                    color: "#f87171",
                    border: "1px solid rgba(239,68,68,0.2)",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "0.9rem",
                  }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        ))}
        <SaveBtn
          onClick={saveSkills}
          saved={skillsSaved}
          saving={skillsSaving}
        />
      </div>

      {/* ── Timeline ── */}
      <div style={sectionCard}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1.5rem",
          }}
        >
          <h3 style={{ color: "#ffffff", fontWeight: 700, fontSize: "1.1rem" }}>
            📅 Experience Timeline
          </h3>
          <button
            onClick={addTl}
            style={{
              padding: "8px 18px",
              backgroundColor: "#06b6d4",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "0.8rem",
              fontWeight: 700,
            }}
          >
            + Add Entry
          </button>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1.25rem",
            marginBottom: "1.5rem",
          }}
        >
          {localTimeline.map((item, i) => (
            <div
              key={i}
              style={{
                padding: "1.25rem",
                borderRadius: "12px",
                border: "1px solid rgba(255,255,255,0.08)",
                backgroundColor: "rgba(255,255,255,0.03)",
              }}
            >
              <div
                style={{
                  display: "grid",
                  gap: "10px",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  marginBottom: "10px",
                }}
              >
                {[
                  ["year", "Year"],
                  ["role", "Job Title / Role"],
                  ["company", "Company"],
                ].map(([field, lbl]) => (
                  <div key={field}>
                    <label style={labelStyle}>{lbl}</label>
                    <input
                      value={item[field] || ""}
                      onChange={(e) => updateTl(i, field, e.target.value)}
                      style={{ ...inputStyle, padding: "8px 12px" }}
                      onFocus={focus()}
                      onBlur={blur}
                    />
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: "10px" }}>
                <label style={labelStyle}>Description</label>
                <RichTextEditor
                  value={item.desc || ""}
                  onChange={(val) => updateTl(i, "desc", val)}
                />
              </div>
              <button
                onClick={() => removeTl(i)}
                style={{
                  padding: "6px 16px",
                  backgroundColor: "rgba(239,68,68,0.1)",
                  color: "#f87171",
                  border: "1px solid rgba(239,68,68,0.2)",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                }}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <SaveBtn onClick={saveTl} saved={tlSaved} saving={tlSaving} />
      </div>

      {/* ── Certifications ── */}
      <div style={sectionCard}>
        <h3
          style={{
            color: "#ffffff",
            fontWeight: 700,
            fontSize: "1.1rem",
            marginBottom: "1.5rem",
          }}
        >
          🏆 Certifications
        </h3>
        <div
          style={{
            padding: "1.25rem",
            borderRadius: "12px",
            border: "1px solid rgba(34,211,238,0.2)",
            backgroundColor: "rgba(34,211,238,0.03)",
            marginBottom: "1.5rem",
          }}
        >
          <p
            style={{
              color: "#22d3ee",
              fontSize: "0.8rem",
              fontWeight: 700,
              marginBottom: "1rem",
            }}
          >
            {editCert !== null ? "Edit" : "Add"} Certification
          </p>
          <div
            style={{
              display: "grid",
              gap: "10px",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              marginBottom: "1rem",
            }}
          >
            {[
              ["name", "Certification Name *"],
              ["issuer", "Issued By"],
              ["year", "Year"],
            ].map(([field, lbl]) => (
              <div key={field}>
                <label style={labelStyle}>{lbl}</label>
                <input
                  value={certForm[field] || ""}
                  onChange={(e) =>
                    setCertForm((p) => ({ ...p, [field]: e.target.value }))
                  }
                  style={{ ...inputStyle, padding: "8px 12px" }}
                  onFocus={focus()}
                  onBlur={blur}
                />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <SaveBtn onClick={saveCert} saved={certSaved} saving={false} />
            {editCert !== null && (
              <button
                onClick={() => {
                  setCertForm({ name: "", issuer: "", year: "" });
                  setEditCert(null);
                }}
                style={{
                  padding: "10px 20px",
                  backgroundColor: "transparent",
                  color: "#9ca3af",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "10px",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </div>
        <div
          style={{
            display: "grid",
            gap: "10px",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          }}
        >
          {certs.map((cert) => (
            <div
              key={cert._id || cert.name}
              style={{
                padding: "1rem 1.25rem",
                borderRadius: "10px",
                backgroundColor: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "1rem",
              }}
            >
              <div>
                <p
                  style={{
                    color: "#ffffff",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                  }}
                >
                  {cert.name}
                </p>
                <p style={{ color: "#9ca3af", fontSize: "0.75rem" }}>
                  {cert.issuer} · {cert.year}
                </p>
              </div>
              <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                <button
                  onClick={() => {
                    setCertForm({
                      name: cert.name,
                      issuer: cert.issuer,
                      year: cert.year,
                    });
                    setEditCert(cert._id || cert.name);
                  }}
                  style={{
                    padding: "5px 12px",
                    borderRadius: "7px",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    backgroundColor: "rgba(34,211,238,0.1)",
                    color: "#22d3ee",
                    border: "1px solid rgba(34,211,238,0.2)",
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => certsOps.remove(cert._id || cert.name)}
                  style={{
                    padding: "5px 12px",
                    borderRadius: "7px",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    backgroundColor: "rgba(239,68,68,0.1)",
                    color: "#f87171",
                    border: "1px solid rgba(239,68,68,0.2)",
                  }}
                >
                  Del
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── Social Links Manager ───────────────────────────────────────
const emptyLink = { label: "", url: "", icon: "🔗", color: "#22d3ee" };

const SocialLinksSection = ({ owner, updateOwner }) => {
  // Safely convert to array — handles object format, array format, null, undefined
  const toArray = (val) => {
    if (!val) return [];
    if (Array.isArray(val)) return [...val];
    // Old object format: { fiverr: "url", upwork: "url" }
    if (typeof val === "object") {
      return Object.entries(val)
        .filter(([, url]) => url && url.trim() !== "")
        .map(([key, url]) => ({
          label: key.charAt(0).toUpperCase() + key.slice(1),
          url,
          icon: "🔗",
          color: "#22d3ee",
        }));
    }
    return [];
  };

  const [links, setLinks] = useState(toArray(owner?.socialLinks));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyLink);
  const [editing, setEditing] = useState(null); // index

  // Sync when owner loads from backend
  useEffect(() => {
    if (owner?.socialLinks !== undefined) setLinks(toArray(owner.socialLinks));
  }, [owner?.socialLinks?.length, typeof owner?.socialLinks]);

  const inputStyle = {
    width: "100%",
    padding: "10px 14px",
    backgroundColor: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "10px",
    color: "#ffffff",
    fontSize: "0.875rem",
    outline: "none",
    transition: "border-color 0.2s",
  };

  const saveAll = async (newLinks) => {
    setSaving(true);
    setError("");
    try {
      await updateOwner({ ...owner, socialLinks: newLinks });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || "Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async () => {
    if (!form.label.trim() || !form.url.trim()) {
      setError("Label and URL are required.");
      return;
    }
    setError("");
    let newLinks;
    if (editing !== null) {
      newLinks = links.map((l, i) => (i === editing ? { ...form } : l));
    } else {
      newLinks = [...links, { ...form }];
    }
    setLinks(newLinks);
    await saveAll(newLinks);
    setForm(emptyLink);
    setEditing(null);
    setShowForm(false);
  };

  const handleEdit = (i) => {
    setForm({
      label: links[i].label,
      url: links[i].url,
      icon: links[i].icon,
      color: links[i].color,
    });
    setEditing(i);
    setShowForm(true);
    setError("");
  };

  const handleDelete = async (i) => {
    if (!window.confirm(`Delete "${links[i].label}"?`)) return;
    const newLinks = links.filter((_, idx) => idx !== i);
    setLinks(newLinks);
    await saveAll(newLinks);
  };

  const handleMoveUp = async (i) => {
    if (i === 0) return;
    const newLinks = [...links];
    [newLinks[i - 1], newLinks[i]] = [newLinks[i], newLinks[i - 1]];
    setLinks(newLinks);
    await saveAll(newLinks);
  };

  const handleMoveDown = async (i) => {
    if (i === links.length - 1) return;
    const newLinks = [...links];
    [newLinks[i], newLinks[i + 1]] = [newLinks[i + 1], newLinks[i]];
    setLinks(newLinks);
    await saveAll(newLinks);
  };

  return (
    <div
      style={{
        padding: "clamp(1.25rem, 2vw, 2rem)",
        borderRadius: "16px",
        backgroundColor: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        marginBottom: "2rem",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "6px",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <h3 style={{ color: "#ffffff", fontWeight: 700, fontSize: "1.1rem" }}>
            🔗 Social & Platform Links
          </h3>
          <p style={{ color: "#6b7280", fontSize: "0.8rem", marginTop: "3px" }}>
            {links.length} link{links.length !== 1 ? "s" : ""} · Appears on
            About page and Footer · Drag to reorder
          </p>
        </div>
        <button
          onClick={() => {
            setShowForm(true);
            setEditing(null);
            setForm(emptyLink);
            setError("");
          }}
          style={{
            padding: "9px 20px",
            backgroundColor: "#06b6d4",
            color: "#ffffff",
            border: "none",
            borderRadius: "10px",
            fontWeight: 700,
            cursor: "pointer",
            fontSize: "0.85rem",
            transition: "background-color 0.2s",
            flexShrink: 0,
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = "#22d3ee")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "#06b6d4")
          }
        >
          + Add Link
        </button>
      </div>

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
          ✓ Links saved successfully!
        </div>
      )}
      {error && (
        <div
          style={{
            padding: "10px 14px",
            backgroundColor: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.2)",
            borderRadius: "8px",
            color: "#f87171",
            fontSize: "0.8rem",
            marginBottom: "1rem",
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {/* Add / Edit form */}
      {showForm && (
        <div
          style={{
            padding: "1.25rem",
            borderRadius: "12px",
            border: "1px solid rgba(34,211,238,0.25)",
            backgroundColor: "rgba(34,211,238,0.04)",
            marginBottom: "1.25rem",
          }}
        >
          <p
            style={{
              color: "#22d3ee",
              fontSize: "0.85rem",
              fontWeight: 700,
              marginBottom: "1rem",
            }}
          >
            {editing !== null ? "✏️ Edit Link" : "➕ Add New Link"}
          </p>
          <div
            style={{
              display: "grid",
              gap: "10px",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              marginBottom: "10px",
            }}
          >
            {/* Label */}
            <div>
              <label
                style={{
                  color: "#9ca3af",
                  fontSize: "0.75rem",
                  display: "block",
                  marginBottom: "5px",
                }}
              >
                Platform Name *
              </label>
              <input
                value={form.label}
                onChange={(e) =>
                  setForm((p) => ({ ...p, label: e.target.value }))
                }
                placeholder="e.g. Fiverr, Upwork, Twitter..."
                style={inputStyle}
                onFocus={(e) => (e.currentTarget.style.borderColor = "#22d3ee")}
                onBlur={(e) =>
                  (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")
                }
              />
            </div>

            {/* Icon */}
            <div>
              <label
                style={{
                  color: "#9ca3af",
                  fontSize: "0.75rem",
                  display: "block",
                  marginBottom: "5px",
                }}
              >
                Icon (emoji)
              </label>
              <input
                value={form.icon}
                onChange={(e) =>
                  setForm((p) => ({ ...p, icon: e.target.value }))
                }
                placeholder="🔗"
                style={{
                  ...inputStyle,
                  fontSize: "1.4rem",
                  textAlign: "center",
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = "#22d3ee")}
                onBlur={(e) =>
                  (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")
                }
              />
            </div>

            {/* Color */}
            <div>
              <label
                style={{
                  color: "#9ca3af",
                  fontSize: "0.75rem",
                  display: "block",
                  marginBottom: "5px",
                }}
              >
                Brand Color
              </label>
              <div
                style={{ display: "flex", gap: "8px", alignItems: "center" }}
              >
                <input
                  type="color"
                  value={form.color}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, color: e.target.value }))
                  }
                  style={{
                    width: "42px",
                    height: "40px",
                    borderRadius: "8px",
                    border: "none",
                    cursor: "pointer",
                    backgroundColor: "transparent",
                    flexShrink: 0,
                  }}
                />
                <input
                  value={form.color}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, color: e.target.value }))
                  }
                  placeholder="#22d3ee"
                  style={{ ...inputStyle, flex: 1 }}
                  onFocus={(e) =>
                    (e.currentTarget.style.borderColor = "#22d3ee")
                  }
                  onBlur={(e) =>
                    (e.currentTarget.style.borderColor =
                      "rgba(255,255,255,0.1)")
                  }
                />
              </div>
            </div>
          </div>

          {/* URL — full width */}
          <div style={{ marginBottom: "12px" }}>
            <label
              style={{
                color: "#9ca3af",
                fontSize: "0.75rem",
                display: "block",
                marginBottom: "5px",
              }}
            >
              Full URL *
            </label>
            <div style={{ display: "flex", gap: "8px" }}>
              <input
                type="url"
                value={form.url}
                onChange={(e) =>
                  setForm((p) => ({ ...p, url: e.target.value }))
                }
                placeholder="https://fiverr.com/your_username"
                style={{ ...inputStyle, flex: 1 }}
                onFocus={(e) =>
                  (e.currentTarget.style.borderColor = form.color || "#22d3ee")
                }
                onBlur={(e) =>
                  (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")
                }
              />
              {form.url && (
                <a
                  href={form.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: "10px 14px",
                    borderRadius: "8px",
                    backgroundColor: `${form.color}18`,
                    border: `1px solid ${form.color}40`,
                    color: form.color,
                    textDecoration: "none",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    flexShrink: 0,
                    whiteSpace: "nowrap",
                  }}
                >
                  Preview ↗
                </a>
              )}
            </div>
          </div>

          {/* Preview badge */}
          {form.label && (
            <div style={{ marginBottom: "14px" }}>
              <label
                style={{
                  color: "#9ca3af",
                  fontSize: "0.75rem",
                  display: "block",
                  marginBottom: "6px",
                }}
              >
                Preview
              </label>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "6px 16px",
                  borderRadius: "9999px",
                  backgroundColor: `${form.color}18`,
                  border: `1px solid ${form.color}40`,
                  color: form.color,
                  fontSize: "0.85rem",
                  fontWeight: 600,
                }}
              >
                {form.icon} {form.label}
              </span>
            </div>
          )}

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={handleAdd}
              disabled={saving}
              style={{
                padding: "9px 24px",
                backgroundColor: saving ? "#0e7490" : "#06b6d4",
                color: "#ffffff",
                border: "none",
                borderRadius: "10px",
                fontWeight: 700,
                cursor: saving ? "not-allowed" : "pointer",
                fontSize: "0.875rem",
                transition: "background-color 0.2s",
              }}
              onMouseEnter={(e) => {
                if (!saving) e.currentTarget.style.backgroundColor = "#22d3ee";
              }}
              onMouseLeave={(e) => {
                if (!saving) e.currentTarget.style.backgroundColor = "#06b6d4";
              }}
            >
              {saving
                ? "Saving..."
                : editing !== null
                  ? "Update Link"
                  : "Add Link"}
            </button>
            <button
              onClick={() => {
                setShowForm(false);
                setForm(emptyLink);
                setEditing(null);
                setError("");
              }}
              style={{
                padding: "9px 20px",
                backgroundColor: "transparent",
                color: "#9ca3af",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "10px",
                fontWeight: 600,
                cursor: "pointer",
                fontSize: "0.875rem",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Links list */}
      {links.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "2rem",
            color: "#6b7280",
            fontSize: "0.875rem",
            border: "1px dashed rgba(255,255,255,0.1)",
            borderRadius: "12px",
          }}
        >
          No links yet — click{" "}
          <strong style={{ color: "#22d3ee" }}>+ Add Link</strong> to get
          started
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {links.map((link, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "12px 16px",
                borderRadius: "12px",
                backgroundColor: "rgba(255,255,255,0.04)",
                border: `1px solid ${link.color}25`,
                transition: "border-color 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.borderColor = `${link.color}60`)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.borderColor = `${link.color}25`)
              }
            >
              {/* Reorder buttons */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "2px",
                  flexShrink: 0,
                }}
              >
                <button
                  onClick={() => handleMoveUp(i)}
                  disabled={i === 0}
                  style={{
                    width: "22px",
                    height: "20px",
                    backgroundColor: "transparent",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "4px",
                    cursor: i === 0 ? "default" : "pointer",
                    color: i === 0 ? "#374151" : "#9ca3af",
                    fontSize: "10px",
                    lineHeight: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ▲
                </button>
                <button
                  onClick={() => handleMoveDown(i)}
                  disabled={i === links.length - 1}
                  style={{
                    width: "22px",
                    height: "20px",
                    backgroundColor: "transparent",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "4px",
                    cursor: i === links.length - 1 ? "default" : "pointer",
                    color: i === links.length - 1 ? "#374151" : "#9ca3af",
                    fontSize: "10px",
                    lineHeight: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ▼
                </button>
              </div>

              {/* Icon */}
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "8px",
                  backgroundColor: `${link.color}20`,
                  border: `1px solid ${link.color}35`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.25rem",
                  flexShrink: 0,
                }}
              >
                {link.icon}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p
                  style={{
                    color: link.color,
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    marginBottom: "2px",
                  }}
                >
                  {link.label}
                </p>
                <p
                  style={{
                    color: "#6b7280",
                    fontSize: "0.75rem",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {link.url}
                </p>
              </div>

              {/* Preview */}
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  backgroundColor: `${link.color}15`,
                  border: `1px solid ${link.color}35`,
                  color: link.color,
                  textDecoration: "none",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  flexShrink: 0,
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = `${link.color}30`)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = `${link.color}15`)
                }
              >
                ↗
              </a>

              {/* Edit */}
              <button
                onClick={() => handleEdit(i)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  backgroundColor: "rgba(34,211,238,0.1)",
                  color: "#22d3ee",
                  border: "1px solid rgba(34,211,238,0.2)",
                  flexShrink: 0,
                }}
              >
                Edit
              </button>

              {/* Delete */}
              <button
                onClick={() => handleDelete(i)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  backgroundColor: "rgba(239,68,68,0.1)",
                  color: "#f87171",
                  border: "1px solid rgba(239,68,68,0.2)",
                  flexShrink: 0,
                }}
              >
                Del
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Downloads ─────────────────────────────────────────────────
// Free files shown on the public /downloads page (software, videos,
// text files, templates…). Edits are local until "Save Changes" is
// pressed, so the whole list is written in one go. Until Haroon saves
// his own list, the 2 built-in starter files are shown here and on
// the public page.
const emptyDownload = {
  title: "",
  description: "",
  fileUrl: "",
  fileType: "Software",
  size: "",
};

// ── Downloads: Facebook follow popup settings ──────────────
// On/off, remember-hours and Page link for the follow prompt
// shown before a download (owner.followPrompt).
export const FollowPromptSection = ({ owner, updateOwner }) => {
  const defaults = {
    enabled: true,
    hours: 24,
    pageUrl:
      "https://www.facebook.com/people/Learn-With-Saleemi/100089109350658/",
  };
  const [settings, setSettings] = useState(() => ({
    ...defaults,
    ...(owner?.followPrompt || {}),
  }));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const syncedRef = useRef(false);

  useEffect(() => {
    if (!syncedRef.current && owner && Object.keys(owner).length > 0) {
      setSettings({ ...defaults, ...(owner.followPrompt || {}) });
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
        followPrompt: {
          enabled: !!settings.enabled,
          hours: Math.max(0, Number(settings.hours) || 0),
          pageUrl: (settings.pageUrl || "").trim() || defaults.pageUrl,
        },
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || "Failed to save follow popup settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={sectionCard}>
      <h3 style={{ color: "#ffffff", fontWeight: 700, fontSize: "1.1rem" }}>
        📘 Facebook Follow Popup (before download)
      </h3>
      <p
        style={{
          color: "#6b7280",
          fontSize: "0.8rem",
          marginTop: "3px",
          marginBottom: "1rem",
          lineHeight: 1.6,
        }}
      >
        Download se pehle aane wala "Follow on Facebook" popup. Yahan se
        on/off karein, kitne ghante yaad rakhe, aur Page ka link badlein —
        phir Save Changes dabayein.
      </p>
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
          ✓ Follow popup settings saved!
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
          marginBottom: "1rem",
          cursor: "pointer",
        }}
      >
        <input
          type="checkbox"
          checked={!!settings.enabled}
          onChange={(e) =>
            setSettings({ ...settings, enabled: e.target.checked })
          }
          style={{ width: "18px", height: "18px", accentColor: "#22d3ee" }}
        />
        Show follow popup before download
      </label>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "0.75rem",
          marginBottom: "1rem",
        }}
      >
        <div>
          <label style={labelStyle}>
            Dobara na poochhe (ghante) — 24 = 1 din
          </label>
          <input
            style={inputStyle}
            type="number"
            min="0"
            value={settings.hours}
            onChange={(e) =>
              setSettings({ ...settings, hours: e.target.value })
            }
            onFocus={focus()}
            onBlur={blur}
          />
        </div>
        <div>
          <label style={labelStyle}>Facebook Page link</label>
          <input
            style={inputStyle}
            value={settings.pageUrl}
            placeholder="https://www.facebook.com/..."
            onChange={(e) =>
              setSettings({ ...settings, pageUrl: e.target.value })
            }
            onFocus={focus()}
            onBlur={blur}
          />
        </div>
      </div>
      <SaveBtn onClick={handleSave} saved={saved} saving={saving} />
    </div>
  );
};

export const DownloadsSection = ({ owner, updateOwner }) => {
  const toItems = (val) =>
    Array.isArray(val) && val.length > 0
      ? val.map((d) => ({ ...emptyDownload, ...d }))
      : DEFAULT_DOWNLOADS.map((d) => ({ ...d }));

  const [items, setItems] = useState(() => toItems(owner?.downloads));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyDownload);
  const [editing, setEditing] = useState(null); // index
  const syncedRef = useRef(false);

  // Sync once when the owner data first loads from the backend —
  // later owner changes must not clobber unsaved edits here.
  useEffect(() => {
    if (!syncedRef.current && owner && Object.keys(owner).length > 0) {
      setItems(toItems(owner.downloads));
      syncedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner]);

  const handleSaveList = async () => {
    setSaving(true);
    setError("");
    try {
      await updateOwner({ ...owner, downloads: items });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || "Failed to save downloads.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddOrEdit = () => {
    if (!form.title.trim() || !form.fileUrl.trim()) {
      setError("Title and File URL are required.");
      return;
    }
    setError("");
    if (editing !== null) {
      setItems(items.map((d, i) => (i === editing ? { ...form } : d)));
    } else {
      setItems([...items, { ...form }]);
    }
    setForm(emptyDownload);
    setEditing(null);
    setShowForm(false);
  };

  const handleEdit = (i) => {
    setForm({ ...emptyDownload, ...items[i] });
    setEditing(i);
    setShowForm(true);
    setError("");
  };

  const handleDelete = (i) => {
    if (!window.confirm(`Delete "${items[i].title}"?`)) return;
    setItems(items.filter((_, idx) => idx !== i));
  };

  const handleMove = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
  };

  const smallBtn = {
    padding: "6px 12px",
    borderRadius: "8px",
    fontSize: "0.75rem",
    fontWeight: 600,
    cursor: "pointer",
    backgroundColor: "rgba(255,255,255,0.06)",
    color: "#d1d5db",
    border: "1px solid rgba(255,255,255,0.12)",
    flexShrink: 0,
  };

  return (
    <div style={sectionCard}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "6px",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <h3 style={{ color: "#ffffff", fontWeight: 700, fontSize: "1.1rem" }}>
            ⬇ Downloads
          </h3>
          <p style={{ color: "#6b7280", fontSize: "0.8rem", marginTop: "3px" }}>
            {items.length} file{items.length !== 1 ? "s" : ""} · Shown on the
            public Downloads page and homepage
          </p>
        </div>
        <button
          onClick={() => {
            setShowForm(true);
            setEditing(null);
            setForm(emptyDownload);
            setError("");
          }}
          style={{
            padding: "9px 20px",
            backgroundColor: "#06b6d4",
            color: "#ffffff",
            border: "none",
            borderRadius: "10px",
            fontWeight: 700,
            cursor: "pointer",
            fontSize: "0.85rem",
            transition: "background-color 0.2s",
            flexShrink: 0,
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = "#22d3ee")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "#06b6d4")
          }
        >
          + Add Download
        </button>
      </div>

      <p
        style={{
          color: "#6b7280",
          fontSize: "0.75rem",
          marginBottom: "1rem",
          lineHeight: 1.6,
        }}
      >
        File link can be Google Drive (Share → "Anyone with the link"),
        YouTube, or any direct file link. The starter files show until you
        save your own list — edit or delete them, add yours, then press Save
        Changes.
      </p>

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
          ✓ Downloads saved successfully!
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

      {/* Add / Edit form */}
      {showForm && (
        <div
          style={{
            padding: "1.25rem",
            borderRadius: "12px",
            backgroundColor: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(34,211,238,0.25)",
            marginBottom: "1.25rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
          }}
        >
          <div
            style={{
              display: "grid",
              gap: "1rem",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            }}
          >
            <div>
              <label style={labelStyle}>Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Shopify Importer Software"
                style={inputStyle}
                onFocus={focus()}
                onBlur={blur}
              />
            </div>
            <div>
              <label style={labelStyle}>File Type</label>
              <select
                value={form.fileType}
                onChange={(e) =>
                  setForm({ ...form, fileType: e.target.value })
                }
                style={{ ...inputStyle, colorScheme: "dark" }}
                onFocus={focus()}
                onBlur={blur}
              >
                {DOWNLOAD_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {DOWNLOAD_TYPE_ICONS[t]} {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Size (optional)</label>
              <input
                value={form.size}
                onChange={(e) => setForm({ ...form, size: e.target.value })}
                placeholder="e.g. 12 MB"
                style={inputStyle}
                onFocus={focus()}
                onBlur={blur}
              />
            </div>
          </div>
          <div>
            <label style={labelStyle}>File URL</label>
            <input
              value={form.fileUrl}
              onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
              placeholder="https://drive.google.com/file/d/... or any direct file link"
              style={inputStyle}
              onFocus={focus()}
              onBlur={blur}
            />
          </div>
          <div>
            <label style={labelStyle}>Description</label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="What is this file? Who is it for?"
              rows={3}
              style={{ ...inputStyle, resize: "vertical" }}
              onFocus={focus()}
              onBlur={blur}
            />
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              onClick={handleAddOrEdit}
              style={{
                padding: "10px 24px",
                backgroundColor: "#06b6d4",
                color: "#ffffff",
                border: "none",
                borderRadius: "10px",
                fontWeight: 700,
                cursor: "pointer",
                fontSize: "0.875rem",
              }}
            >
              {editing !== null ? "Update Item" : "Add to List"}
            </button>
            <button
              onClick={() => {
                setShowForm(false);
                setEditing(null);
                setForm(emptyDownload);
              }}
              style={{
                padding: "10px 24px",
                backgroundColor: "transparent",
                color: "#9ca3af",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: "10px",
                fontWeight: 600,
                cursor: "pointer",
                fontSize: "0.875rem",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Items list */}
      <div
        style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "1.25rem" }}
      >
        {items.map((d, i) => (
          <div
            key={`${d.title}-${i}`}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "12px 16px",
              borderRadius: "12px",
              backgroundColor: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.07)",
              flexWrap: "wrap",
            }}
          >
            <span style={{ fontSize: "1.3rem", flexShrink: 0 }}>
              {DOWNLOAD_TYPE_ICONS[d.fileType] || "📦"}
            </span>
            <div style={{ flex: 1, minWidth: "180px" }}>
              <p style={{ color: "#ffffff", fontWeight: 600, fontSize: "0.9rem", margin: 0 }}>
                {d.title}
                <span style={{ color: "#22d3ee", fontSize: "0.75rem", fontWeight: 700, marginLeft: "8px" }}>
                  {d.fileType}
                </span>
                {d.size ? (
                  <span style={{ color: "#6b7280", fontSize: "0.75rem", marginLeft: "8px" }}>
                    {d.size}
                  </span>
                ) : null}
              </p>
              <p
                style={{
                  color: "#6b7280",
                  fontSize: "0.75rem",
                  margin: "2px 0 0",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  maxWidth: "480px",
                }}
              >
                {d.fileUrl}
              </p>
            </div>
            <button onClick={() => handleMove(i, -1)} style={smallBtn} title="Move up">
              ↑
            </button>
            <button onClick={() => handleMove(i, 1)} style={smallBtn} title="Move down">
              ↓
            </button>
            <button onClick={() => handleEdit(i)} style={smallBtn}>
              Edit
            </button>
            <button
              onClick={() => handleDelete(i)}
              style={{
                ...smallBtn,
                backgroundColor: "rgba(239,68,68,0.1)",
                color: "#f87171",
                border: "1px solid rgba(239,68,68,0.2)",
              }}
            >
              Del
            </button>
          </div>
        ))}
        {items.length === 0 && (
          <p style={{ color: "#6b7280", fontSize: "0.85rem" }}>
            No downloads yet — click "+ Add Download" to add your first file.
          </p>
        )}
      </div>

      <SaveBtn onClick={handleSaveList} saved={saved} saving={saving} />
    </div>
  );
};

// ── Online Classes ────────────────────────────────────────────
// Daily / Weekly / Monthly packages shown on the public
// /online-classes page. Haroon sets the prices himself here —
// leave Price blank to show "Ask price on WhatsApp" on the page.
// Edits are local until "Save Changes" is pressed.
const emptyClassPackage = {
  name: "",
  price: "",
  unit: "",
  description: "",
  features: "",
  highlighted: false,
};

export const ClassPackagesSection = ({ owner, updateOwner }) => {
  const toItems = (val) =>
    Array.isArray(val) && val.length > 0
      ? val.map((p) => ({ ...emptyClassPackage, ...p }))
      : DEFAULT_CLASS_PACKAGES.map((p) => ({ ...p }));

  const [items, setItems] = useState(() => toItems(owner?.classPackages));
  const [showPrices, setShowPrices] = useState(
    owner?.classInfo?.showPrices !== false,
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const syncedRef = useRef(false);

  useEffect(() => {
    if (!syncedRef.current && owner && Object.keys(owner).length > 0) {
      setItems(toItems(owner.classPackages));
      setShowPrices(owner.classInfo?.showPrices !== false);
      syncedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner]);

  const updateItem = (i, field, value) =>
    setItems(items.map((p, idx) => (idx === i ? { ...p, [field]: value } : p)));

  const handleSave = async () => {
    if (items.some((p) => !p.name.trim())) {
      setError("Every package needs a name.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await updateOwner({
        ...owner,
        classPackages: items,
        classInfo: { ...(owner.classInfo || {}), showPrices },
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || "Failed to save class packages.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={sectionCard}>
      <h3 style={{ color: "#ffffff", fontWeight: 700, fontSize: "1.1rem" }}>
        🎓 Online Classes
      </h3>
      <p
        style={{
          color: "#6b7280",
          fontSize: "0.8rem",
          marginTop: "3px",
          marginBottom: "1rem",
          lineHeight: 1.6,
        }}
      >
        Packages shown on the public Online Classes page. Set your prices
        here (for example "Rs 500") — leave Price blank to show "Ask price
        on WhatsApp". One feature per line. Press Save Changes when done.
      </p>

      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          padding: "12px 14px",
          marginBottom: "1rem",
          borderRadius: "10px",
          border: "1px solid rgba(34,211,238,0.35)",
          backgroundColor: "rgba(34,211,238,0.06)",
          color: "#e5e7eb",
          fontSize: "0.9rem",
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        <input
          type="checkbox"
          checked={showPrices}
          onChange={(e) => setShowPrices(e.target.checked)}
          style={{ width: "18px", height: "18px", accentColor: "#22d3ee" }}
        />
        Show prices on the website
        <span style={{ color: "#6b7280", fontWeight: 400 }}>
          (untick to show "Ask price on WhatsApp" instead)
        </span>
      </label>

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
          ✓ Online Classes packages saved successfully!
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

      {items.map((pkg, i) => (
        <div
          key={i}
          style={{
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "12px",
            padding: "1rem",
            marginBottom: "1rem",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: "0.75rem",
              marginBottom: "0.75rem",
            }}
          >
            <div>
              <label style={labelStyle}>Package Name</label>
              <input
                style={inputStyle}
                value={pkg.name}
                onChange={(e) => updateItem(i, "name", e.target.value)}
                onFocus={focus()}
                onBlur={blur}
                placeholder="Daily Package"
              />
            </div>
            <div>
              <label style={labelStyle}>Price (blank = ask on WhatsApp)</label>
              <input
                style={inputStyle}
                value={pkg.price}
                onChange={(e) => updateItem(i, "price", e.target.value)}
                onFocus={focus()}
                onBlur={blur}
                placeholder="Rs 500"
              />
            </div>
            <div>
              <label style={labelStyle}>Unit</label>
              <input
                style={inputStyle}
                value={pkg.unit}
                onChange={(e) => updateItem(i, "unit", e.target.value)}
                onFocus={focus()}
                onBlur={blur}
                placeholder="per class / per week / per month"
              />
            </div>
          </div>
          <div style={{ marginBottom: "0.75rem" }}>
            <label style={labelStyle}>Description</label>
            <input
              style={inputStyle}
              value={pkg.description}
              onChange={(e) => updateItem(i, "description", e.target.value)}
              onFocus={focus()}
              onBlur={blur}
            />
          </div>
          <div style={{ marginBottom: "0.75rem" }}>
            <label style={labelStyle}>Features (one per line)</label>
            <textarea
              style={{ ...inputStyle, minHeight: "90px", resize: "vertical" }}
              value={pkg.features}
              onChange={(e) => updateItem(i, "features", e.target.value)}
              onFocus={focus()}
              onBlur={blur}
            />
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "0.75rem",
            }}
          >
            <label
              style={{
                color: "#d1d5db",
                fontSize: "0.85rem",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={!!pkg.highlighted}
                onChange={(e) =>
                  updateItem(i, "highlighted", e.target.checked)
                }
              />
              Highlight as Best Value
            </label>
            <button
              onClick={() => {
                if (window.confirm(`Delete "${pkg.name || "this package"}"?`))
                  setItems(items.filter((_, idx) => idx !== i));
              }}
              style={{
                padding: "6px 12px",
                borderRadius: "8px",
                fontSize: "0.75rem",
                fontWeight: 600,
                cursor: "pointer",
                backgroundColor: "rgba(239,68,68,0.1)",
                color: "#f87171",
                border: "1px solid rgba(239,68,68,0.2)",
              }}
            >
              Delete Package
            </button>
          </div>
        </div>
      ))}

      <div
        style={{
          display: "flex",
          gap: "0.75rem",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <button
          onClick={() => setItems([...items, { ...emptyClassPackage }])}
          style={{
            padding: "10px 20px",
            backgroundColor: "rgba(255,255,255,0.06)",
            color: "#d1d5db",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "10px",
            fontWeight: 700,
            cursor: "pointer",
            fontSize: "0.85rem",
          }}
        >
          + Add Package
        </button>
        <SaveBtn onClick={handleSave} saved={saved} saving={saving} />
      </div>
    </div>
  );
};

// ── Online Classes: Subjects / Services badges ──────────────
// The subject pills under "Learn Live, 1-on-1" and in the
// enrolled-students counter (owner.classInfo.subjects).
export const ClassSubjectsSection = ({ owner, updateOwner }) => {
  const [subjects, setSubjects] = useState(
    () => owner?.classInfo?.subjects || DEFAULT_CLASS_INFO.subjects,
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const syncedRef = useRef(false);

  useEffect(() => {
    if (!syncedRef.current && owner && Object.keys(owner).length > 0) {
      setSubjects(
        owner.classInfo?.subjects?.length > 0
          ? owner.classInfo.subjects
          : DEFAULT_CLASS_INFO.subjects,
      );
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
        classInfo: {
          ...(owner.classInfo || {}),
          subjects: subjects.map((x) => x.trim()).filter(Boolean),
        },
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || "Failed to save subjects.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={sectionCard}>
      <h3 style={{ color: "#ffffff", fontWeight: 700, fontSize: "1.1rem" }}>
        🎓 Class Subjects / Services
      </h3>
      <p
        style={{
          color: "#6b7280",
          fontSize: "0.8rem",
          marginTop: "3px",
          marginBottom: "1rem",
          lineHeight: 1.6,
        }}
      >
        Ye badges website par "Learn Live, 1-on-1" ke neeche aur Total
        Enrolled Students wale box mein show hotay hain. Naam badlein, naya
        add karein ya delete karein, phir Save Changes dabayein.
      </p>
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
          ✓ Subjects saved successfully!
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
      {subjects.map((subject, i) => (
        <div
          key={i}
          style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}
        >
          <input
            style={{ ...inputStyle, flex: 1 }}
            value={subject}
            placeholder="e.g. 📊 Microsoft Excel"
            onChange={(e) =>
              setSubjects(
                subjects.map((x, idx) => (idx === i ? e.target.value : x)),
              )
            }
            onFocus={focus()}
            onBlur={blur}
          />
          <button
            type="button"
            onClick={() =>
              setSubjects(subjects.filter((_, idx) => idx !== i))
            }
            style={{
              padding: "9px 14px",
              borderRadius: "10px",
              border: "1px solid rgba(239,68,68,0.5)",
              backgroundColor: "rgba(239,68,68,0.12)",
              color: "#f87171",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            🗑 Delete
          </button>
        </div>
      ))}
      <div
        style={{
          display: "flex",
          gap: "0.75rem",
          marginTop: "0.75rem",
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          onClick={() => setSubjects([...subjects, ""])}
          style={{
            padding: "9px 16px",
            borderRadius: "10px",
            border: "1px solid rgba(34,211,238,0.5)",
            backgroundColor: "rgba(34,211,238,0.12)",
            color: "#22d3ee",
            fontWeight: 800,
            fontSize: "0.85rem",
            cursor: "pointer",
          }}
        >
          + Add Subject
        </button>
        <SaveBtn onClick={handleSave} saved={saved} saving={saving} />
      </div>
    </div>
  );
};

// ── Online Classes: Schedule + How to Join & Pay ─────────────
// The schedule box and join/pay steps shown under the packages
// on /online-classes. Editable here so Haroon can change timings
// and payment wording himself (owner.classInfo).
export const ClassInfoSection = ({ owner, updateOwner }) => {
  const toInfo = (val) =>
    val && typeof val === "object"
      ? {
          ...DEFAULT_CLASS_INFO,
          ...val,
          steps:
            Array.isArray(val.steps) && val.steps.length > 0
              ? val.steps.map((s) => ({ icon: "", title: "", text: "", ...s }))
              : DEFAULT_CLASS_INFO.steps.map((s) => ({ ...s })),
        }
      : {
          ...DEFAULT_CLASS_INFO,
          steps: DEFAULT_CLASS_INFO.steps.map((s) => ({ ...s })),
        };

  const [info, setInfo] = useState(() => toInfo(owner?.classInfo));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const syncedRef = useRef(false);

  useEffect(() => {
    if (!syncedRef.current && owner && Object.keys(owner).length > 0) {
      setInfo(toInfo(owner.classInfo));
      syncedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner]);

  const updateStep = (i, field, value) =>
    setInfo({
      ...info,
      steps: info.steps.map((s, idx) =>
        idx === i ? { ...s, [field]: value } : s,
      ),
    });

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      await updateOwner({ ...owner, classInfo: info });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || "Failed to save schedule & steps.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={sectionCard}>
      <h3 style={{ color: "#ffffff", fontWeight: 700, fontSize: "1.1rem" }}>
        🕖 Schedule &amp; How to Join
      </h3>
      <p
        style={{
          color: "#6b7280",
          fontSize: "0.8rem",
          marginTop: "3px",
          marginBottom: "1rem",
          lineHeight: 1.6,
        }}
      >
        The Class Schedule box and "How to Join &amp; Pay" steps shown under
        the packages on the Online Classes page. Edit anything, then press
        Save Changes.
      </p>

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
          ✓ Schedule &amp; steps saved successfully!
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

      <div style={{ marginBottom: "0.75rem" }}>
        <label style={labelStyle}>Schedule Heading</label>
        <input
          style={inputStyle}
          value={info.scheduleTitle}
          onChange={(e) => setInfo({ ...info, scheduleTitle: e.target.value })}
          onFocus={focus()}
          onBlur={blur}
        />
      </div>
      <div style={{ marginBottom: "1rem" }}>
        <label style={labelStyle}>Schedule Text (days &amp; timings)</label>
        <textarea
          style={{ ...inputStyle, minHeight: "90px", resize: "vertical" }}
          value={info.scheduleText}
          onChange={(e) => setInfo({ ...info, scheduleText: e.target.value })}
          onFocus={focus()}
          onBlur={blur}
        />
      </div>
      <div style={{ marginBottom: "1rem" }}>
        <label style={labelStyle}>Steps Heading</label>
        <input
          style={inputStyle}
          value={info.stepsTitle}
          onChange={(e) => setInfo({ ...info, stepsTitle: e.target.value })}
          onFocus={focus()}
          onBlur={blur}
        />
      </div>

      {info.steps.map((step, i) => (
        <div
          key={i}
          style={{
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "12px",
            padding: "1rem",
            marginBottom: "1rem",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "90px 1fr",
              gap: "0.75rem",
              marginBottom: "0.75rem",
            }}
          >
            <div>
              <label style={labelStyle}>Icon</label>
              <input
                style={inputStyle}
                value={step.icon}
                onChange={(e) => updateStep(i, "icon", e.target.value)}
                onFocus={focus()}
                onBlur={blur}
              />
            </div>
            <div>
              <label style={labelStyle}>Step Title</label>
              <input
                style={inputStyle}
                value={step.title}
                onChange={(e) => updateStep(i, "title", e.target.value)}
                onFocus={focus()}
                onBlur={blur}
              />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Step Text</label>
            <textarea
              style={{ ...inputStyle, minHeight: "70px", resize: "vertical" }}
              value={step.text}
              onChange={(e) => updateStep(i, "text", e.target.value)}
              onFocus={focus()}
              onBlur={blur}
            />
          </div>
        </div>
      ))}

      <div style={{ marginBottom: "1rem" }}>
        <label style={labelStyle}>Payment Note (under the steps)</label>
        <textarea
          style={{ ...inputStyle, minHeight: "80px", resize: "vertical" }}
          value={info.paymentNote}
          onChange={(e) => setInfo({ ...info, paymentNote: e.target.value })}
          onFocus={focus()}
          onBlur={blur}
        />
      </div>

      <SaveBtn onClick={handleSave} saved={saved} saving={saving} />
    </div>
  );
};

// ── Online Classes: Booked time slots (monthly) ──────────────
// Monthly calendar for the current month. Pick a date, tick the
// booked hours (8 AM – 10 PM); visitors see them red/"Booked" on
// /online-classes. Keys are per-date: "2026-12-15-8".
export const BookedSlotsSection = ({ owner, updateOwner }) => {
  const [monthOffset, setMonthOffset] = useState(0);
  const calBase = new Date();
  calBase.setDate(1);
  calBase.setMonth(calBase.getMonth() + monthOffset);
  const cal = monthCalendar(calBase);
  const monthTabs = [0, 1].map((offset) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + offset);
    return {
      offset,
      label: `${d.toLocaleString("en-GB", { month: "short" })}-${String(d.getFullYear()).slice(2)}`,
    };
  });
  const [selectedDay, setSelectedDay] = useState(new Date().getDate());
  const [booked, setBooked] = useState(
    Array.isArray(owner?.classInfo?.bookedSlots)
      ? owner.classInfo.bookedSlots
      : [],
  );
  const [students, setStudents] = useState(
    owner?.classInfo?.slotStudents || {},
  );
  const [studentsLearned, setStudentsLearned] = useState(
    owner?.classInfo?.studentsLearned ?? 749,
  );
  const [studentsAuto, setStudentsAuto] = useState(
    owner?.classInfo?.studentsAutoFrom !== "",
  );
  const [enrollName, setEnrollName] = useState("");
  const [enrollPackage, setEnrollPackage] = useState("weekly");
  const [enrollHour, setEnrollHour] = useState(19);
  const [enrollMsg, setEnrollMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const syncedRef = useRef(false);

  useEffect(() => {
    if (!syncedRef.current && owner && Object.keys(owner).length > 0) {
      setBooked(
        Array.isArray(owner.classInfo?.bookedSlots)
          ? owner.classInfo.bookedSlots
          : [],
      );
      setStudents(owner.classInfo?.slotStudents || {});
      setStudentsLearned(owner.classInfo?.studentsLearned ?? 749);
      setStudentsAuto(owner.classInfo?.studentsAutoFrom !== "");
      syncedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner]);

  const toggle = (key) =>
    setBooked(
      booked.includes(key)
        ? booked.filter((k) => k !== key)
        : [...booked, key],
    );

  const handleEnroll = () => {
    const name = enrollName.trim();
    if (!name) {
      setEnrollMsg("Pehle student ka naam likhein.");
      return;
    }
    const daysCount =
      enrollPackage === "daily" ? 1 : enrollPackage === "weekly" ? 6 : 24;
    const newBooked = [...booked];
    const newStudents = { ...students };
    let added = 0;
    let skipped = 0;
    for (let i = 0; i < daysCount; i++) {
      const d = new Date(cal.year, cal.month, selectedDay + i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}-${enrollHour}`;
      if (newBooked.includes(key)) {
        skipped++;
      } else {
        newBooked.push(key);
        added++;
      }
      newStudents[key] = name;
    }
    setBooked(newBooked);
    setStudents(newStudents);
    setEnrollMsg(
      `${name}: ${added} slot(s) booked${skipped ? `, ${skipped} pehle se booked thay` : ""}. Ab Save Changes dabayein.`,
    );
    setEnrollName("");
  };

  const deleteSlot = (key) => {
    setBooked(booked.filter((k) => k !== key));
    const next = { ...students };
    delete next[key];
    setStudents(next);
    setEnrollMsg("Slot delete ho gaya. Ab Save Changes dabayein.");
  };

  const deleteStudent = (name) => {
    const keys = Object.keys(students).filter(
      (k) => (students[k] || "").trim() === name,
    );
    setBooked(booked.filter((k) => !keys.includes(k)));
    const next = { ...students };
    keys.forEach((k) => delete next[k]);
    setStudents(next);
    setEnrollMsg(
      `${name} ke ${keys.length} slot(s) delete ho gaye. Ab Save Changes dabayein.`,
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      // Auto-increase: keep the original start date unless the base
      // number changed or auto was just switched on — then restart
      // counting from today so the displayed total stays correct.
      const today = new Date();
      const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      const baseChanged =
        Number(studentsLearned) !==
        Number(owner?.classInfo?.studentsLearned ?? 749);
      const existingFrom = owner?.classInfo?.studentsAutoFrom;
      const studentsAutoFrom = !studentsAuto
        ? ""
        : baseChanged || !existingFrom
          ? todayKey
          : existingFrom;
      await updateOwner({
        ...owner,
        classInfo: {
          ...(owner.classInfo || {}),
          bookedSlots: booked,
          slotStudents: students,
          studentsLearned: Number(studentsLearned) || 0,
          studentsAutoFrom,
        },
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || "Failed to save booked slots.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={sectionCard}>
      <h3 style={{ color: "#ffffff", fontWeight: 700, fontSize: "1.1rem" }}>
        📅 Booked Time Slots ({cal.monthName.slice(0, 3)}-
        {String(cal.year).slice(2)})
      </h3>
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          marginBottom: "1rem",
        }}
      >
        {monthTabs.map((tab) => (
          <button
            key={tab.offset}
            type="button"
            onClick={() => {
              setMonthOffset(tab.offset);
              setSelectedDay(tab.offset === 0 ? new Date().getDate() : 1);
            }}
            style={{
              padding: "7px 22px",
              borderRadius: "999px",
              cursor: "pointer",
              fontWeight: 800,
              fontSize: "0.9rem",
              border: `1px solid ${monthOffset === tab.offset ? "#22d3ee" : "rgba(255,255,255,0.15)"}`,
              backgroundColor:
                monthOffset === tab.offset
                  ? "rgba(34,211,238,0.16)"
                  : "rgba(255,255,255,0.04)",
              color: monthOffset === tab.offset ? "#22d3ee" : "#9ca3af",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <p
        style={{
          color: "#6b7280",
          fontSize: "0.8rem",
          marginTop: "3px",
          marginBottom: "1rem",
          lineHeight: 1.6,
        }}
      >
        Pick a date, then tick the hours that are booked (8:00 AM to
        10:00 PM). Visitors see ticked slots as "Booked" on the Online
        Classes page. Press Save Changes when done.
      </p>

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
          ✓ Booked slots saved successfully!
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

      <div
        style={{
          border: "1px solid rgba(34,211,238,0.35)",
          backgroundColor: "rgba(34,211,238,0.06)",
          borderRadius: "12px",
          padding: "1rem",
          marginBottom: "1rem",
        }}
      >
        <div
          style={{
            color: "#ffffff",
            fontWeight: 700,
            fontSize: "0.95rem",
            marginBottom: "0.35rem",
          }}
        >
          🎓 Enroll Student (auto-book)
        </div>
        <p
          style={{
            color: "#6b7280",
            fontSize: "0.78rem",
            lineHeight: 1.6,
            marginBottom: "0.85rem",
          }}
        >
          Student ka naam sirf Admin mein show hoga, website par nahi.
          Neeche calendar se start date select karein, package aur time
          choose karein — Daily = 1 din, Weekly = 6 din, Monthly = 24 din,
          roz usi time par slot auto-book ho jayega. Phir Save Changes
          dabayein.
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "0.75rem",
            alignItems: "end",
          }}
        >
          <div>
            <label style={labelStyle}>Student Name (Admin only)</label>
            <input
              style={inputStyle}
              placeholder="Student name"
              value={enrollName}
              onChange={(e) => setEnrollName(e.target.value)}
              onFocus={focus()}
              onBlur={blur}
            />
          </div>
          <div>
            <label style={labelStyle}>Package</label>
            <DarkSelect
              value={enrollPackage}
              onChange={setEnrollPackage}
              options={[
                { value: "daily", label: "Daily (1 class)" },
                { value: "weekly", label: "Weekly (6 classes)" },
                { value: "monthly", label: "Monthly (24 classes)" },
              ]}
            />
          </div>
          <div>
            <label style={labelStyle}>Class Time</label>
            <DarkSelect
              value={enrollHour}
              onChange={(v) => setEnrollHour(Number(v))}
              options={CLASS_SLOT_HOURS.map((hour) => ({
                value: hour,
                label: slotShortLabel(hour),
              }))}
            />
          </div>
          <button
            type="button"
            onClick={handleEnroll}
            style={{
              padding: "11px 18px",
              borderRadius: "10px",
              border: "none",
              cursor: "pointer",
              fontWeight: 800,
              fontSize: "0.9rem",
              backgroundColor: "#22d3ee",
              color: "#04202b",
            }}
          >
            Enroll &amp; Book Slots
          </button>
        </div>
        {enrollMsg && (
          <div
            style={{
              marginTop: "0.75rem",
              color: "#34d399",
              fontSize: "0.85rem",
              fontWeight: 600,
            }}
          >
            {enrollMsg}
          </div>
        )}
        <div style={{ marginTop: "1rem", maxWidth: "340px" }}>
          <label style={labelStyle}>
            Students already learned (website counter)
          </label>
          <input
            style={inputStyle}
            type="number"
            value={studentsLearned}
            onChange={(e) => setStudentsLearned(e.target.value)}
            onFocus={focus()}
            onBlur={blur}
          />
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
              color: "#e5e7eb",
              fontWeight: 700,
              fontSize: "0.88rem",
              marginTop: "0.85rem",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={studentsAuto}
              onChange={(e) => setStudentsAuto(e.target.checked)}
              style={{ width: "18px", height: "18px", accentColor: "#22d3ee" }}
            />
            Rozana auto increase (kabhi 1, kabhi 2)
          </label>
          <p
            style={{
              color: "#6b7280",
              fontSize: "0.78rem",
              marginTop: "0.45rem",
              lineHeight: 1.6,
            }}
          >
            On ho to website par counter har roz 1 ya 2 barh jayega. Upar
            wala number badlein ge to counting usi din se dobara shuru hogi.
          </p>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: "0.4rem",
          marginBottom: "1rem",
        }}
      >
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div
            key={d}
            style={{
              color: "#6b7280",
              fontSize: "0.72rem",
              fontWeight: 700,
              textAlign: "center",
            }}
          >
            {d}
          </div>
        ))}
        {Array.from({ length: cal.firstWeekday }).map((_, i) => {
          const prevMonthDays = new Date(cal.year, cal.month, 0).getDate();
          const day = prevMonthDays - cal.firstWeekday + 1 + i;
          return (
            <div
              key={`prev-${day}`}
              style={{
                padding: "0.45rem 0.15rem",
                borderRadius: "9px",
                textAlign: "center",
                border: "1px dashed rgba(255,255,255,0.06)",
                color: "#4b5563",
                opacity: 0.55,
              }}
            >
              <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{day}</div>
              <div style={{ fontSize: "0.62rem", fontWeight: 700 }}>Expired</div>
            </div>
          );
        })}
        {cal.dates.map((day) => {
          const bookedCount = CLASS_SLOT_HOURS.filter((hour) =>
            booked.includes(cal.keyFor(day, hour)),
          ).length;
          const selected = day === selectedDay;
          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              style={{
                padding: "0.45rem 0.15rem",
                borderRadius: "9px",
                cursor: "pointer",
                textAlign: "center",
                border: `1px solid ${selected ? "#22d3ee" : "rgba(255,255,255,0.1)"}`,
                backgroundColor: selected
                  ? "rgba(34,211,238,0.14)"
                  : "rgba(255,255,255,0.03)",
                color: "#e5e7eb",
              }}
            >
              <div style={{ fontWeight: 800, fontSize: "0.9rem" }}>{day}</div>
              <div
                style={{
                  fontSize: "0.62rem",
                  fontWeight: 700,
                  color: bookedCount > 0 ? "#f87171" : "#34d399",
                }}
              >
                {bookedCount > 0 ? `${bookedCount} booked` : "free"}
              </div>
            </button>
          );
        })}
        {Array.from({
          length: (7 - ((cal.firstWeekday + cal.daysInMonth) % 7)) % 7,
        }).map((_, i) => {
          const day = i + 1;
          return (
            <button
              key={`next-${day}`}
              type="button"
              onClick={() => {
                if (monthOffset === 0) {
                  setMonthOffset(1);
                  setSelectedDay(day);
                }
              }}
              style={{
                padding: "0.45rem 0.15rem",
                borderRadius: "9px",
                cursor: monthOffset === 0 ? "pointer" : "default",
                textAlign: "center",
                border: "1px dashed rgba(255,255,255,0.12)",
                backgroundColor: "rgba(255,255,255,0.02)",
                color: "#6b7280",
                opacity: 0.75,
              }}
            >
              <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{day}</div>
              <div
                style={{
                  fontSize: "0.62rem",
                  fontWeight: 700,
                  color: "#34d399",
                }}
              >
                next
              </div>
            </button>
          );
        })}
      </div>

      <div
        style={{
          color: "#e5e7eb",
          fontWeight: 700,
          fontSize: "0.92rem",
          marginBottom: "0.6rem",
        }}
      >
        {selectedDay} {cal.monthName} {cal.year} — tick booked hours
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(92px, 1fr))",
          gap: "0.45rem",
        }}
      >
        {CLASS_SLOT_HOURS.map((hour) => {
          const key = cal.keyFor(selectedDay, hour);
          const isBooked = booked.includes(key);
          return (
            <label
              key={key}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 8px",
                borderRadius: "8px",
                border: `1px solid ${isBooked ? "rgba(239,68,68,0.45)" : "rgba(255,255,255,0.1)"}`,
                backgroundColor: isBooked ? "rgba(239,68,68,0.1)" : "transparent",
                color: isBooked ? "#f87171" : "#9ca3af",
                fontSize: "0.8rem",
                fontWeight: isBooked ? 700 : 400,
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={isBooked}
                onChange={() => toggle(key)}
                style={{ width: "15px", height: "15px", accentColor: "#ef4444" }}
              />
              {slotShortLabel(hour)}
            </label>
          );
        })}
      </div>

      {CLASS_SLOT_HOURS.filter((hour) =>
        booked.includes(cal.keyFor(selectedDay, hour)),
      ).length > 0 && (
        <div style={{ marginTop: "1rem" }}>
          <div
            style={{
              color: "#e5e7eb",
              fontWeight: 700,
              fontSize: "0.92rem",
              marginBottom: "0.6rem",
            }}
          >
            🎓 Enrolled student names (Admin only — website par show nahi hongay)
          </div>
          {CLASS_SLOT_HOURS.filter((hour) =>
            booked.includes(cal.keyFor(selectedDay, hour)),
          ).map((hour) => {
            const key = cal.keyFor(selectedDay, hour);
            return (
              <div
                key={key}
                style={{
                  display: "grid",
                  gridTemplateColumns: "110px 1fr auto",
                  gap: "0.75rem",
                  alignItems: "center",
                  marginBottom: "0.6rem",
                }}
              >
                <span style={{ color: "#f87171", fontSize: "0.85rem", fontWeight: 700 }}>
                  {slotShortLabel(hour)} booked
                </span>
                <input
                  style={inputStyle}
                  placeholder="Student name"
                  value={students[key] || ""}
                  onChange={(e) =>
                    setStudents({ ...students, [key]: e.target.value })
                  }
                  onFocus={focus()}
                  onBlur={blur}
                />
                <button
                  type="button"
                  onClick={() => deleteSlot(key)}
                  title="Delete this booked slot"
                  style={{
                    padding: "9px 16px",
                    borderRadius: "10px",
                    border: "1px solid rgba(239,68,68,0.5)",
                    backgroundColor: "rgba(239,68,68,0.12)",
                    color: "#f87171",
                    fontWeight: 800,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                  }}
                >
                  🗑 Delete
                </button>
              </div>
            );
          })}
        </div>
      )}

      {(() => {
        const names = [
          ...new Set(
            Object.values(students)
              .map((n) => (n || "").trim())
              .filter(Boolean),
          ),
        ];
        if (names.length === 0) return null;
        return (
          <div style={{ marginTop: "1.25rem" }}>
            <div
              style={{
                color: "#e5e7eb",
                fontWeight: 700,
                fontSize: "0.92rem",
                marginBottom: "0.6rem",
              }}
            >
              🎓 Enrolled Students (Admin only)
            </div>
            {names.map((name) => {
              const count = Object.values(students).filter(
                (n) => (n || "").trim() === name,
              ).length;
              return (
                <div
                  key={name}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                    padding: "0.6rem 0.85rem",
                    marginBottom: "0.5rem",
                    borderRadius: "10px",
                    border: "1px solid rgba(255,255,255,0.1)",
                    backgroundColor: "rgba(255,255,255,0.03)",
                  }}
                >
                  <span style={{ color: "#e5e7eb", fontWeight: 700 }}>
                    {name}
                    <span style={{ color: "#6b7280", fontWeight: 400 }}>
                      {" "}
                      · {count} slot(s)
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteStudent(name)}
                    style={{
                      padding: "7px 14px",
                      borderRadius: "9px",
                      border: "1px solid rgba(239,68,68,0.5)",
                      backgroundColor: "rgba(239,68,68,0.12)",
                      color: "#f87171",
                      fontWeight: 800,
                      fontSize: "0.82rem",
                      cursor: "pointer",
                    }}
                  >
                    🗑 Delete Student
                  </button>
                </div>
              );
            })}
          </div>
        );
      })()}

      <div style={{ marginTop: "1rem" }}>
        <SaveBtn onClick={handleSave} saved={saved} saving={saving} />
      </div>
    </div>
  );
};
