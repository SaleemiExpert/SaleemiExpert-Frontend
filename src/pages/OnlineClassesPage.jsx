import { useSiteData } from "../context/SiteDataContext";
import { usePageMeta } from "../hooks/usePageMeta";
import { SectionHeader } from "../components/SectionHeader";
import { getClassPackages } from "../constants/classes";

const inner = { width: "100%", padding: "0 clamp(1.5rem, 5vw, 6rem)" };

// Online Classes page — 1-on-1 live classes (Excel, Shopify &
// WooCommerce, e-commerce) with Daily / Weekly / Monthly packages.
// Packages and prices are editable in Admin → About → Online
// Classes; until Haroon sets a price, the card asks students to
// confirm the price on WhatsApp. Enrolment + payment happen on
// WhatsApp: student picks a package, gets payment details
// (Easypaisa / JazzCash / bank) privately, sends the payment
// screenshot, and receives the class link.
export const OnlineClassesPage = () => {
  usePageMeta({
    title: "Online Classes — Excel, Shopify & E-commerce | SaleemiExpert",
    description:
      "1-on-1 live online classes with SaleemiExpert: Microsoft Excel, Shopify & WooCommerce and e-commerce. Daily, weekly and monthly packages, Monday to Saturday evening (Pakistan time). Enrol on WhatsApp.",
  });

  const { owner } = useSiteData();
  const packages = getClassPackages(owner);
  const whatsapp = (owner?.whatsapp || "").replace(/\D/g, "");

  const enrollHref = (pkg) => {
    const priceLine = pkg.price
      ? ` (${pkg.price} ${pkg.unit || ""})`.trimEnd()
      : "";
    const message = encodeURIComponent(
      `Assalam-o-Alaikum! I want to join Online Classes — ${pkg.name}${priceLine}. Please share the payment details and available time slot.`,
    );
    return whatsapp
      ? `https://wa.me/${whatsapp}?text=${message}`
      : "/contact";
  };

  const steps = [
    {
      icon: "📦",
      title: "1. Choose a Package",
      text: "Daily, Weekly or Monthly — pick what suits your time and budget.",
    },
    {
      icon: "💬",
      title: "2. Enrol on WhatsApp",
      text: "Tap Enroll Now and tell us your subject and preferred time slot.",
    },
    {
      icon: "💳",
      title: "3. Send Payment",
      text: "Pay easily via Easypaisa, JazzCash or bank transfer — details are shared with you privately on WhatsApp. Send the payment screenshot to confirm your seat.",
    },
    {
      icon: "🎥",
      title: "4. Join Your Class",
      text: "You receive the Google Meet / Zoom link and your live 1-on-1 class starts at your slot.",
    },
  ];

  return (
    <div style={{ paddingTop: "6rem", backgroundColor: "#050816" }}>
      <section style={{ width: "100%", padding: "3rem 0 5rem" }}>
        <div style={inner}>
          <SectionHeader
            eyebrow="Online Classes"
            title="Learn Live, 1-on-1"
            subtitle="Live online classes for Microsoft Excel, Shopify & WooCommerce and e-commerce — taught personally, at your pace, with practical work in every class. No recorded videos, no crowded batches."
            titleTag="h1"
          />

          {/* Subjects */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              justifyContent: "center",
              marginBottom: "3rem",
            }}
          >
            {[
              "📊 Microsoft Excel",
              "🛍️ Shopify & WooCommerce",
              "📦 Bulk Product Upload",
              "💼 E-commerce & Freelancing",
            ].map((subject) => (
              <span
                key={subject}
                style={{
                  padding: "9px 20px",
                  borderRadius: "9999px",
                  border: "1px solid rgba(34,211,238,0.35)",
                  backgroundColor: "rgba(34,211,238,0.08)",
                  color: "#e5e7eb",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                }}
              >
                {subject}
              </span>
            ))}
          </div>

          {/* Packages — fixed-width cards, centred (never stretched) */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "1.5rem",
              justifyContent: "center",
              alignItems: "stretch",
            }}
          >
            {packages.map((pkg, i) => {
              const features = (pkg.features || "")
                .split("\n")
                .map((f) => f.trim())
                .filter(Boolean);
              return (
                <div
                  key={`${pkg.name}-${i}`}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    flex: "1 1 320px",
                    maxWidth: "380px",
                    padding: "clamp(1.5rem, 2vw, 2rem)",
                    borderRadius: "1.5rem",
                    backgroundColor: pkg.highlighted
                      ? "rgba(34,211,238,0.08)"
                      : "rgba(255,255,255,0.04)",
                    border: pkg.highlighted
                      ? "1px solid rgba(34,211,238,0.55)"
                      : "1px solid rgba(255,255,255,0.08)",
                    position: "relative",
                  }}
                >
                  {pkg.highlighted && (
                    <span
                      style={{
                        position: "absolute",
                        top: "-13px",
                        left: "50%",
                        transform: "translateX(-50%)",
                        padding: "4px 16px",
                        borderRadius: "9999px",
                        backgroundColor: "#06b6d4",
                        color: "#ffffff",
                        fontSize: "0.72rem",
                        fontWeight: 800,
                        textTransform: "uppercase",
                        letterSpacing: "1.2px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      Best Value
                    </span>
                  )}

                  <h3
                    style={{
                      color: "#ffffff",
                      fontSize: "1.35rem",
                      fontWeight: 800,
                      marginBottom: "0.5rem",
                      textAlign: "center",
                    }}
                  >
                    {pkg.name}
                  </h3>

                  <div style={{ textAlign: "center", marginBottom: "1rem" }}>
                    {pkg.price ? (
                      <>
                        <span
                          style={{
                            color: "#22d3ee",
                            fontSize: "2rem",
                            fontWeight: 900,
                          }}
                        >
                          {pkg.price}
                        </span>{" "}
                        <span style={{ color: "#9ca3af", fontSize: "0.9rem" }}>
                          {pkg.unit}
                        </span>
                      </>
                    ) : (
                      <span
                        style={{
                          color: "#22d3ee",
                          fontSize: "1.05rem",
                          fontWeight: 700,
                        }}
                      >
                        Ask price on WhatsApp
                      </span>
                    )}
                  </div>

                  {pkg.description && (
                    <p
                      style={{
                        color: "#9ca3af",
                        fontSize: "0.95rem",
                        lineHeight: 1.65,
                        marginBottom: "1.25rem",
                        textAlign: "center",
                      }}
                    >
                      {pkg.description}
                    </p>
                  )}

                  {features.length > 0 && (
                    <ul
                      style={{
                        listStyle: "none",
                        margin: "0 0 1.5rem",
                        padding: 0,
                        flex: 1,
                      }}
                    >
                      {features.map((feature) => (
                        <li
                          key={feature}
                          style={{
                            color: "#d1d5db",
                            fontSize: "0.92rem",
                            lineHeight: 1.5,
                            padding: "5px 0 5px 26px",
                            position: "relative",
                          }}
                        >
                          <span
                            style={{
                              position: "absolute",
                              left: 0,
                              color: "#22d3ee",
                              fontWeight: 800,
                            }}
                          >
                            ✓
                          </span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  )}

                  <a
                    href={enrollHref(pkg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      padding: "13px 24px",
                      backgroundColor: "#25d366",
                      color: "#ffffff",
                      borderRadius: "10px",
                      textDecoration: "none",
                      fontWeight: 800,
                      fontSize: "0.95rem",
                      marginTop: "auto",
                    }}
                  >
                    Enroll Now on WhatsApp
                  </a>
                </div>
              );
            })}
          </div>

          {/* Schedule */}
          <div
            style={{
              maxWidth: "760px",
              margin: "4rem auto 0",
              padding: "clamp(1.5rem, 2vw, 2.25rem)",
              borderRadius: "1.5rem",
              backgroundColor: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              textAlign: "center",
            }}
          >
            <h3
              style={{
                color: "#ffffff",
                fontSize: "1.3rem",
                fontWeight: 800,
                marginBottom: "0.75rem",
              }}
            >
              🕖 Class Schedule
            </h3>
            <p style={{ color: "#9ca3af", lineHeight: 1.75, fontSize: "1rem" }}>
              <strong style={{ color: "#e5e7eb" }}>Monday to Saturday</strong>{" "}
              — evening slots{" "}
              <strong style={{ color: "#e5e7eb" }}>7:00–8:00 PM</strong> and{" "}
              <strong style={{ color: "#e5e7eb" }}>8:00–9:00 PM</strong>{" "}
              (Pakistan time). Every class is 1 hour, live and 1-on-1 on
              Google Meet / Zoom. Need a different time? Ask on WhatsApp —
              flexible slots are available for students outside Pakistan.
            </p>
          </div>

          {/* How to join + payment */}
          <h3
            style={{
              color: "#ffffff",
              fontSize: "1.5rem",
              fontWeight: 800,
              textAlign: "center",
              margin: "4rem 0 2rem",
            }}
          >
            How to Join &amp; Pay
          </h3>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "1.5rem",
              justifyContent: "center",
            }}
          >
            {steps.map((step) => (
              <div
                key={step.title}
                style={{
                  flex: "1 1 240px",
                  maxWidth: "300px",
                  padding: "1.5rem",
                  borderRadius: "1.25rem",
                  backgroundColor: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>
                  {step.icon}
                </div>
                <h4
                  style={{
                    color: "#ffffff",
                    fontWeight: 700,
                    marginBottom: "0.5rem",
                  }}
                >
                  {step.title}
                </h4>
                <p
                  style={{
                    color: "#9ca3af",
                    fontSize: "0.92rem",
                    lineHeight: 1.65,
                  }}
                >
                  {step.text}
                </p>
              </div>
            ))}
          </div>

          <p
            style={{
              color: "#6b7280",
              textAlign: "center",
              marginTop: "3rem",
              fontSize: "0.92rem",
              lineHeight: 1.7,
            }}
          >
            Payment methods: Easypaisa, JazzCash and bank transfer (Pakistan)
            — international students can ask for Wise / PayPal options on
            WhatsApp. Your seat is confirmed as soon as your payment
            screenshot is received.
          </p>
        </div>
      </section>
    </div>
  );
};
