import { useEffect } from "react";

// Sets the page title, meta description, Open Graph tags and
// canonical URL for one route. No new dependency — plain DOM.
// Google reads these after rendering the page, so every public
// page finally gets its own title instead of "SaleemiExpert".
// robots: optional (e.g. "noindex" for not-found pages). When it is not
// passed, any robots tag left behind by a previous route is removed,
// so a noindex never leaks onto the next page in this SPA.
export const usePageMeta = ({ title, description, robots }) => {
  useEffect(() => {
    document.title = title;

    const setTag = (selector, create) => {
      let el = document.head.querySelector(selector);
      if (!el) {
        el = create();
        document.head.appendChild(el);
      }
      return el;
    };

    setTag('meta[name="description"]', () => {
      const el = document.createElement("meta");
      el.setAttribute("name", "description");
      return el;
    }).setAttribute("content", description);

    setTag('meta[property="og:title"]', () => {
      const el = document.createElement("meta");
      el.setAttribute("property", "og:title");
      return el;
    }).setAttribute("content", title);

    setTag('meta[property="og:description"]', () => {
      const el = document.createElement("meta");
      el.setAttribute("property", "og:description");
      return el;
    }).setAttribute("content", description);

    // Same branded social preview image on every page.
    setTag('meta[property="og:image"]', () => {
      const el = document.createElement("meta");
      el.setAttribute("property", "og:image");
      return el;
    }).setAttribute("content", "https://www.saleemiexpert.com/images/Haroon%20Saleem.jpeg");

    setTag('meta[name="twitter:card"]', () => {
      const el = document.createElement("meta");
      el.setAttribute("name", "twitter:card");
      return el;
    }).setAttribute("content", "summary_large_image");

    setTag('meta[name="twitter:title"]', () => {
      const el = document.createElement("meta");
      el.setAttribute("name", "twitter:title");
      return el;
    }).setAttribute("content", title);

    setTag('meta[name="twitter:description"]', () => {
      const el = document.createElement("meta");
      el.setAttribute("name", "twitter:description");
      return el;
    }).setAttribute("content", description);

    const robotsEl = document.head.querySelector('meta[name="robots"]');
    if (robots) {
      let el = robotsEl;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", "robots");
        document.head.appendChild(el);
      }
      el.setAttribute("content", robots);
    } else if (robotsEl) {
      robotsEl.remove();
    }

    setTag('link[rel="canonical"]', () => {
      const el = document.createElement("link");
      el.setAttribute("rel", "canonical");
      return el;
    }).setAttribute(
      "href",
      `https://www.saleemiexpert.com${window.location.pathname}`,
    );
  }, [title, description, robots]);
};
