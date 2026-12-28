import { useState } from "react";
import { Link } from "react-router-dom";
import { usePageMeta } from "../hooks/usePageMeta";

// Try Before You Hire — original SaleemiExpert page.
// Idea: let a visitor see a small working sample with their own
// store name before hiring, instead of only reading promises.
// All wording, services and numbers are SaleemiExpert's own.

const demos = [
  {
    icon: "🛍️",
    title: "Shopify Product Upload",
    problem: "Hundreds of products sitting in a spreadsheet, none of them live in your store.",
    gain: "Clean titles, descriptions, images, variants and prices uploaded in bulk, ready to sell.",
    demo: "Type your store name and see how a sample product listing would look for your shop.",
  },
  {
    icon: "🧩",
    title: "WooCommerce Import",
    problem: "Your supplier file does not match WooCommerce, so every import breaks halfway.",
    gain: "Your file is cleaned, mapped and imported with categories, attributes and images intact.",
    demo: "See a sample import sheet turned into ready WooCommerce products.",
  },
  {
    icon: "📊",
    title: "Excel Product List Cleanup",
    problem: "Duplicate SKUs, broken prices and messy titles make every upload a gamble.",
    gain: "One tidy master sheet: unique SKUs, consistent titles and prices you can trust.",
    demo: "Watch a messy sample list become a clean, upload-ready sheet.",
  },
  {
    icon: "🔁",
    title: "Store Migration",
    problem: "Moving stores feels risky when products, images and prices might not survive the trip.",
    gain: "Products moved store to store with a checked sample first, so nothing is lost quietly.",
    demo: "Preview how your catalogue would arrive on the new platform.",
  },
  {
    icon: "🎓",
    title: "Online Classes",
    problem: "You want to learn Shopify, WooCommerce or Excel, but recorded videos leave your questions unanswered.",
    gain: "Live 1-on-1 classes where every step is done on your own screen, at your pace.",
    demo: "See the class packages and pick a time slot that suits you.",
  },
  {
    icon: "📥",
    title: "Free Guides & Templates",
    problem: "You are not sure where to start, and every tutorial assumes you already know the basics.",
    gain: "Step-by-step English guides and ready templates you can use today, free.",
    demo: "Download a guide and follow it on your own store.",
  },
];

const checklist = [
  ["See a sample first", "Ask for a small sample with your own products before paying for the full job."],
  ["Check real reviews", "Read reviews on the freelancer's own profile, including the low ones, not only screenshots."],
  ["Agree the scope in writing", "How many products, which fields, images included or not, and the delivery date."],
  ["Keep ownership with you", "Your store, domain and accounts stay in your name. Access can be removed any time."],
  ["Match payment to progress", "Know what each payment covers and what you will see before the next one."],
  ["Ask who does the work", "Know exactly who you are talking to and who will handle your store."],
  ["Plan the month after", "Ask what happens if something needs fixing after delivery."],
  ["Walk away from guarantees", "Nobody can guarantee sales or a Google position. Honest numbers beat big promises."],
];

const steps = [
  ["Step 01", "Send a small sample", "Share a few products or your file. You choose what to send."],
  ["Step 02", "See it done", "You get the sample back, done the way the full job would be done."],
  ["Step 03", "Agree scope and price", "Product count, fields, timeline and total are confirmed in writing before you pay."],
  ["Step 04", "Full job with updates", "Work progresses in batches you can check, not one big surprise at the end."],
  ["Step 05", "Delivery and handover", "Final check together, files handed over, and support if something needs a fix."],
];

const faqs = [
  ["Is the sample really free?", "Yes. A small sample with your own products is free, with no sign-up and no card. It does not commit you to hiring me."],
  ["Will my full job look like the sample?", "The sample shows the exact format and quality. Your full catalogue follows the same agreed format."],
  ["What do you need from me to start?", "A product file, supplier sheet or store access for the sample — whichever you already have."],
  ["Are the numbers on this page real?", "The rating shown is my real Fiverr rating. Sample products and figures in demos are examples, not client results."],
  ["Can I hire you for only one service?", "Yes. Start with one job, see how it goes, and add more later if you need them."],
  ["Do you work with clients outside Pakistan?", "Yes. Most clients are in the UK, USA, Europe and Australia, and everything is handled online."],
];

export default function TryBeforeYouHirePage() {
  usePageMeta({
    title: "Try Before You Hire | SaleemiExpert",
    description:
      "See a free sample of Shopify product upload, WooCommerce import and Excel cleanup with your own store name before you hire SaleemiExpert.",
    path: "/try-before-you-hire",
  });
  const [store, setStore] = useState("");
  const [sell, setSell] = useState("");
  const [city, setCity] = useState("");
  const [tool, setTool] = useState(demos[0].title);
  const [colour, setColour] = useState("#1C9BEC");
  const name = store.trim() || "Your Store";

  return (
    <main style={{ maxWidth: "min(96vw, 1200px)", margin: "0 auto", padding: "3rem 1rem 4rem" }}>
      <p style={{ color: "#0F7BC4", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
        Try before you hire
      </p>
      <h1 style={{ fontSize: "clamp(2rem, 4.5vw, 3.2rem)", lineHeight: 1.12, margin: "0.5rem 0 1rem" }}>
        Shopify, WooCommerce and Excel work. <span style={{ color: "#1C9BEC" }}>See a sample before you pay.</span>
      </h1>
      <p style={{ fontSize: "1.15rem", maxWidth: 760 }}>
        One specialist for product uploads, CSV imports, store migration and live online classes.
        Add your store name below and see each service shaped around your business.
      </p>
      <p style={{ fontWeight: 600 }}>⭐ Rated 4.9 on Fiverr · 1750+ projects · 35+ countries</p>

      <section style={{ display: "grid", gridTemplateColumns: "220px 1fr", border: "1px solid #d7e9f5", borderRadius: 20, overflow: "hidden", margin: "2rem 0" }}>
        <aside style={{ background: "#0B2A44", color: "#fff", padding: "1.25rem 1rem" }}>
          <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>Demo workspace</h2>
          {demos.map((d) => (
            <button key={d.title} onClick={() => setTool(d.title)} style={{ display: "block", width: "100%", textAlign: "left", margin: "0.35rem 0", padding: "0.65rem 0.8rem", borderRadius: 10, border: "none", cursor: "pointer", font: "inherit", background: tool === d.title ? "#1C9BEC" : "transparent", color: "#fff" }}>
              {d.icon} {d.title}
            </button>
          ))}
        </aside>
        <div style={{ padding: "1.5rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem" }}>
            <label>Business name<input value={store} onChange={(e) => setStore(e.target.value)} placeholder="Your store name" style={{ display: "block", width: "100%", marginTop: 6, padding: "0.7rem", borderRadius: 10, border: "1px solid #bcd9ee" }} /></label>
            <label>What you sell<input value={sell} onChange={(e) => setSell(e.target.value)} placeholder="e.g. Ceramic plates" style={{ display: "block", width: "100%", marginTop: 6, padding: "0.7rem", borderRadius: 10, border: "1px solid #bcd9ee" }} /></label>
            <label>Your city<input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. London" style={{ display: "block", width: "100%", marginTop: 6, padding: "0.7rem", borderRadius: 10, border: "1px solid #bcd9ee" }} /></label>
          </div>
          <div style={{ background: colour, color: "#fff", borderRadius: 16, padding: "1.6rem", marginTop: "1.25rem", transition: "background 0.2s" }}>
            <p style={{ margin: 0, fontWeight: 700, opacity: 0.9 }}>{tool} · Sample</p>
            <h3 style={{ fontSize: "clamp(1.6rem, 3vw, 2.4rem)", margin: "0.5rem 0" }}>{name}{city.trim() ? ` — ${city.trim()}` : ""}</h3>
            <p style={{ margin: 0, fontSize: "1.05rem" }}>{sell.trim() ? `${sell.trim()}, listed cleanly and ready to sell.` : "Your products, listed cleanly and ready to sell."} This sample updates as you type.</p>
          </div>
          <p style={{ fontWeight: 700, marginBottom: 8 }}>Colours</p>
          <div style={{ display: "flex", gap: 10 }}>
            {["#1C9BEC", "#0B6BAE", "#111827", "#B45309"].map((c) => (
              <button key={c} aria-label={c} onClick={() => setColour(c)} style={{ width: 44, height: 32, borderRadius: 8, border: colour === c ? "3px solid #0F7BC4" : "1px solid #ccc", background: c, cursor: "pointer" }} />
            ))}
          </div>
          <p style={{ marginBottom: 0 }}>What you type stays in your browser. Nothing is sent anywhere.</p>
        </div>
      </section>

      <h2>What you can try</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.25rem", margin: "1.5rem 0 3rem" }}>
        {demos.map((d) => (
          <article key={d.title} style={{ border: "1px solid #e5eef5", borderRadius: 16, padding: "1.4rem" }}>
            <h3 style={{ marginTop: 0 }}>{d.icon} {d.title}</h3>
            <p><strong>The problem:</strong> {d.problem}</p>
            <p><strong>What you gain:</strong> {d.gain}</p>
            <p style={{ marginBottom: 0 }}><strong>In the sample:</strong> {d.demo}</p>
          </article>
        ))}
      </div>

      <h2>Before you hire anyone, check these</h2>
      <ol style={{ fontSize: "1.05rem", lineHeight: 1.7, paddingLeft: "1.4rem" }}>
        {checklist.map(([t, b]) => (
          <li key={t}><strong>{t}.</strong> {b}</li>
        ))}
      </ol>

      <h2 style={{ marginTop: "3rem" }}>How it works</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
        {steps.map(([s, t, b]) => (
          <article key={s} style={{ background: "#0B6BAE", color: "#fff", borderRadius: 16, padding: "1.3rem" }}>
            <p style={{ margin: 0, opacity: 0.85, fontWeight: 700 }}>{s}</p>
            <h3 style={{ margin: "0.4rem 0" }}>{t}</h3>
            <p style={{ margin: 0 }}>{b}</p>
          </article>
        ))}
      </div>

      <h2 style={{ marginTop: "3rem" }}>Questions people ask before hiring</h2>
      {faqs.map(([q, a]) => (
        <details key={q} style={{ borderBottom: "1px solid #e5eef5", padding: "1rem 0" }}>
          <summary style={{ fontWeight: 700, cursor: "pointer" }}>{q}</summary>
          <p>{a}</p>
        </details>
      ))}

      <section style={{ textAlign: "center", marginTop: "3rem" }}>
        <h2>Want your free sample?</h2>
        <p>Send a few products and see them done before you decide.</p>
        <Link to="/contact" style={{ display: "inline-block", background: "#0F7BC4", color: "#fff", padding: "0.9rem 2rem", borderRadius: 999, fontWeight: 700, textDecoration: "none" }}>
          Get my free sample
        </Link>
      </section>
    </main>
  );
}
