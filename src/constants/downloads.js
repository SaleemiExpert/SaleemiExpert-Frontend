// ── Downloads ─────────────────────────────────────────────────
// Free files visitors can download from the Downloads page
// (software, videos, text files, templates…).
//
// The live list is editable in Admin → About → Downloads and stored
// in the database (owner.downloads). The starter files below are
// shown until Haroon saves his own list — they ship with the site
// (public/downloads/) so the page is never empty.

export const DOWNLOAD_TYPES = [
  "Software",
  "Video",
  "Text file",
  "PDF",
  "Template",
  "Other",
];

export const DOWNLOAD_TYPE_ICONS = {
  Software: "💾",
  Video: "🎥",
  "Text file": "📄",
  PDF: "📕",
  Template: "📊",
  Other: "📦",
};

export const DEFAULT_DOWNLOADS = [
  {
    title: "Shopify Product CSV Template",
    description:
      "Ready-to-use CSV template for bulk uploading products to Shopify — includes sample products with size variants, prices, SKUs and image columns. Fill it in and import.",
    fileUrl: "/downloads/shopify-product-csv-template.csv",
    fileType: "Template",
    size: "",
  },
  {
    title: "How to Bulk Upload Products to Shopify",
    description:
      "Step-by-step text guide: prepare your CSV, import products with variants, images and prices into Shopify — plus the common mistakes to avoid.",
    fileUrl: "/downloads/how-to-bulk-upload-shopify-products.txt",
    fileType: "Text file",
    size: "",
  },
  {
    title: "How to Use Muse AI in Pakistan",
    description:
      "Free guide: use Muse AI in Pakistan the official way — claude.ai website and the official Android app, no APK needed. Includes Urdu chat examples and freelancer tips.",
    fileUrl: "/downloads/how-to-use-claude-ai-in-pakistan.txt",
    fileType: "Text file",
    size: "",
  },
];

// The list to show visitors: Haroon's saved list when he has one,
// otherwise the built-in starter files.
export const getDownloads = (owner) =>
  Array.isArray(owner?.downloads) && owner.downloads.length > 0
    ? owner.downloads
    : DEFAULT_DOWNLOADS;
