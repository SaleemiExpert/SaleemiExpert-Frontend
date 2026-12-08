import { useEffect } from "react";

// Sets the page title, meta description, Open Graph tags and
// canonical URL for one route. No new dependency — plain DOM.
// Google reads these after rendering the page, so every public
// page finally gets its own title instead of "SaleemiExpert".
export const usePageMeta = ({ title, description }) => {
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

    setTag('link[rel="canonical"]', () => {
      const el = document.createElement("link");
      el.setAttribute("rel", "canonical");
      return el;
    }).setAttribute(
      "href",
      `https://www.saleemiexpert.com${window.location.pathname}`,
    );
  }, [title, description]);
};
