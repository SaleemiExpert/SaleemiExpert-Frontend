// ── Online Classes ────────────────────────────────────────────
// 1-on-1 live online classes shown on the public /online-classes
// page. Packages (including prices) are editable in
// Admin → Online Classes and stored in the database
// (owner.classPackages). Haroon sets the prices himself there —
// until he does, price stays blank and the page shows
// "Ask price on WhatsApp" instead of a made-up number.

export const DEFAULT_CLASS_PACKAGES = [
  {
    name: "Daily Package",
    price: "999",
    unit: "per class",
    description:
      "One live 1-hour class. Perfect to try a class first or learn one specific topic.",
    features: "1 live class (1 hour)\n1-on-1 on Google Meet / Zoom\nTopic of your choice",
    highlighted: false,
  },
  {
    name: "Weekly Package",
    price: "4999",
    unit: "per week",
    description:
      "A full week of live classes to build a strong base, step by step.",
    features:
      "6 live classes (1 hour each)\nMonday to Saturday\n1-on-1 on Google Meet / Zoom\nPractice tasks after every class",
    highlighted: false,
  },
  {
    name: "Monthly Package",
    price: "9999",
    unit: "per month",
    description:
      "The complete course — best value for serious learners who want real skill.",
    features:
      "24 live classes (1 hour each)\nMonday to Saturday\n1-on-1 on Google Meet / Zoom\nPractice tasks + personal guidance\nBest value per class",
    highlighted: true,
  },
];

// The packages to show visitors: Haroon's saved list when he has
// one, otherwise the built-in defaults above.
const readClassCache = () => {
  try {
    return JSON.parse(localStorage.getItem("saleemiexpert_classes_cache")) || {};
  } catch {
    return {};
  }
};

export const cacheClassData = (owner) => {
  try {
    if (owner?.classPackages || owner?.classInfo) {
      localStorage.setItem(
        "saleemiexpert_classes_cache",
        JSON.stringify({
          classPackages: owner.classPackages,
          classInfo: owner.classInfo,
        }),
      );
    }
  } catch {
    // storage unavailable — defaults still cover first paint
  }
};

export const getClassPackages = (owner) => {
  if (Array.isArray(owner?.classPackages) && owner.classPackages.length > 0)
    return owner.classPackages;
  const cached = readClassCache().classPackages;
  return Array.isArray(cached) && cached.length > 0
    ? cached
    : DEFAULT_CLASS_PACKAGES;
};

// Schedule + "How to Join & Pay" steps shown under the packages.
// Also editable in Admin → Online Classes (owner.classInfo) so
// Haroon can change timings / payment wording himself.
export const DEFAULT_CLASS_INFO = {
  // Tick in Admin → Online Classes: true = show package prices,
  // false = show "Ask price on WhatsApp" on every card.
  showPrices: true,
  // Subject badges on /online-classes (hero + enrolled counter).
  // Editable in Admin → Online Classes.
  subjects: [
    "📊 Microsoft Excel",
    "🛍️ Shopify & WooCommerce",
    "📦 Bulk Product Upload",
    "💼 E-commerce & Freelancing",
  ],
  // Booked time slots ticked in Admin → Online Classes, e.g.
  // "Mon-1" = Monday first slot. Shown to visitors as Booked.
  bookedSlots: [],
  slot1Label: "7:00–8:00 PM",
  slot2Label: "8:00–9:00 PM",
  scheduleTitle: "🕖 Class Schedule",
  scheduleText:
    "Monday to Saturday — evening slots 7:00–8:00 PM and 8:00–9:00 PM (Pakistan time). Every class is 1 hour, live and 1-on-1 on Google Meet / Zoom. Need a different time? Ask on WhatsApp — flexible slots are available for students outside Pakistan.",
  stepsTitle: "How to Join & Pay",
  steps: [
    {
      icon: "📦",
      title: "1. Choose a Package",
      text: "2 Days, Weekly or Monthly — pick what suits your time and budget.",
    },
    {
      icon: "💬",
      title: "2. Book Your Time Slot",
      text: "Tap Book Me, then choose your date and available time slot.",
    },
    {
      icon: "💳",
      title: "3. Send Payment",
      text: "Pay on JazzCash, Easypaisa or Raast using the number shown in the Payment panel, then send the payment screenshot on WhatsApp to confirm your seat.",
    },
    {
      icon: "🎥",
      title: "4. Join Your Class",
      text: "You receive the Google Meet / Zoom link and your live 1-on-1 class starts at your slot.",
    },
  ],
  paymentNote:
    "Payment methods: Easypaisa, JazzCash and bank transfer (Pakistan) — international students can ask for Wise / PayPal options on WhatsApp. Your seat is confirmed as soon as your payment screenshot is received.",
};

export const getClassInfo = (owner) => {
  const saved = owner?.classInfo || readClassCache().classInfo;
  if (!saved || typeof saved !== "object") return DEFAULT_CLASS_INFO;
  return {
    ...DEFAULT_CLASS_INFO,
    ...saved,
    steps:
      Array.isArray(saved.steps) && saved.steps.length > 0
        ? saved.steps
        : DEFAULT_CLASS_INFO.steps,
    subjects:
      Array.isArray(saved.subjects) && saved.subjects.length > 0
        ? saved.subjects
        : DEFAULT_CLASS_INFO.subjects,
  };
};

// Total Enrolled Students counter. Base number is set by Haroon in
// Admin → Online Classes; when auto-increase is on, the displayed
// count grows by 1 or 2 every day (deterministic per date, so every
// visitor sees the same number and it never goes down).
// studentsAutoFrom = "YYYY-MM-DD" start date; "" = auto off.
// Undefined (never saved) defaults to on from 2026-12-16.
export const getStudentsLearned = (info) => {
  const base = Number(info?.studentsLearned) || 749;
  const from =
    info?.studentsAutoFrom === undefined
      ? "2026-12-16"
      : info.studentsAutoFrom;
  if (!from) return base;
  const start = new Date(`${from}T00:00:00`);
  if (Number.isNaN(start.getTime())) return base;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let total = base;
  const d = new Date(start);
  for (let i = 0; i < 3650 && d < today; i++) {
    d.setDate(d.getDate() + 1);
    const seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
    total += 1 + (((seed * 2654435761) >>> 0) % 2);
  }
  return total;
};

// Class slots run 8:00 AM to 10:00 PM, one hour each.
// bookedSlots keys use the start hour, e.g. "Mon-8", "Sat-21".
export const CLASS_SLOT_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
export const CLASS_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
export const slotLabel = (hour) => {
  const fmt = (h) => {
    const suffix = h >= 12 ? "PM" : "AM";
    const display = h % 12 === 0 ? 12 : h % 12;
    return `${display}:00 ${suffix}`;
  };
  return `${fmt(hour)}–${fmt(hour + 1)}`;
};
export const slotShortLabel = (hour) => {
  const suffix = hour >= 12 ? "PM" : "AM";
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display} ${suffix}`;
};

// Monthly slots calendar (current month). bookedSlots keys are
// per-date: "2026-12-15-8" = 15 Dec, 8 AM slot.
export const monthCalendar = (base = new Date()) => {
  const year = base.getFullYear();
  const month = base.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // Mon=0
  const monthName = base.toLocaleString("en-GB", { month: "long" });
  const dates = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const keyFor = (day, hour) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}-${hour}`;
  return { year, month, monthName, daysInMonth, firstWeekday, dates, keyFor };
};
