// Prerender SEO shells after `vite build`.
// For every public route, writes dist/<route>/index.html based on the
// built index.html with that route's own title, meta description,
// canonical, Open Graph tags, structured data, and readable fallback
// content (H1, text, internal links) inside #root. React replaces the
// fallback on load; crawlers that do not run JavaScript (Ahrefs, Bing,
// social previews) finally see each page's real content instead of one
// identical empty shell.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BLOG_POSTS } from "../src/constants/blogPosts.js";
import { cleanBlocks, cleanDescription } from "../src/constants/blog.js";
import { FIVERR_PROFILE, FIVERR_REVIEWS } from "../src/constants/fiverrReviews.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const shell = readFileSync(join(dist, "index.html"), "utf8");
const SITE = "https://www.saleemiexpert.com";

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const NAV = [
  ["/", "Home"],
  ["/about", "About"],
  ["/services", "Services"],
  ["/portfolio", "Portfolio"],
  ["/pricing", "Pricing"],
  ["/downloads", "Free Downloads"],
  ["/blog", "Blog"],
  ["/online-classes", "Online Classes"],
  ["/faqs", "FAQs"],
  ["/contact", "Contact"],
];

const navHtml = `<nav>${NAV.map(([href, label]) => `<a href="${href}">${label}</a>`).join(" | ")}</nav>`;

const STATIC_ROUTES = [
  {
    path: "/",
    title: "Shopify & WooCommerce Product Upload | SaleemiExpert",
    description:
      "Bulk product uploads, CSV import & store setup for Shopify and WooCommerce. Fast, accurate, affordable — get a free quote within 1 hour.",
    h1: "Shopify & WooCommerce Product Upload Expert",
    intro:
      "SaleemiExpert helps Shopify and WooCommerce stores upload products in bulk, import CSV files, automate data management and set up complete e-commerce stores. 1750+ projects completed for clients in 35+ countries.",
  },
  {
    path: "/about",
    title: "About Haroon Saleemi — Ecommerce Product Upload Expert",
    description:
      "Haroon Saleemi (SaleemiExpert) — Shopify & WooCommerce product upload specialist helping stores list products fast and accurately since 2019.",
    h1: "About Haroon Saleemi",
    intro:
      "Haroon Saleemi is the e-commerce specialist behind SaleemiExpert, with 10+ years of experience in Shopify and WooCommerce product uploads, CSV imports, bulk automation and store setup.",
  },
  {
    path: "/services",
    title: "Shopify CSV Import & Bulk Upload Services | SaleemiExpert",
    description:
      "Shopify and WooCommerce services: bulk product uploading, CSV import and export, data scraping, lead generation, website development, UI/UX design and SEO.",
    h1: "E-Commerce Services",
    intro:
      "Automation & Data Management, Data Scraping & Lead Generation, Website Development, E-Commerce Solutions, UI/UX & Creative Design, and SEO & Digital Marketing for Shopify and WooCommerce stores.",
  },
  {
    path: "/portfolio",
    title: "Portfolio — Ecommerce Projects | SaleemiExpert",
    description:
      "E-commerce projects by SaleemiExpert: bulk product uploads, CSV import automation, image migration and store setup for Shopify and WooCommerce.",
    h1: "Portfolio — Ecommerce Projects",
    intro:
      "Selected projects including 160,000+ images migrated from Yupoo to WooCommerce, WooCommerce CSV import automation and Shopify variant mapping.",
  },
  {
    path: "/pricing",
    title: "Pricing — Product Upload & Store Services | SaleemiExpert",
    description:
      "Transparent pricing for Shopify and WooCommerce product uploads, CSV imports and store setup. Packages from $199 — get a free quote within 1 hour.",
    h1: "Pricing",
    intro:
      "Product upload and e-commerce service packages from $199. Every package includes accurate listings, image handling and revisions until the work is right.",
  },
  {
    path: "/contact",
    title: "Contact SaleemiExpert — Get a Free Quote",
    description:
      "Tell us about your store and products — get a free quote for Shopify & WooCommerce uploads within 1 hour. WhatsApp available.",
    h1: "Contact SaleemiExpert",
    intro:
      "Get a free quote for Shopify and WooCommerce product uploads, CSV imports and store setup. Email info@saleemiexpert.com or message on WhatsApp +92 334 7167040.",
  },
  {
    path: "/faqs",
    title: "FAQs — Shopify Product Upload & CSV Import | SaleemiExpert",
    description:
      "Answers about Shopify & WooCommerce product uploads, CSV imports, pricing, timelines and revisions — SaleemiExpert FAQs.",
    h1: "Frequently Asked Questions",
    intro:
      "Answers about Shopify and WooCommerce product uploads, CSV imports, pricing, timelines and revisions.",
  },
  {
    path: "/downloads",
    title: "Free Downloads — Software, Videos & Templates | SaleemiExpert",
    description:
      "Free downloads from SaleemiExpert: Shopify & WooCommerce software, tutorial videos, CSV templates and guides. Click and download — no sign-up needed.",
    h1: "Free Downloads",
    intro:
      "Free Shopify, WooCommerce, freelancing and AI guides, templates and tools from SaleemiExpert. No sign-up needed.",
  },
  {
    path: "/online-classes",
    title: "Online Classes — Shopify, WooCommerce & Freelancing | SaleemiExpert",
    description:
      "Live 1-on-1 online classes with Haroon Saleemi: Shopify, WooCommerce, freelancing and e-commerce. 2 Days, Weekly and Monthly packages, Monday to Sunday 8 AM–10 PM (Pakistan time). Book your slot online.",
    h1: "Online Classes — Learn Live, 1-on-1",
    intro:
      "Live 1-on-1 online classes in Shopify, WooCommerce, freelancing and e-commerce with Haroon Saleemi. 2 Days Rs 999, Weekly Rs 4,999 and Monthly Rs 9,999 packages, Monday to Sunday 8 AM to 10 PM Pakistan time.",
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy | SaleemiExpert",
    description:
      "SaleemiExpert privacy policy: what information the contact form collects, cookies, visitor statistics and how your data is used.",
    h1: "Privacy Policy",
    intro:
      "How SaleemiExpert collects and uses information from the contact form, cookies and visitor statistics.",
  },
  {
    path: "/fiverr-reviews",
    title: `Fiverr Reviews — ${FIVERR_PROFILE.rating.toFixed(1)}★ from ${FIVERR_PROFILE.totalReviews} Clients | SaleemiExpert`,
    description: `Read all ${FIVERR_PROFILE.totalReviews} Fiverr reviews for SaleemiExpert (@${FIVERR_PROFILE.username}), Level 2 Shopify & WooCommerce product upload specialist rated ${FIVERR_PROFILE.rating.toFixed(1)} out of 5.`,
    h1: "What Clients Say on Fiverr",
    intro: `SaleemiExpert is a Level 2 Fiverr seller (@${FIVERR_PROFILE.username}) rated ${FIVERR_PROFILE.rating.toFixed(1)} out of 5 from ${FIVERR_PROFILE.totalReviews} client reviews for Shopify, WooCommerce and bulk product upload work.`,
    body: FIVERR_REVIEWS.slice(0, 30)
      .map(
        (r) =>
          `<p>★ ${Number(r.rating).toFixed(1)} — “${esc(r.text)}” — ${esc(r.name)}, ${esc(r.country)} (${esc(r.when)})</p>`,
      )
      .join("\n"),
    links: [
      ["/services", "E-Commerce Services"],
      ["/contact", "Contact"],
      ["/blog", "Blog"],
    ],
  },
  {
    path: "/blog",
    title: "Blog — Shopify, WooCommerce & Freelancing Guides | SaleemiExpert",
    description:
      "Free guides by SaleemiExpert: Shopify and WooCommerce bulk uploading, dropshipping store setup, Fiverr, Upwork and LinkedIn growth, and AI tools for freelancers.",
    h1: "Guides & Tutorials",
    intro:
      "Practical, step-by-step guides on Shopify, WooCommerce, freelancing and AI tools — free to read, no sign-up.",
    links: BLOG_POSTS.map((p) => [`/blog/${p.slug}`, p.title]),
  },
];

// Inline markdown in built-in posts: [label](/path), **bold**, `code`.
const inlineHtml = (text) =>
  esc(text)
    .replace(/\[([^\]]+)\]\((\/[^)\s]+|https:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");

const blockHtml = (block) => {
  if (block.type === "h2") return `<h2>${inlineHtml(block.text)}</h2>`;
  if (block.type === "ul")
    return `<ul>${block.items.map((item) => `<li>${inlineHtml(item)}</li>`).join("")}</ul>`;
  return `<p>${inlineHtml(block.text)}</p>`;
};

const blogRoutes = BLOG_POSTS.map((post) => ({
  path: `/blog/${post.slug}`,
  title: `${post.title} | SaleemiExpert`,
  description: cleanDescription(post.description),
  h1: post.title,
  intro: cleanDescription(post.description),
  body: cleanBlocks(post.blocks).map(blockHtml).join("\n"),
  links: [
    ["/online-classes", "Online Classes"],
    ["/downloads", "Free Downloads"],
    ["/services", "E-Commerce Services"],
    ...BLOG_POSTS.filter((p) => p.slug !== post.slug)
      .slice(0, 3)
      .map((p) => [`/blog/${p.slug}`, p.title]),
  ],
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: cleanDescription(post.description),
    datePublished: post.date,
    dateModified: post.date,
    author: {
      "@type": "Person",
      name: "Haroon Saleemi",
      url: `${SITE}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: "SaleemiExpert",
      url: `${SITE}/`,
    },
    mainEntityOfPage: `${SITE}/blog/${post.slug}`,
  },
}));

// Portfolio detail pages from the live API (falls back to sitemap IDs).
const portfolioRoutes = async () => {
  let items = [];
  try {
    const res = await fetch("https://saleemi-backend-ecru.vercel.app/api/portfolio");
    const json = await res.json();
    items = json.data || [];
  } catch {
    items = [];
  }
  if (!items.length) {
    const sitemap = readFileSync(join(root, "public/sitemap.xml"), "utf8");
    const ids = [...sitemap.matchAll(/\/portfolio\/([a-f0-9]{24})/g)].map((m) => m[1]);
    items = ids.map((id) => ({ _id: id }));
  }
  return items.map((item) => {
    const cleanTitle = String(item.title || "Ecommerce Project").replace(
      /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu,
      "",
    ).trim();
    return {
      path: `/portfolio/${item._id}`,
      title: `${cleanTitle} | SaleemiExpert Portfolio`,
      description:
        item.description ||
        "E-commerce project by SaleemiExpert: Shopify and WooCommerce product uploads, CSV automation and store setup.",
      h1: cleanTitle,
      intro: item.description || "E-commerce project by SaleemiExpert.",
      links: [
        ["/portfolio", "All Portfolio Projects"],
        ["/services", "E-Commerce Services"],
        ["/contact", "Get a Free Quote"],
      ],
    };
  });
};

const renderRoute = (route) => {
  const canonical = `${SITE}${route.path === "/" ? "/" : route.path}`;
  let html = shell;
  html = html.replace(/<title>.*?<\/title>/, () => `<title>${esc(route.title)}</title>`);
  html = html.replace(
    /(<meta\s+name="description"\s+content=")[^"]*(")/,
    (_m, a, b) => `${a}${esc(route.description)}${b}`,
  );
  html = html.replace(
    /(<meta property="og:title" content=")[^"]*(")/,
    (_m, a, b) => `${a}${esc(route.title)}${b}`,
  );
  html = html.replace(
    /(<meta\s+property="og:description"\s+content=")[^"]*(")/,
    (_m, a, b) => `${a}${esc(route.description)}${b}`,
  );
  html = html.replace(
    /(<meta property="og:url" content=")[^"]*(")/,
    (_m, a, b) => `${a}${canonical}${b}`,
  );
  html = html.replace(
    /(<meta name="twitter:title" content=")[^"]*(")/,
    (_m, a, b) => `${a}${esc(route.title)}${b}`,
  );
  html = html.replace(
    /(<meta\s+name="twitter:description"\s+content=")[^"]*(")/,
    (_m, a, b) => `${a}${esc(route.description)}${b}`,
  );
  const headExtra = [
    `<link rel="canonical" href="${canonical}" />`,
    route.jsonLd
      ? `<script type="application/ld+json">${JSON.stringify(route.jsonLd)}</script>`
      : "",
  ].join("\n    ");
  html = html.replace("</head>", () => `    ${headExtra}\n  </head>`);

  const links = (route.links || [])
    .map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`)
    .join("");
  const fallback = `<div aria-hidden="true" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0">${navHtml}<h1 style="color:#fff">${esc(route.h1)}</h1><p>${esc(route.intro)}</p>${route.body || ""}${links ? `<ul>${links}</ul>` : ""}<p>SaleemiExpert — Shopify &amp; WooCommerce product upload specialist. WhatsApp +92 334 7167040.</p></div>`;
  html = html.replace('<div id="root"></div>', () => `<div id="root">${fallback}</div>`);
  return html;
};

const routes = [...STATIC_ROUTES, ...blogRoutes, ...(await portfolioRoutes())];
for (const route of routes) {
  const html = renderRoute(route);
  if (route.path === "/") {
    writeFileSync(join(dist, "index.html"), html);
  } else {
    const dir = join(dist, route.path);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), html);
  }
}
console.log(`Prerendered ${routes.length} SEO shells.`);
