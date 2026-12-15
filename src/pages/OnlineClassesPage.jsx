import { useEffect, useRef, useState } from "react";
import { useSiteData } from "../context/SiteDataContext";
import { usePageMeta } from "../hooks/usePageMeta";
import { SectionHeader } from "../components/SectionHeader";
import {
  getClassPackages,
  getClassInfo,
  cacheClassData,
  CLASS_SLOT_HOURS,
  slotLabel,
  monthCalendar,
} from "../constants/classes";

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
  // Consecutive class days per plan (same time every day).
  const planDays = (name = "") => {
    const n = name.toLowerCase();
    const num = n.match(/(\d+)\s*days?/);
    if (num) return Number(num[1]);
    if (n.includes("weekly")) return 6;
    if (n.includes("monthly")) return 20;
    return 1;
  };
  const choosePlan = (pkg) => {
    setSelectedPlan(pkg.name);
    setSelectedSlot(null);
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
                  onClick={(e) => {
                    if (e.target.closest("a")) return;
                    choosePlan(pkg);
                  }}
                  style={{
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    flex: "1 1 320px",
                    maxWidth: "380px",
                    padding: "clamp(1.5rem, 2vw, 2rem)",
                    borderRadius: "1.5rem",
                    backgroundColor: pkg.highlighted
                      ? "rgba(34,211,238,0.08)"
                      : "rgba(255,255,255,0.04)",
                    border:
                      selectedPlan === pkg.name
                        ? "2px solid #22d3ee"
                        : pkg.highlighted
                          ? "1px solid rgba(34,211,238,0.55)"
                          : "1px solid rgba(255,255,255,0.08)",
                    boxShadow:
                      selectedPlan === pkg.name
                        ? "0 14px 44px rgba(34,211,238,0.35)"
                        : "none",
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
                    {showPrices && pkg.price ? (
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

                  <div
                    style={{
                      textAlign: "center",
                      color:
                        selectedPlan === pkg.name ? "#22d3ee" : "#6b7280",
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
                      backgroundColor: "#06b6d4",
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
                  color: "#22d3ee",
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
                      border: `1px solid ${selected ? "#22d3ee" : "rgba(255,255,255,0.1)"}`,
                      backgroundColor: selected
                        ? "rgba(34,211,238,0.14)"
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
                        ? "#22d3ee"
                        : expired
                          ? "rgba(107,114,128,0.12)"
                          : booked
                            ? "rgba(239,68,68,0.12)"
                            : "rgba(16,185,129,0.12)",
                      border: `1px solid ${isSelected ? "#22d3ee" : expired ? "rgba(107,114,128,0.35)" : booked ? "rgba(239,68,68,0.35)" : "rgba(16,185,129,0.35)"}`,
                      boxShadow: isSelected
                        ? "0 8px 28px rgba(34,211,238,0.45)"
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
                    border: "1px solid rgba(34,211,238,0.5)",
                    background:
                      "linear-gradient(135deg, rgba(34,211,238,0.16), rgba(34,211,238,0.04))",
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
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "0.4rem",
                            justifyContent: "center",
                            maxWidth: "760px",
                            margin: "0 auto 1rem",
                          }}
                        >
                          {(selectedSlot.dates || []).map((d, i) => (
                            <span
                              key={d.key}
                              style={{
                                padding: "5px 12px",
                                borderRadius: "999px",
                                fontSize: "0.8rem",
                                fontWeight: 700,
                                color: d.taken ? "#f87171" : "#04202b",
                                backgroundColor: d.taken
                                  ? "rgba(239,68,68,0.15)"
                                  : "#22d3ee",
                                border: `1px solid ${d.taken ? "rgba(239,68,68,0.5)" : "#22d3ee"}`,
                              }}
                            >
                              Day {i + 1}: {d.text}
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
                            const next = new Date(d.y, d.m, d.d + 1);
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
                                          "1px solid rgba(34,211,238,0.55)",
                                        backgroundColor:
                                          "rgba(34,211,238,0.14)",
                                        color: "#22d3ee",
                                        fontWeight: 800,
                                        fontSize: "0.8rem",
                                        cursor: "pointer",
                                      }}
                                    >
                                      Next day · {next.getDate()}{" "}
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
                            border: "1px solid rgba(34,211,238,0.45)",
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
                                icon: "🎵",
                                name: "JazzCash",
                                bg: "#e4002b",
                              },
                              {
                                icon: "💚",
                                name: "Easypaisa",
                                bg: "#00a651",
                              },
                              {
                                icon: "🏦",
                                name: "Raast ID",
                                bg: "#6c2bd9",
                              },
                            ].map((m) => (
                              <span
                                key={m.name}
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "7px",
                                  padding: "7px 16px",
                                  borderRadius: "999px",
                                  backgroundColor: m.bg,
                                  color: "#ffffff",
                                  fontWeight: 900,
                                  fontSize: "0.9rem",
                                  boxShadow: `0 6px 18px ${m.bg}55`,
                                }}
                              >
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: "22px",
                                    height: "22px",
                                    borderRadius: "50%",
                                    backgroundColor: "rgba(255,255,255,0.25)",
                                    fontSize: "0.8rem",
                                  }}
                                >
                                  {m.icon}
                                </span>
                                {m.name}
                              </span>
                            ))}
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "0.75rem",
                              flexWrap: "wrap",
                            }}
                          >
                            <span
                              style={{
                                color: "#22d3ee",
                                fontSize: "1.7rem",
                                fontWeight: 900,
                                letterSpacing: "1px",
                              }}
                            >
                              0333 7623998
                            </span>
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
                                border: "1px solid rgba(34,211,238,0.5)",
                                backgroundColor: "rgba(34,211,238,0.12)",
                                color: "#22d3ee",
                                fontWeight: 800,
                                fontSize: "0.82rem",
                                cursor: "pointer",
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
                          💬 Confirm &amp; Pay on WhatsApp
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
                  ? "linear-gradient(135deg, rgba(34,211,238,0.28), rgba(34,211,238,0.08))"
                  : "linear-gradient(135deg, rgba(34,211,238,0.14), rgba(34,211,238,0.04))",
                border: `1px solid ${counterHover ? "#22d3ee" : "rgba(34,211,238,0.4)"}`,
                boxShadow: counterHover
                  ? "0 18px 50px rgba(34,211,238,0.35)"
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
                  color: "#22d3ee",
                  fontSize: "clamp(3.2rem, 8vw, 5rem)",
                  fontWeight: 900,
                  lineHeight: 1.1,
                }}
              >
                {classInfo.studentsLearned ?? 749}+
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
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      color: counterHover ? "#ffffff" : "#a5f3fc",
                      backgroundColor: counterHover
                        ? "rgba(34,211,238,0.3)"
                        : "rgba(34,211,238,0.12)",
                      border: "1px solid rgba(34,211,238,0.4)",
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
