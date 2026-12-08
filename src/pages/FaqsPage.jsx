import { FaqSection } from "../components/FaqSection";
import { usePageMeta } from "../hooks/usePageMeta";

export const FaqsPage = () => {
  usePageMeta({
    title: "FAQs — Shopify Product Upload & CSV Import | SaleemiExpert",
    description:
      "Answers about Shopify & WooCommerce product uploads, CSV imports, pricing, timelines and revisions — SaleemiExpert FAQs.",
  });

  return (
    <>
      <div style={{ paddingTop: "5rem" }}>
        <FaqSection />
      </div>
    </>
  );
};
