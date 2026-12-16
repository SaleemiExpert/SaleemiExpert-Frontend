import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useSiteData } from "../context/SiteDataContext";
import { getClassPackages, getClassInfo } from "../constants/classes";

// ── Website chatbot ────────────────────────────────────────────
// Implements the approved chat script/flow: welcome menu →
// Online Classes / Services / Free Downloads / Talk to Haroon.
// Prices, packages, services and download count are read live
// from the database, so the bot never quotes stale numbers.
// Settings (on/off, bot name, welcome text) live in
// Admin → Chatbot (owner.chatbot). The bot never confirms a
// payment or seat — that stays with Haroon on WhatsApp.

const PAYMENT_NUMBER = "0333 7623998";
const PAYMENT_NAME = "HAROON SALEEM";

const DEFAULT_WELCOME =
  "Assalam-o-Alaikum! 👋 Welcome to SaleemiExpert.\nI am the SaleemiExpert assistant. How can I help you today?";

const MENU_CHIPS = [
  { label: "🎓 Online Classes", action: "classes" },
  { label: "🛍️ Shopify Services", action: "services" },
  { label: "📥 Free Downloads", action: "downloads" },
  { label: "🙋 Talk to Haroon", action: "human" },
];

const formatRs = (price) => {
  const n = Number(String(price || "").replace(/[^\d.]/g, ""));
  return n > 0 ? `Rs ${n.toLocaleString("en-US")}` : "";
};

export const Chatbot = () => {
  const { owner, services } = useSiteData();
  const settings = owner?.chatbot || {};
  const enabled = settings.enabled !== false;
  const botName = settings.botName || "SaleemiExpert Assistant";
  const welcome = settings.welcome || DEFAULT_WELCOME;

  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const [messages, setMessages] = useState([]);
  const [chips, setChips] = useState([]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [misses, setMisses] = useState(0);
  const scrollRef = useRef(null);
  const timerRef = useRef(null);

  const whatsappNumber =
    (owner?.whatsapp || "").replace(/\D/g, "") || "923347167040";
  const waLink = (text) =>
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing, open]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  if (!enabled) return null;

  const botSay = (text, nextChips = MENU_CHIPS, buttons = []) => {
    setTyping(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { from: "bot", text, buttons }]);
      setChips(nextChips);
    }, 650);
  };

  const userSay = (text) =>
    setMessages((m) => [...m, { from: "user", text }]);

  const showMenu = () => {
    setMisses(0);
    botSay(`${welcome}\n\nPlease choose an option:`, MENU_CHIPS);
  };

  const showClasses = () => {
    const packages = getClassPackages(owner);
    const info = getClassInfo(owner);
    const students = info?.studentsLearned
      ? ` — ${Number(info.studentsLearned).toLocaleString("en-US")}+ students enrolled`
      : "";
    const lines = packages.map((pkg) => {
      const firstFeature = (pkg.features || "").split("\n")[0]?.trim();
      const price = formatRs(pkg.price);
      return `• ${pkg.name}${price ? ` — ${price}` : " — Ask price on WhatsApp"}${firstFeature ? ` (${firstFeature})` : ""}`;
    });
    botSay(
      `🎓 Live 1-on-1 Online Classes${students}\nLearn directly with Haroon Saleemi.\n\n📦 Packages:\n${lines.join("\n")}\n\n🕖 Timings: Monday–Sunday, 8 AM–10 PM (Pakistan time)`,
      [
        { label: "📅 Book my class slot", action: "booking" },
        { label: "💳 How payment works", action: "payment" },
        { label: "🏠 Main menu", action: "menu" },
      ],
    );
  };

  const showBooking = () => {
    botSay(
      "Great choice! 🎉\nTap Book Me on your package, choose your date and time slot, then send your payment screenshot on WhatsApp — your seat will be confirmed right after.",
      [
        { label: "💳 How payment works", action: "payment" },
        { label: "🏠 Main menu", action: "menu" },
      ],
      [{ label: "📅 Book on Online Classes page", to: "/online-classes" }],
    );
  };

  const showPayment = () => {
    botSay(
      `💳 Payment methods\nJazzCash / Easypaisa / Raast\nNumber: ${PAYMENT_NUMBER}\nName: ${PAYMENT_NAME}\n\nAfter payment, send the screenshot on WhatsApp. Haroon will verify it and confirm your seat personally. ✅`,
      [
        { label: "📅 Book my class slot", action: "booking" },
        { label: "🏠 Main menu", action: "menu" },
      ],
      [
        {
          label: "💬 Send screenshot on WhatsApp",
          href: waLink(
            "Assalam-o-Alaikum! I have paid for online classes. Here is my payment screenshot.",
          ),
        },
      ],
    );
  };

  const showServices = () => {
    const titles = (services || [])
      .map((s) => s.title || s.name)
      .filter(Boolean);
    const list = titles.length
      ? titles.map((t) => `• ${t}`).join("\n")
      : "• Shopify / WooCommerce product upload\n• CSV import & bulk automation\n• Website development";
    botSay(
      `🛍️ E-Commerce Services by SaleemiExpert\n${list}\n\nPackages start from $299. For an exact quote, send your store link and the work you need on WhatsApp — Haroon will reply personally with price and time.`,
      [
        { label: "🎓 Online Classes", action: "classes" },
        { label: "🏠 Main menu", action: "menu" },
      ],
      [
        { label: "⚡ View all services", to: "/services" },
        {
          label: "💬 Get a quote on WhatsApp",
          href: waLink(
            "Hi SaleemiExpert! I need a quote for my store. My store link is: ",
          ),
        },
      ],
    );
  };

  const showDownloads = () => {
    const count = Array.isArray(owner?.downloads) ? owner.downloads.length : 0;
    botSay(
      `📥 Free Downloads\nGet ${count > 0 ? `${count} ` : ""}free guides on Shopify, WooCommerce, freelancing and AI tools. Tap Download Free on any guide. Enjoy! 😊`,
      [
        { label: "🎓 Online Classes", action: "classes" },
        { label: "🏠 Main menu", action: "menu" },
      ],
      [{ label: "📥 Open Free Downloads", to: "/downloads" }],
    );
  };

  const showHuman = () => {
    botSay(
      "Sure! 🙏 Haroon will reply personally on WhatsApp as soon as he is available (8 AM–10 PM Pakistan time).",
      [{ label: "🏠 Main menu", action: "menu" }],
      [
        {
          label: "💬 Chat with Haroon on WhatsApp",
          href: waLink("Assalam-o-Alaikum Haroon! I have a question."),
        },
      ],
    );
  };

  const runAction = (action) => {
    setMisses(0);
    if (action === "classes") showClasses();
    else if (action === "booking") showBooking();
    else if (action === "payment") showPayment();
    else if (action === "services") showServices();
    else if (action === "downloads") showDownloads();
    else if (action === "human") showHuman();
    else showMenu();
  };

  const handleChip = (chip) => {
    userSay(chip.label.replace(/^\S+\s/, ""));
    setChips([]);
    runAction(chip.action);
  };

  const handleText = (raw) => {
    const text = raw.trim();
    if (!text) return;
    userSay(text);
    setChips([]);
    const t = text.toLowerCase();

    if (/^(1|class|classes|fees|fee|price|prices|package|packages)$/.test(t) ||
        /(class|fees|tuition|course|seekhna|parhna)/.test(t)) {
      runAction("classes");
    } else if (/(book|booking|slot|enroll|admission|join)/.test(t)) {
      runAction("booking");
    } else if (/(pay|payment|jazzcash|easypaisa|raast|screenshot)/.test(t)) {
      runAction("payment");
    } else if (/(shopify|woocommerce|store|upload|csv|service|quote|website)/.test(t)) {
      runAction("services");
    } else if (/(download|guide|free|pdf|file)/.test(t)) {
      runAction("downloads");
    } else if (/(human|agent|haroon|call|talk|baat)/.test(t)) {
      runAction("human");
    } else if (/(menu|home|options|start|hi|hello|salam|assalam|hey)/.test(t)) {
      showMenu();
    } else if (/(timing|time|schedule|kab|when)/.test(t)) {
      setMisses(0);
      botSay(
        "🕖 Classes run Monday–Sunday, 8 AM–10 PM (Pakistan time), live 1-on-1 on Google Meet / Zoom.",
        [
          { label: "📅 Book my class slot", action: "booking" },
          { label: "🏠 Main menu", action: "menu" },
        ],
      );
    } else if (misses >= 1) {
      setMisses(0);
      showHuman();
    } else {
      setMisses(misses + 1);
      botSay(
        "Sorry, I did not understand that. 🙏 Please choose an option:",
        MENU_CHIPS,
      );
    }
  };

  const toggleOpen = () => {
    const next = !open;
    setOpen(next);
    if (next && !started) {
      setStarted(true);
      showMenu();
    }
  };

  const buttonBottom = "calc(2rem + clamp(52px, 4vw, 64px) + 0.75rem)";

  return (
    <>
      {/* Floating chat button — sits above the WhatsApp button */}
      <button
        onClick={toggleOpen}
        title="Chat with SaleemiExpert Assistant"
        aria-label="Open chat"
        style={{
          position: "fixed",
          bottom: buttonBottom,
          right: "2rem",
          zIndex: 999,
          width: "clamp(52px, 4vw, 64px)",
          height: "clamp(52px, 4vw, 64px)",
          borderRadius: "9999px",
          border: "none",
          cursor: "pointer",
          background: "linear-gradient(135deg, #06b6d4, #22d3ee)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 24px rgba(34,211,238,0.45)",
          transition: "transform 0.2s, box-shadow 0.2s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.12)";
          e.currentTarget.style.boxShadow = "0 8px 36px rgba(34,211,238,0.65)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.boxShadow = "0 4px 24px rgba(34,211,238,0.45)";
        }}
      >
        {open ? (
          <span style={{ color: "#ffffff", fontSize: "1.4rem", fontWeight: 700 }}>
            ✕
          </span>
        ) : (
          <svg
            viewBox="0 0 24 24"
            width="30"
            height="30"
            fill="white"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M12 2C6.48 2 2 5.64 2 10.13c0 2.55 1.44 4.82 3.7 6.28-.16 1.13-.68 2.78-1.7 3.84 0 0 2.55-.31 4.6-1.48 1.06.29 2.2.45 3.4.45 5.52 0 10-3.64 10-8.13S17.52 2 12 2z" />
          </svg>
        )}
      </button>

      {/* Chat window */}
      {open && (
        <div
          style={{
            position: "fixed",
            right: "1rem",
            bottom: `calc(${buttonBottom} + clamp(52px, 4vw, 64px) + 0.75rem)`,
            zIndex: 1000,
            width: "min(370px, calc(100vw - 2rem))",
            height: "min(540px, calc(100dvh - 12rem))",
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#0a1128",
            border: "1px solid rgba(34,211,238,0.35)",
            borderRadius: "1.25rem",
            boxShadow: "0 24px 70px rgba(0,0,0,0.6)",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "0.9rem 1.1rem",
              background: "linear-gradient(135deg, #0e7490, #06b6d4)",
              display: "flex",
              alignItems: "center",
              gap: "0.7rem",
            }}
          >
            <span style={{ fontSize: "1.5rem" }}>🤖</span>
            <div style={{ flex: 1 }}>
              <div style={{ color: "#ffffff", fontWeight: 800, fontSize: "0.98rem" }}>
                {botName}
              </div>
              <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.75rem" }}>
                ● Online — replies instantly
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              style={{
                background: "none",
                border: "none",
                color: "#ffffff",
                fontSize: "1.15rem",
                cursor: "pointer",
                padding: "0.2rem",
              }}
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "1rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.6rem",
            }}
          >
            {messages.map((msg, i) => (
              <div
                key={i}
                style={{
                  alignSelf: msg.from === "user" ? "flex-end" : "flex-start",
                  maxWidth: "85%",
                }}
              >
                <div
                  style={{
                    padding: "0.65rem 0.85rem",
                    borderRadius:
                      msg.from === "user"
                        ? "1rem 1rem 0.25rem 1rem"
                        : "1rem 1rem 1rem 0.25rem",
                    backgroundColor:
                      msg.from === "user"
                        ? "#06b6d4"
                        : "rgba(255,255,255,0.07)",
                    color: "#ffffff",
                    fontSize: "0.88rem",
                    lineHeight: 1.55,
                    whiteSpace: "pre-line",
                    wordBreak: "break-word",
                  }}
                >
                  {msg.text}
                </div>
                {msg.buttons?.length > 0 && (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.4rem",
                      marginTop: "0.45rem",
                    }}
                  >
                    {msg.buttons.map((btn) =>
                      btn.to ? (
                        <Link
                          key={btn.label}
                          to={btn.to}
                          onClick={() => setOpen(false)}
                          style={actionButtonStyle}
                        >
                          {btn.label}
                        </Link>
                      ) : (
                        <a
                          key={btn.label}
                          href={btn.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={actionButtonStyle}
                        >
                          {btn.label}
                        </a>
                      ),
                    )}
                  </div>
                )}
              </div>
            ))}
            {typing && (
              <div
                style={{
                  alignSelf: "flex-start",
                  padding: "0.65rem 0.9rem",
                  borderRadius: "1rem 1rem 1rem 0.25rem",
                  backgroundColor: "rgba(255,255,255,0.07)",
                  color: "#9ca3af",
                  fontSize: "0.88rem",
                }}
              >
                Typing…
              </div>
            )}
          </div>

          {/* Quick reply chips */}
          {chips.length > 0 && !typing && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.45rem",
                padding: "0 1rem 0.7rem",
              }}
            >
              {chips.map((chip) => (
                <button
                  key={chip.label}
                  onClick={() => handleChip(chip)}
                  style={{
                    padding: "0.45rem 0.8rem",
                    borderRadius: "999px",
                    border: "1px solid rgba(34,211,238,0.55)",
                    backgroundColor: "rgba(34,211,238,0.1)",
                    color: "#a5f3fc",
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "rgba(34,211,238,0.28)";
                    e.currentTarget.style.color = "#ffffff";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "rgba(34,211,238,0.1)";
                    e.currentTarget.style.color = "#a5f3fc";
                  }}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleText(input);
              setInput("");
            }}
            style={{
              display: "flex",
              gap: "0.5rem",
              padding: "0.75rem",
              borderTop: "1px solid rgba(255,255,255,0.08)",
              backgroundColor: "rgba(255,255,255,0.03)",
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message…"
              style={{
                flex: 1,
                padding: "0.65rem 0.9rem",
                borderRadius: "999px",
                border: "1px solid rgba(255,255,255,0.14)",
                backgroundColor: "rgba(255,255,255,0.06)",
                color: "#ffffff",
                fontSize: "0.88rem",
                outline: "none",
              }}
            />
            <button
              type="submit"
              aria-label="Send message"
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "999px",
                border: "none",
                cursor: "pointer",
                background: "linear-gradient(135deg, #06b6d4, #22d3ee)",
                color: "#ffffff",
                fontSize: "1rem",
                flexShrink: 0,
              }}
            >
              ➤
            </button>
          </form>
        </div>
      )}
    </>
  );
};

const actionButtonStyle = {
  display: "block",
  textAlign: "center",
  padding: "0.6rem 0.9rem",
  borderRadius: "0.75rem",
  background: "linear-gradient(135deg, #06b6d4, #22d3ee)",
  color: "#ffffff",
  fontSize: "0.85rem",
  fontWeight: 800,
  textDecoration: "none",
};
