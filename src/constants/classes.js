// ── Online Classes ────────────────────────────────────────────
// 1-on-1 live online classes shown on the public /online-classes
// page. Packages (including prices) are editable in
// Admin → About → Online Classes and stored in the database
// (owner.classPackages). Haroon sets the prices himself there —
// until he does, price stays blank and the page shows
// "Ask price on WhatsApp" instead of a made-up number.

export const DEFAULT_CLASS_PACKAGES = [
  {
    name: "Daily Package",
    price: "",
    unit: "per class",
    description:
      "One live 1-hour class. Perfect to try a class first or learn one specific topic.",
    features: "1 live class (1 hour)\n1-on-1 on Google Meet / Zoom\nTopic of your choice",
    highlighted: false,
  },
  {
    name: "Weekly Package",
    price: "",
    unit: "per week",
    description:
      "A full week of live classes to build a strong base, step by step.",
    features:
      "6 live classes (1 hour each)\nMonday to Saturday\n1-on-1 on Google Meet / Zoom\nPractice tasks after every class",
    highlighted: false,
  },
  {
    name: "Monthly Package",
    price: "",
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
export const getClassPackages = (owner) =>
  Array.isArray(owner?.classPackages) && owner.classPackages.length > 0
    ? owner.classPackages
    : DEFAULT_CLASS_PACKAGES;
