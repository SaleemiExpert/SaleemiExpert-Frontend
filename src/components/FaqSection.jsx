import { useState, useEffect } from "react";

import { useSiteData } from "../context/SiteDataContext";

import { SectionHeader } from "./SectionHeader";


// FAQ accordion, rendered by src/pages/FaqsPage.jsx on /faqs.
//
// NEW 2026-12-09 — this file was missing from the repo. FaqsPage.jsx
// imported it, but it never existed, so the file was never bundled
// and nobody noticed. The moment /faqs got a real route (Soft 404
// fix, App.jsx), Vite tried to bundle FaqsPage and the build failed:
// "Could not resolve '../components/FaqSection'".
//
// The questions come from the live database, not from this file:
// SiteDataContext exposes `faqs` from the About document
// (GET /api/about → data.faqs, items shaped { question, answer }).
// If the database has no FAQs, the page says so instead of
// inventing questions.
//
// SCHEMA 2026-12-09 — Ahrefs Site Audit crawl of 2026-12-09 06:04 UTC
// flagged "FAQ page missing FAQPage schema" (1 issue). The useEffect
// below adds a FAQPage JSON-LD script to <head>, built from the same
// DB items the accordion shows, so the schema and the visible text
// can never drift apart. Today the DB holds 1 FAQ ("Are these prices
// fixed?"), so the schema holds 1 Question; it grows automatically
// as FAQs are added in the admin/DB. No questions are invented here.
// Google reads JSON-LD after rendering the page, same as the
// usePageMeta title/meta tags.
export const FaqSection = () => {
  const { faqs, loading } = useSiteData();

  const [openIndex, setOpenIndex] = useState(0);

  const items = Array.isArray(faqs) ? faqs : [];

  useEffect(() => {
    const existing = document.head.querySelector(
      'script[data-faq-schema="true"]'
    );
    if (items.length === 0) {
      if (existing) existing.remove();
      return;
    }
    const schema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: items.map((item) => ({
        "@type": "Question",
        name: item.question || item.q || item.title || "Untitled question",
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer || item.a || item.content || "",
        },
      })),
    };
    const script = existing || document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-faq-schema", "true");
    script.textContent = JSON.stringify(schema);
    if (!existing) document.head.appendChild(script);
    return () => {
      // Remove on unmount so navigating away does not leave stale
      // FAQ data in <head>.
      script.remove();
    };
  }, [items]);

  return (
    <section
      style={{
        width: "100%",
        padding: "6rem 0",
        backgroundColor: "#050816",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "880px",
          margin: "0 auto",
          padding: "0 clamp(1.5rem, 5vw, 6rem)",
        }}
      >
        <SectionHeader eyebrow="FAQs" title="Frequently Asked Questions" />

        {loading ? (
          <p style={{ color: "#9ca3af", textAlign: "center" }}>
            Loading FAQs…
          </p>
        ) : items.length === 0 ? (
          <p style={{ color: "#9ca3af", textAlign: "center" }}>
            No FAQs have been published yet — please check back soon.
          </p>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            {items.map((item, index) => {
              const question =
                item.question || item.q || item.title || "Untitled question";
              const answer = item.answer || item.a || item.content || "";
              const open = openIndex === index;

              return (
                <div
                  key={item._id || index}
                  style={{
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "0.75rem",
                    backgroundColor: "rgba(255,255,255,0.03)",
                    overflow: "hidden",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(open ? -1 : index)}
                    aria-expanded={open}
                    style={{
                      width: "100%",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "1rem",
                      padding: "1.25rem 1.5rem",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "#ffffff",
                      fontSize: "1.05rem",
                      fontWeight: 600,
                      textAlign: "left",
                    }}
                  >
                    <span>{question}</span>
                    <span
                      style={{
                        color: "#22d3ee",
                        fontSize: "1.5rem",
                        fontWeight: 400,
                        flexShrink: 0,
                      }}
                    >
                      {open ? "−" : "+"}
                    </span>
                  </button>
                  {open && answer && (
                    <p
                      style={{
                        margin: 0,
                        padding: "0 1.5rem 1.25rem",
                        color: "#9ca3af",
                        fontSize: "1rem",
                        lineHeight: 1.7,
                      }}
                    >
                      {answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
