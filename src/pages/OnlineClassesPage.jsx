import { useEffect, useRef, useState } from "react";
import { useSiteData } from "../context/SiteDataContext";
import { usePageMeta } from "../hooks/usePageMeta";
import { SectionHeader } from "../components/SectionHeader";
import {
  getClassPackages,
  getClassInfo,
  getStudentsLearned,
  cacheClassData,
  CLASS_SLOT_HOURS,
  slotLabel,
  monthCalendar,
} from "../constants/classes";

const inner = { width: "100%", maxWidth: "100vw", boxSizing: "border-box", padding: "0 clamp(1rem, 5vw, 6rem)" };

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
    title: "Online Classes — Shopify, WooCommerce & Freelancing | SaleemiExpert",
    description:
      "Live 1-on-1 online classes with Haroon Saleemi: Shopify, WooCommerce, freelancing and e-commerce. 1 Day, Weekly and Monthly (24 classes) packages, Monday to Sunday 8 AM–10 PM (Pakistan time). Book your slot online.",
  });

  const { owner, services } = useSiteData();
  const packages = getClassPackages(owner);
  const classInfo = getClassInfo(owner);
  const [monthOffset, setMonthOffset] = useState(0);
  const calBase = new Date();
  calBase.setDate(1);
  calBase.setMonth(calBase.getMonth() + monthOffset);
  const cal = monthCalendar(calBase);
  const monthTabs = [-1, 0, 1].map((offset) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + offset);
    return {
      offset,
      label: `${d.toLocaleString("en-GB", { month: "long" })} ${d.getFullYear()}`,
    };
  });
  // "Now" in Pakistan time, so Expired is correct for every visitor.
  const pktNow = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Karachi" }),
  );
  const [selectedDay, setSelectedDay] = useState(new Date().getDate());
  const [counterHover, setCounterHover] = useState(false);
  // Available Time Slots stay hidden until a plan is clicked.
  const [selectedPlan, setSelectedPlan] = useState(null);
  const slotsRef = useRef(null);
  const paymentRef = useRef(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [copiedMethod, setCopiedMethod] = useState(null);
  // Consecutive class days per plan (same time every day).
  const planDays = (name = "") => {
    // Class count comes from the package itself (Admin-editable
    // unit/features, e.g. "For 24 Days Classes"), so Monthly
    // books 24 consecutive days; name-based values are fallback.
    const pkg = packages.find((x) => x.name === name) || {};
    const fromUnit = String(pkg.unit || "").match(/(\d+)\s*days?/i);
    if (fromUnit) return Number(fromUnit[1]);
    const fromFeatures = String(pkg.features || "").match(
      /(\d+)\s*live classes/i,
    );
    if (fromFeatures) return Number(fromFeatures[1]);
    const n = name.toLowerCase();
    const num = n.match(/(\d+)\s*days?/);
    if (num) return Number(num[1]);
    if (n.includes("weekly")) return 6;
    if (n.includes("monthly")) return 24;
    return 1;
  };
  const choosePlan = (pkg) => {
    setSelectedPlan(pkg.name);
    setCopiedMethod(null);
    // Package change par neeche wala selected data auto refresh:
    // same start date + time, dates naye package ke days ke hisaab se.
    if (selectedSlot?.dates?.length) {
      const first = selectedSlot.dates[0];
      const days = planDays(pkg.name);
      const dates = Array.from({ length: days }, (_, i) => {
        const d = new Date(first.y, first.m, first.d + i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}-${selectedSlot.hour}`;
        return {
          key,
          hour: selectedSlot.hour,
          y: d.getFullYear(),
          m: d.getMonth(),
          d: d.getDate(),
          text: `${d.getDate()} ${d.toLocaleString("en-GB", { month: "long" })} ${d.getFullYear()}`,
          taken: (classInfo.bookedSlots || []).includes(key),
        };
      });
      setSelectedSlot({ ...selectedSlot, days, dates });
    } else {
      setSelectedSlot(null);
    }
    setTimeout(
      () =>
        slotsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        }),
      80,
    );
  };
  // Badges = the same services as the /services page
  // (Admin → Services), replacing the old class subjects.
  const serviceBadges =
    services && services.length > 0
      ? services.map((sv) => `${sv.icon || ""} ${sv.title}`.trim())
      : [
          "⚙️ Automation & Data Management",
          "🎯 Data Scraping & Lead Generation",
          "🌐 Website Development",
          "⚡ E-Commerce Solutions",
          "🎨 UI/UX & Creative Design",
          "📈 SEO & Digital Marketing",
        ];

  // Remember the latest Admin values so the next visit paints
  // prices/slots instantly, with no loading placeholder.
  useEffect(() => {
    cacheClassData(owner);
  }, [owner]);
  const whatsapp = (owner?.whatsapp || "").replace(/\D/g, "");

  const showPrices = classInfo.showPrices !== false;

  const enrollHref = (pkg) => {
    const priceLine = showPrices && pkg.price
      ? ` (${pkg.price} ${pkg.unit || ""})`.trimEnd()
      : "";
    const message = encodeURIComponent(
      `Assalam-o-Alaikum! I want to join Online Classes — ${pkg.name}${priceLine}. Please share the payment details and available time slot.`,
    );
    return whatsapp
      ? `https://wa.me/${whatsapp}?text=${message}`
      : "/contact";
  };

  const steps = classInfo.steps;

  return (
    <div style={{ paddingTop: "6rem", backgroundColor: "#050816", overflowX: "hidden", maxWidth: "100vw", boxSizing: "border-box" }}>
      <section style={{ width: "100%", padding: "1.5rem 0 3rem" }}>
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
              maxWidth: "920px",
              marginLeft: "auto",
              marginRight: "auto",
            }}
          >
            {serviceBadges.map((subject) => (
              <span
                key={subject}
                style={{
                  padding: "9px 20px",
                  borderRadius: "9999px",
                  border: "1px solid rgba(28,155,236,0.35)",
                  backgroundColor: "rgba(28,155,236,0.08)",
                  color: "#e5e7eb",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  maxWidth: "100%",
                  boxSizing: "border-box",
                  textAlign: "center",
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
                  onClick={(e) => {
                    if (e.target.closest("a")) return;
                    choosePlan(pkg);
                  }}
                  style={{
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    flex: "1 1 min(320px, 100%)",
                    maxWidth: "380px",
                    padding: "clamp(1.5rem, 2vw, 2rem)",
                    borderRadius: "1.5rem",
                    backgroundColor: pkg.highlighted
                      ? "rgba(28,155,236,0.08)"
                      : "rgba(255,255,255,0.04)",
                    border:
                      selectedPlan === pkg.name
                        ? "2px solid #1C9BEC"
                        : pkg.highlighted
                          ? "1px solid rgba(28,155,236,0.55)"
                          : "1px solid rgba(255,255,255,0.08)",
                    boxShadow:
                      selectedPlan === pkg.name
                        ? "0 14px 44px rgba(28,155,236,0.35)"
                        : "none",
                    position: "relative",
                    transition: "transform 0.3s, box-shadow 0.3s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-8px)";
                    e.currentTarget.style.boxShadow =
                      "0 20px 60px rgba(28,155,236,0.19)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow =
                      selectedPlan === pkg.name
                        ? "0 14px 44px rgba(28,155,236,0.35)"
                        : "none";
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
                        backgroundColor: "#0F7BC4",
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
                    {showPrices && pkg.price ? (
                      <>
                        <span
                          style={{
                            color: "#1C9BEC",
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
                          color: "#1C9BEC",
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
                              color: "#1C9BEC",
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

                  <div
                    style={{
                      textAlign: "center",
                      color:
                        selectedPlan === pkg.name ? "#1C9BEC" : "#6b7280",
                      fontSize: "0.85rem",
                      fontWeight: 700,
                      marginBottom: "0.75rem",
                    }}
                  >
                    {selectedPlan === pkg.name
                      ? "✓ Selected — available time slots below 👇"
                      : "👆 Tap this plan to see available time slots"}
                  </div>
                  <button
                    type="button"
                    onClick={() => choosePlan(pkg)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      padding: "13px 24px",
                      backgroundColor: "#0F7BC4",
                      color: "#ffffff",
                      border: "none",
                      cursor: "pointer",
                      borderRadius: "10px",
                      fontWeight: 800,
                      fontSize: "0.95rem",
                      marginTop: "auto",
                    }}
                  >
                    📅 Book Me
                  </button>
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
              {classInfo.scheduleTitle}
            </h3>
            <p
              style={{
                color: "#9ca3af",
                lineHeight: 1.75,
                fontSize: "1rem",
                whiteSpace: "pre-line",
              }}
            >
              {classInfo.scheduleText}
            </p>
          </div>


          {/* Monthly booked / available slots calendar — shown
              only after a plan is clicked */}
          {selectedPlan && (
          <div
            ref={slotsRef}
            style={{
              scrollMarginTop: "110px",
              width: "100%",
              maxWidth: "1188px",
              margin: "2rem auto 0",
              padding: "clamp(1.25rem, 2vw, 2rem)",
              borderRadius: "1.5rem",
              backgroundColor: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <h3
              style={{
                color: "#ffffff",
                fontSize: "1.45rem",
                fontWeight: 800,
                textAlign: "center",
                marginBottom: "0.5rem",
              }}
            >
              📅 Available Time Slots
              <span
                style={{
                  display: "block",
                  fontSize: "0.95rem",
                  color: "#1C9BEC",
                  marginTop: "0.25rem",
                }}
              >
                for {selectedPlan}
              </span>
            </h3>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.5rem",
                justifyContent: "center",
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
                    border: `1px solid ${monthOffset === tab.offset ? "#1C9BEC" : "rgba(255,255,255,0.15)"}`,
                    backgroundColor:
                      monthOffset === tab.offset
                        ? "rgba(28,155,236,0.16)"
                        : "rgba(255,255,255,0.04)",
                    color: monthOffset === tab.offset ? "#1C9BEC" : "#9ca3af",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <p
              style={{
                color: "#6b7280",
                fontSize: "0.85rem",
                textAlign: "center",
                marginBottom: "1.25rem",
              }}
            >
              8:00 AM – 10:00 PM (Pakistan time). Tap a date to see its
              slots — green is available, red is booked, grey is expired.
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                gap: "0.45rem",
                marginBottom: "1.25rem",
              }}
            >
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <div
                  key={d}
                  style={{
                    color: "#6b7280",
                    fontSize: "0.9rem",
                    fontWeight: 800,
                    textAlign: "center",
                    padding: "0.25rem 0",
                  }}
                >
                  {d}
                </div>
              ))}
              {Array.from({ length: cal.firstWeekday }).map((_, i) => {
                const prevMonthDays = new Date(cal.year, cal.month, 0).getDate();
                const day = prevMonthDays - cal.firstWeekday + 1 + i;
                return (
                  <button
                    key={`prev-${day}`}
                    type="button"
                    onClick={() => {
                      setMonthOffset(monthOffset - 1);
                      setSelectedDay(day);
                    }}
                    style={{
                      padding: "0.55rem 0.2rem",
                      borderRadius: "10px",
                      textAlign: "center",
                      cursor: "pointer",
                      border: "1px dashed rgba(255,255,255,0.12)",
                      backgroundColor: "rgba(255,255,255,0.02)",
                      color: "#6b7280",
                      opacity: 0.75,
                    }}
                  >
                    <div style={{ fontWeight: 900, fontSize: "1.3rem" }}>
                      {day}
                    </div>
                    <div style={{ fontSize: "0.8rem", fontWeight: 700 }}>
                      Expired
                    </div>
                  </button>
                );
              })}
              {cal.dates.map((day) => {
                const now = pktNow;
                const isCurrentMonth =
                  cal.month === now.getMonth() && cal.year === now.getFullYear();
                const isPastMonth =
                  cal.year < now.getFullYear() ||
                  (cal.year === now.getFullYear() &&
                    cal.month < now.getMonth());
                const isPastDay =
                  isPastMonth || (isCurrentMonth && day < now.getDate());
                const expiredCount = isPastDay
                  ? CLASS_SLOT_HOURS.length
                  : isCurrentMonth && day === now.getDate()
                    ? CLASS_SLOT_HOURS.filter((hour) => hour <= now.getHours())
                        .length
                    : 0;
                const bookedCount = CLASS_SLOT_HOURS.filter(
                  (hour) =>
                    !isCurrentMonth ||
                    day !== now.getDate() ||
                    hour > now.getHours(),
                ).filter((hour) =>
                  (classInfo.bookedSlots || []).includes(cal.keyFor(day, hour)),
                ).length;
                const freeCount =
                  CLASS_SLOT_HOURS.length - expiredCount - bookedCount;
                const full = freeCount <= 0;
                const selected = day === selectedDay;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    style={{
                      padding: "0.55rem 0.2rem",
                      borderRadius: "10px",
                      cursor: "pointer",
                      textAlign: "center",
                      border: `1px solid ${selected ? "#1C9BEC" : "rgba(255,255,255,0.1)"}`,
                      backgroundColor: selected
                        ? "rgba(28,155,236,0.14)"
                        : "rgba(255,255,255,0.03)",
                      color: "#e5e7eb",
                    }}
                  >
                    <div style={{ fontWeight: 900, fontSize: "1.3rem" }}>
                      {day}
                    </div>
                    <div
                      style={{
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        color: isPastDay
                          ? "#6b7280"
                          : full
                            ? "#f87171"
                            : "#34d399",
                      }}
                    >
                      {isPastDay
                        ? "Expired"
                        : full
                          ? "Full"
                          : `${freeCount} Slots Available`}
                    </div>
                  </button>
                );
              })}
              {Array.from({
                length:
                  (7 - ((cal.firstWeekday + cal.daysInMonth) % 7)) % 7,
              }).map((_, i) => {
                const day = i + 1;
                const nextCal = monthCalendar(
                  new Date(cal.year, cal.month + 1, 1),
                );
                const bookedCount = CLASS_SLOT_HOURS.filter((hour) =>
                  (classInfo.bookedSlots || []).includes(
                    nextCal.keyFor(day, hour),
                  ),
                ).length;
                return (
                  <button
                    key={`next-${day}`}
                    type="button"
                    onClick={() => {
                      setMonthOffset(monthOffset + 1);
                      setSelectedDay(day);
                    }}
                    style={{
                      padding: "0.55rem 0.2rem",
                      borderRadius: "10px",
                      cursor: "pointer",
                      textAlign: "center",
                      border: "1px dashed rgba(255,255,255,0.12)",
                      backgroundColor: "rgba(255,255,255,0.02)",
                      color: "#6b7280",
                      opacity: 0.75,
                    }}
                  >
                    <div style={{ fontWeight: 900, fontSize: "1.3rem" }}>
                      {day}
                    </div>
                    <div
                      style={{
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        color: "#34d399",
                      }}
                    >
                      {CLASS_SLOT_HOURS.length - bookedCount} Slots Available
                    </div>
                  </button>
                );
              })}
            </div>
            <div
              style={{
                color: "#e5e7eb",
                fontWeight: 700,
                fontSize: "0.95rem",
                marginBottom: "0.6rem",
                textAlign: "center",
              }}
            >
              {selectedDay} {cal.monthName} {cal.year}
            </div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.5rem",
                justifyContent: "center",
              }}
            >
              {CLASS_SLOT_HOURS.map((hour) => {
                const booked = (classInfo.bookedSlots || []).includes(
                  cal.keyFor(selectedDay, hour),
                );
                const slotStart = new Date(
                  cal.year,
                  cal.month,
                  selectedDay,
                  hour,
                );
                const expired = slotStart <= pktNow;
                const isSelected =
                  selectedSlot?.key === cal.keyFor(selectedDay, hour);
                return (
                  <button
                    key={hour}
                    type="button"
                    disabled={booked || expired}
                    onClick={() => {
                      const days = planDays(selectedPlan);
                      const dates = Array.from({ length: days }, (_, i) => {
                        const d = new Date(
                          cal.year,
                          cal.month,
                          selectedDay + i,
                        );
                        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}-${hour}`;
                        return {
                          key,
                          hour,
                          y: d.getFullYear(),
                          m: d.getMonth(),
                          d: d.getDate(),
                          text: `${d.getDate()} ${d.toLocaleString("en-GB", { month: "long" })} ${d.getFullYear()}`,
                          taken: (classInfo.bookedSlots || []).includes(key),
                        };
                      });
                      setSelectedSlot({
                        key: cal.keyFor(selectedDay, hour),
                        hour,
                        days,
                        dates,
                        dateText: `${selectedDay} ${cal.monthName} ${cal.year}`,
                        timeText: slotLabel(hour),
                      });
                      setTimeout(
                        () =>
                          paymentRef.current?.scrollIntoView({
                            behavior: "smooth",
                            block: "center",
                          }),
                        80,
                      );
                    }}
                    style={{
                      padding: "7px 14px",
                      cursor: booked || expired ? "not-allowed" : "pointer",
                      borderRadius: "999px",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                      color: isSelected
                        ? "#04202b"
                        : expired
                          ? "#6b7280"
                          : booked
                            ? "#f87171"
                            : "#34d399",
                      backgroundColor: isSelected
                        ? "#1C9BEC"
                        : expired
                          ? "rgba(107,114,128,0.12)"
                          : booked
                            ? "rgba(239,68,68,0.12)"
                            : "rgba(16,185,129,0.12)",
                      border: `1px solid ${isSelected ? "#1C9BEC" : expired ? "rgba(107,114,128,0.35)" : booked ? "rgba(239,68,68,0.35)" : "rgba(16,185,129,0.35)"}`,
                      boxShadow: isSelected
                        ? "0 8px 28px rgba(28,155,236,0.45)"
                        : "none",
                      textDecoration:
                        booked || expired ? "line-through" : "none",
                    }}
                  >
                    {isSelected ? "✓ " : ""}
                    {slotLabel(hour)}
                    {expired
                      ? " · Expired"
                      : booked
                        ? " · Booked"
                        : isSelected
                          ? " · Selected"
                          : " · Available"}
                  </button>
                );
              })}
            </div>

            {selectedSlot &&
              selectedSlot.key.startsWith(
                cal.keyFor(selectedDay, 0).slice(0, -2),
              ) && (
                <div
                  ref={paymentRef}
                  style={{
                    marginTop: "1.75rem",
                    padding: "1.5rem",
                    borderRadius: "16px",
                    border: "1px solid rgba(28,155,236,0.5)",
                    background:
                      "linear-gradient(135deg, rgba(28,155,236,0.16), rgba(28,155,236,0.04))",
                    textAlign: "center",
                    scrollMarginTop: "110px",
                  }}
                >
                  <h4
                    style={{
                      color: "#ffffff",
                      fontSize: "1.25rem",
                      fontWeight: 900,
                      marginBottom: "0.75rem",
                    }}
                  >
                    💳 Payment
                  </h4>
                  {(() => {
                    const pkg = packages.find(
                      (x) => x.name === selectedPlan,
                    );
                    const priceText =
                      showPrices && pkg?.price
                        ? `${pkg.price} ${pkg.unit || ""}`.trim()
                        : "Ask price on WhatsApp";
                    const datesList = (selectedSlot.dates || [])
                      .map(
                        (d, i) =>
                          `Day ${i + 1}: ${d.text} · ${slotLabel(d.hour ?? selectedSlot.hour)}`,
                      )
                      .join("\n");
                    const message = encodeURIComponent(
                      `Assalam-o-Alaikum! I want to book Online Classes.\nPlan: ${selectedPlan} (${priceText})\nTime: ${selectedSlot.timeText} (Pakistan time)\nDates:\n${datesList}\nPlease share the payment details to confirm my seat.`,
                    );
                    return (
                      <>
                        <p
                          style={{
                            color: "#e5e7eb",
                            fontSize: "1rem",
                            lineHeight: 1.8,
                            marginBottom: "0.5rem",
                          }}
                        >
                          <strong>{selectedPlan}</strong> · {priceText}
                          <br />
                          🕖 {selectedSlot.timeText} (Pakistan time)
                        </p>
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: `repeat(${
                              (selectedSlot.dates || []).length <= 3
                                ? (selectedSlot.dates || []).length || 1
                                : (selectedSlot.dates || []).length === 6
                                  ? 3
                                  : 4
                            }, minmax(0, 1fr))`,
                            gap: "0.45rem",
                            maxWidth:
                              (selectedSlot.dates || []).length <= 3
                                ? "560px"
                                : (selectedSlot.dates || []).length === 6
                                  ? "720px"
                                  : "920px",
                            margin: "0 auto 1rem",
                          }}
                        >
                          {(selectedSlot.dates || []).map((d, i) => (
                            <span
                              key={d.key}
                              style={{
                                padding: "7px 4px",
                                borderRadius: "14px",
                                fontSize: "0.74rem",
                                fontWeight: 700,
                                textAlign: "center",
                                lineHeight: 1.35,
                                overflowWrap: "break-word",
                                color: d.taken ? "#f87171" : "#04202b",
                                backgroundColor: d.taken
                                  ? "rgba(239,68,68,0.15)"
                                  : "#1C9BEC",
                                border: `1px solid ${d.taken ? "rgba(239,68,68,0.5)" : "#1C9BEC"}`,
                              }}
                            >
                              Day {i + 1}
                              <br />
                              {d.text}
                              {d.hour !== selectedSlot.hour
                                ? ` · ${slotLabel(d.hour)}`
                                : ""}
                              {d.taken ? " · Booked" : ""}
                            </span>
                          ))}
                        </div>
                        {(selectedSlot.dates || [])
                          .map((d, i) => ({ ...d, i }))
                          .filter((d) => d.taken)
                          .map((d) => {
                            const keyFor = (y, m, day, h) =>
                              `${y}-${String(m + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}-${h}`;
                            const freeHours = CLASS_SLOT_HOURS.filter(
                              (h) =>
                                !(classInfo.bookedSlots || []).includes(
                                  keyFor(d.y, d.m, d.d, h),
                                ) &&
                                new Date(d.y, d.m, d.d, h) > pktNow,
                            );
                            const selectedKeys = new Set(
                              selectedSlot.dates.map(
                                (x) => `${x.y}-${x.m}-${x.d}`,
                              ),
                            );
                            let next = new Date(d.y, d.m, d.d + 1);
                            while (
                              selectedKeys.has(
                                `${next.getFullYear()}-${next.getMonth()}-${next.getDate()}`,
                              )
                            ) {
                              next = new Date(
                                next.getFullYear(),
                                next.getMonth(),
                                next.getDate() + 1,
                              );
                            }
                            const nextKey = keyFor(
                              next.getFullYear(),
                              next.getMonth(),
                              next.getDate(),
                              selectedSlot.hour,
                            );
                            const nextFree = !(
                              classInfo.bookedSlots || []
                            ).includes(nextKey);
                            const applyAlt = (patch) =>
                              setSelectedSlot({
                                ...selectedSlot,
                                dates: selectedSlot.dates.map((x, idx) =>
                                  idx === d.i
                                    ? { ...x, ...patch, taken: false }
                                    : x,
                                ),
                              });
                            return (
                              <div
                                key={d.key}
                                style={{
                                  maxWidth: "760px",
                                  margin: "0 auto 1rem",
                                  padding: "0.9rem 1rem",
                                  borderRadius: "12px",
                                  border: "1px solid rgba(239,68,68,0.45)",
                                  backgroundColor: "rgba(239,68,68,0.08)",
                                }}
                              >
                                <div
                                  style={{
                                    color: "#f87171",
                                    fontWeight: 800,
                                    fontSize: "0.9rem",
                                    marginBottom: "0.6rem",
                                  }}
                                >
                                  ⚠️ Day {d.i + 1} ({d.text}) —{" "}
                                  {selectedSlot.timeText} is already booked.
                                  Pick another time:
                                </div>
                                <div
                                  style={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    gap: "0.4rem",
                                    justifyContent: "center",
                                  }}
                                >
                                  {freeHours.map((h) => (
                                    <button
                                      key={h}
                                      type="button"
                                      onClick={() =>
                                        applyAlt({
                                          hour: h,
                                          key: keyFor(d.y, d.m, d.d, h),
                                        })
                                      }
                                      style={{
                                        padding: "6px 13px",
                                        borderRadius: "999px",
                                        border:
                                          "1px solid rgba(52,211,153,0.55)",
                                        backgroundColor:
                                          "rgba(16,185,129,0.14)",
                                        color: "#34d399",
                                        fontWeight: 800,
                                        fontSize: "0.8rem",
                                        cursor: "pointer",
                                      }}
                                    >
                                      Same day · {slotLabel(h)}
                                    </button>
                                  ))}
                                  {nextFree && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        applyAlt({
                                          key: nextKey,
                                          y: next.getFullYear(),
                                          m: next.getMonth(),
                                          d: next.getDate(),
                                          text: `${next.getDate()} ${next.toLocaleString("en-GB", { month: "long" })} ${next.getFullYear()}`,
                                        })
                                      }
                                      style={{
                                        padding: "6px 13px",
                                        borderRadius: "999px",
                                        border:
                                          "1px solid rgba(28,155,236,0.55)",
                                        backgroundColor:
                                          "rgba(28,155,236,0.14)",
                                        color: "#1C9BEC",
                                        fontWeight: 800,
                                        fontSize: "0.8rem",
                                        cursor: "pointer",
                                      }}
                                    >
                                      {next.getDate() === d.d + 1
                                        ? "Next day"
                                        : "After last day"}{" "}
                                      · {next.getDate()}{" "}
                                      {next.toLocaleString("en-GB", {
                                        month: "short",
                                      })}{" "}
                                      · {selectedSlot.timeText}
                                    </button>
                                  )}
                                  {freeHours.length === 0 && !nextFree && (
                                    <span
                                      style={{
                                        color: "#9ca3af",
                                        fontSize: "0.85rem",
                                      }}
                                    >
                                      No free slot that day — we will adjust
                                      on WhatsApp.
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        <div
                          style={{
                            maxWidth: "560px",
                            margin: "0 auto 1.25rem",
                            padding: "1rem 1.25rem",
                            borderRadius: "14px",
                            border: "1px solid rgba(28,155,236,0.45)",
                            backgroundColor: "rgba(0,0,0,0.25)",
                          }}
                        >
                          <div
                            style={{
                              color: "#e5e7eb",
                              fontWeight: 800,
                              fontSize: "0.95rem",
                              marginBottom: "0.35rem",
                            }}
                          >
                            Pay on
                          </div>
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "0.5rem",
                              justifyContent: "center",
                              marginBottom: "0.6rem",
                            }}
                          >
                            {[
                              {
                                logo: "data:image/png;base64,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",
                                name: "JazzCash",
                              },
                              {
                                logo: "data:image/png;base64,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",
                                name: "Easypaisa",
                              },
                              {
                                logo: "data:image/png;base64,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",
                                name: "Raast ID",
                              },
                            ].map((m) => (
                              <button
                                type="button"
                                key={m.name}
                                onClick={() => {
                                  navigator.clipboard?.writeText("03337623998");
                                  setCopiedMethod(m.name);
                                }}
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "7px",
                                  padding: "8px 20px",
                                  borderRadius: "999px",
                                  backgroundColor: "#ffffff",
                                  color: "#111827",
                                  fontWeight: 900,
                                  fontSize: "0.9rem",
                                  boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
                                  border: "none",
                                  cursor: "pointer",
                                  font: "inherit",
                                }}
                              >
                                <img
                                  src={m.logo}
                                  alt={m.name}
                                  style={{
                                    height: "34px",
                                    width: "auto",
                                    maxWidth: "120px",
                                    objectFit: "contain",
                                  }}
                                />
                              </button>
                            ))}
                          </div>
                          <p style={{ color: "#93c5fd", fontSize: "0.8rem", margin: "0 0 0.75rem" }}>
                            Tap a logo to copy the number
                          </p>
                          {copiedMethod && (
                            <div style={{ backgroundColor: "rgba(22,101,52,0.35)", border: "1px solid #22c55e", borderRadius: "14px", padding: "0.85rem 1rem", margin: "0 auto 1rem", maxWidth: "560px" }}>
                              <p style={{ color: "#ffffff", fontWeight: 900, margin: "0 0 0.35rem", fontSize: "clamp(1.05rem, 5.4vw, 1.7rem)", letterSpacing: "1px", lineHeight: 1.3 }}>
                                ✓ Number copied:<br /> <span style={{ color: "#1C9BEC" }}>0333 7623998</span>
                              </p>
                              <p style={{ color: "#d1fae5", margin: 0, fontSize: "0.95rem" }}>
                                Open your {copiedMethod} app, paste the number and send{" "}
                                <span style={{ color: "#1C9BEC", fontWeight: 900, fontSize: "clamp(1.05rem, 5.4vw, 1.7rem)", letterSpacing: "1px" }}>
                                  <br />
                                  {pkg?.price ? `${String(pkg.price).replace(/\s*Rs\s*$/i, "")} Rs` : priceText}
                                </span>
                                {pkg?.unit ? (
                                  <>
                                    <br />
                                    <span style={{ color: "#1C9BEC", fontWeight: 900, fontSize: "clamp(1.05rem, 5.4vw, 1.7rem)", letterSpacing: "1px" }}>
                                      {pkg.unit.replace(/^Rs\s*/i, "")}
                                    </span>
                                  </>
                                ) : null}
                                .
                              </p>
                            </div>
                          )}
                          <div
                            style={{
                              display: "flex",
                              alignItems: "flex-start",
                              justifyContent: "center",
                              gap: "0.75rem",
                              flexWrap: "wrap",
                            }}
                          >
                            <div style={{ textAlign: "center" }}>
                              <div style={{ color: "#1C9BEC", fontWeight: 900, fontSize: "clamp(1rem, 5.2vw, 1.45rem)", letterSpacing: "1px", lineHeight: 1.2, whiteSpace: "nowrap" }}>
                                HAROON SALEEM
                              </div>
                              <div style={{ color: "#1C9BEC", fontSize: "clamp(1.15rem, 6vw, 1.7rem)", fontWeight: 900, letterSpacing: "1px", lineHeight: 1.2, whiteSpace: "nowrap" }}>
                                0333 7623998
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                navigator.clipboard?.writeText("03337623998");
                                e.currentTarget.textContent = "✓ Copied";
                                setTimeout(() => {
                                  e.currentTarget.textContent = "📋 Copy";
                                }, 2000);
                              }}
                              style={{
                                padding: "7px 14px",
                                borderRadius: "9px",
                                border: "1px solid rgba(28,155,236,0.5)",
                                backgroundColor: "rgba(28,155,236,0.12)",
                                color: "#1C9BEC",
                                fontWeight: 800,
                                fontSize: "0.78rem",
                                cursor: "pointer",
                                marginTop: "0.45rem",
                              }}
                            >
                              📋 Copy
                            </button>
                          </div>
                          <div
                            style={{
                              color: "#9ca3af",
                              fontSize: "0.88rem",
                              marginTop: "0.4rem",
                            }}
                          >
                            After payment, send the screenshot on WhatsApp
                            — your seat will be confirmed.
                          </div>
                        </div>
                        <p
                          style={{
                            color: "#9ca3af",
                            fontSize: "0.92rem",
                            lineHeight: 1.7,
                            maxWidth: "640px",
                            margin: "0 auto 1.25rem",
                          }}
                        >
                          {classInfo.paymentNote}
                        </p>
                        <a
                          href={
                            whatsapp
                              ? `https://wa.me/${whatsapp}?text=${message}`
                              : "/contact"
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            padding: "14px 30px",
                            backgroundColor: "#25d366",
                            color: "#ffffff",
                            borderRadius: "12px",
                            textDecoration: "none",
                            fontWeight: 900,
                            fontSize: "1rem",
                          }}
                        >
                          💬 Pay &amp; Confirm on WhatsApp
                        </a>
                      </>
                    );
                  })()}
                </div>
              )}

          </div>
          )}

            <div
              onMouseEnter={() => setCounterHover(true)}
              onMouseLeave={() => setCounterHover(false)}
              style={{
                marginTop: "2rem",
                width: "100%",
                maxWidth: "1188px",
                marginLeft: "auto",
                marginRight: "auto",
                textAlign: "center",
                padding: "2.5rem 1rem",
                borderRadius: "18px",
                background: counterHover
                  ? "linear-gradient(135deg, rgba(28,155,236,0.28), rgba(28,155,236,0.08))"
                  : "linear-gradient(135deg, rgba(28,155,236,0.14), rgba(28,155,236,0.04))",
                border: `1px solid ${counterHover ? "#1C9BEC" : "rgba(28,155,236,0.4)"}`,
                boxShadow: counterHover
                  ? "0 18px 50px rgba(28,155,236,0.35)"
                  : "0 6px 24px rgba(0,0,0,0.25)",
                transform: counterHover ? "translateY(-4px) scale(1.01)" : "none",
                transition: "all 0.35s ease",
                cursor: "default",
              }}
            >
              <div
                style={{
                  fontSize: "2.6rem",
                  lineHeight: 1,
                  transform: counterHover ? "scale(1.25) rotate(-6deg)" : "none",
                  transition: "transform 0.35s ease",
                }}
              >
                🎓
              </div>
              <div
                style={{
                  color: "#1C9BEC",
                  fontSize: "clamp(3.2rem, 8vw, 5rem)",
                  fontWeight: 900,
                  lineHeight: 1.1,
                }}
              >
                {getStudentsLearned(classInfo)}+
              </div>
              <div
                style={{
                  color: "#ffffff",
                  fontSize: "clamp(1.15rem, 3vw, 1.6rem)",
                  fontWeight: 800,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}
              >
                Total Enrolled Students
              </div>
              <p
                style={{
                  color: "#9ca3af",
                  fontSize: "0.95rem",
                  marginTop: "0.6rem",
                }}
              >
                Students from Pakistan and around the world learning live,
                1-on-1 — join them today.
              </p>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.5rem",
                  justifyContent: "center",
                  marginTop: "1.1rem",
                }}
              >
                {[
                  ...serviceBadges,
                  "🕖 Mon–Sun · 8 AM–10 PM",
                  "🎥 Live 1-on-1 Classes",
                ].map((badge) => (
                  <span
                    key={badge}
                    style={{
                      padding: "6px 14px",
                      borderRadius: "999px",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      color: counterHover ? "#ffffff" : "#BFE3FB",
                      backgroundColor: counterHover
                        ? "rgba(28,155,236,0.3)"
                        : "rgba(28,155,236,0.12)",
                      border: "1px solid rgba(28,155,236,0.4)",
                      transition: "all 0.35s ease",
                    }}
                  >
                    {badge}
                  </span>
                ))}
              </div>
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
            {classInfo.stepsTitle}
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
                  transition: "transform 0.3s, box-shadow 0.3s, border-color 0.3s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-8px)";
                  e.currentTarget.style.boxShadow =
                    "0 20px 60px rgba(28,155,236,0.19)";
                  e.currentTarget.style.borderColor = "rgba(28,155,236,0.55)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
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
            {classInfo.paymentNote}
          </p>
        </div>
      </section>
    </div>
  );
};
