import { ContactForm } from "../components/ContactForm";
import { useSiteData } from "../context/SiteDataContext";
import { usePageMeta } from "../hooks/usePageMeta";

const inner = { width: "100%", padding: "0 clamp(1.5rem, 5vw, 6rem)" };

export const ContactPage = () => {
  // ← all contact info comes from database via context
  const { owner } = useSiteData();
  // Response time is editable in Admin → About → Profile Info.
  // Stored as just the duration ("1 hour"); strip a leading "Within"
  // in case it was ever typed with one.
  const responseTime =
    (owner.responseTime || "1 hour").replace(/^within\s+/i, "").trim() ||
    "1 hour";

  usePageMeta({
    title: "Contact SaleemiExpert — Get a Free Quote",
    description: `Tell us about your store and products — get a free quote for Shopify & WooCommerce uploads within ${responseTime}. WhatsApp available.`,
  });

  const whatsappNumber = (owner.whatsapp || "").replace(/\D/g, "");

  // Build contact info dynamically from database
  const contactItems = [
    owner.email && {
      icon: "📧",
      label: "Email",
      value: owner.email,
      href: `mailto:${owner.email}`,
    },
    owner.whatsapp && {
      icon: "💬",
      label: "WhatsApp",
      value: owner.whatsapp,
      href: `https://wa.me/${whatsappNumber}`,
    },
    owner.location && {
      icon: "📍",
      label: "Location",
      value: owner.location,
      href: null,
    },
    { icon: "⏰", label: "Response", value: `Within ${responseTime}`, href: null },
  ].filter(Boolean);

  return (
    <div style={{ paddingTop: "6rem" }}>
      {/* Header */}
      <section
        style={{ width: "100%", padding: "1.5rem 0 2rem", backgroundColor: "#070b1d" }}
      >
        <div style={{ ...inner, textAlign: "center" }}>
          <p
            style={{
              color: "#1C9BEC",
              textTransform: "uppercase",
              letterSpacing: "4px",
              fontSize: "clamp(0.75rem, 1vw, 1rem)",
              marginBottom: "1rem",
            }}
          >
            Get in Touch
          </p>
          <h1
            style={{
              color: "#ffffff",
              fontSize: "clamp(2.5rem, 4vw, 6rem)",
              fontWeight: 900,
              marginBottom: "1.5rem",
            }}
          >
            Let's Work <span style={{ color: "#1C9BEC" }}>Together</span>
          </h1>
          <p
            style={{
              color: "#9ca3af",
              fontSize: "clamp(1rem, 1.3vw, 1.4rem)",
              lineHeight: 1.7,
            }}
          >
            Send your project details and let's make it happen.
          </p>
        </div>
      </section>

      {/* Contact section */}
      <section
        style={{ width: "100%", padding: "3rem 0", backgroundColor: "#050816" }}
      >
        <div style={inner}>
          <div
            style={{
              display: "grid",
              gap: "4rem",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              alignItems: "start",
            }}
          >
            {/* Left — Info from database */}
            <div>
              <h2
                style={{
                  color: "#ffffff",
                  fontSize: "clamp(1.75rem, 2.5vw, 3.5rem)",
                  fontWeight: 900,
                  marginBottom: "1rem",
                }}
              >
                Send a <span style={{ color: "#1C9BEC" }}>Message</span>
              </h2>
              <p
                style={{
                  color: "#9ca3af",
                  lineHeight: 1.7,
                  marginBottom: "2.5rem",
                  fontSize: "clamp(0.875rem, 1.1vw, 1.2rem)",
                }}
              >
                Fill out the form and I'll get back to you within {responseTime}.
              </p>

              {/* Contact info cards — built from database */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1.25rem",
                  marginBottom: "2.5rem",
                }}
              >
                {contactItems.map(({ icon, label, value, href }) => (
                  <div
                    key={label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1.25rem",
                      padding: "clamp(1rem, 1.5vw, 1.75rem)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "1rem",
                      backgroundColor: "rgba(255,255,255,0.05)",
                    }}
                  >
                    <div
                      style={{
                        width: "clamp(40px, 3.5vw, 60px)",
                        height: "clamp(40px, 3.5vw, 60px)",
                        borderRadius: "0.75rem",
                        backgroundColor: "rgba(15,123,196,0.2)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "clamp(1rem, 1.5vw, 1.5rem)",
                        flexShrink: 0,
                      }}
                    >
                      {icon}
                    </div>
                    <div>
                      <p
                        style={{
                          color: "#9ca3af",
                          fontSize: "clamp(0.75rem, 1vw, 1rem)",
                        }}
                      >
                        {label}
                      </p>
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            color: "#ffffff",
                            fontWeight: 600,
                            textDecoration: "none",
                            fontSize: "clamp(0.875rem, 1.1vw, 1.2rem)",
                            transition: "color 0.2s",
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.color = "#1C9BEC")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.color = "#ffffff")
                          }
                        >
                          {value}
                        </a>
                      ) : (
                        <p
                          style={{
                            color: "#ffffff",
                            fontWeight: 600,
                            fontSize: "clamp(0.875rem, 1.1vw, 1.2rem)",
                          }}
                        >
                          {value}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Response badge */}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "clamp(10px, 1vw, 16px) clamp(16px, 1.5vw, 24px)",
                  borderRadius: "9999px",
                  border: "1px solid rgba(28,155,236,0.3)",
                  backgroundColor: "rgba(28,155,236,0.05)",
                }}
              >
                <span
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "9999px",
                    backgroundColor: "#4ade80",
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    color: "#d1d5db",
                    fontSize: "clamp(0.8rem, 1vw, 1.1rem)",
                  }}
                >
                  Usually responds within{" "}
                  <span style={{ color: "#1C9BEC", fontWeight: 600 }}>
                    {responseTime}
                  </span>
                </span>
              </div>
            </div>

            {/* Right — Form */}
            <div
              style={{
                padding: "clamp(1.5rem, 2vw, 2.5rem)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "1.5rem",
                backgroundColor: "rgba(255,255,255,0.05)",
              }}
            >
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
