import { usePageMeta } from "../hooks/usePageMeta";

// Privacy Policy page (added 2026-12-11).
// The site previously had no privacy policy page, which AdSense
// requires and clients expect. Text is written for this site's
// actual data use: contact form, Cloudflare Turnstile, hosting
// logs, and a forward-looking advertising cookie disclosure.
const sections = [
  {
    heading: "1. Who we are",
    body: [
      "SaleemiExpert.com is operated by Haroon Saleemi, an e-commerce consultant providing Shopify and WooCommerce product upload, CSV import, and bulk automation services. This policy explains what personal information we collect through this website, how we use it, and the choices you have.",
    ],
  },
  {
    heading: "2. Information we collect",
    body: [
      "Contact form: when you send us a message through the contact page, we collect the name, email address, and message details you provide, so we can reply to your enquiry.",
      "Direct communication: if you contact us by email or WhatsApp, we keep that correspondence so we can respond and, where relevant, deliver the services you asked about.",
      "Technical data: like most websites, our hosting provider automatically records basic technical information such as your IP address, browser type, device type, and the pages you visit. This is used for security, troubleshooting, and understanding how the site is used.",
      "Visitor statistics: we record anonymous visit statistics — the pages viewed, the website or platform you arrived from (for example Facebook, LinkedIn or Google), approximate location (country and city), and device and browser type. This helps us understand where our visitors come from and improve the site. We do not use this to identify you personally.",
      "Analytics and advertising measurement: we use Ahrefs Web Analytics to understand how visitors use this website, and the Meta Pixel (provided by Meta Platforms) to measure visits and the effectiveness of our Facebook and Instagram advertising. These tools may collect information such as pages viewed, device and browser type, approximate location, and actions taken on this site, and may set cookies or use similar technologies.",
      "Bot protection: our contact form uses Cloudflare Turnstile to block spam and automated abuse. Turnstile may process technical signals from your browser to confirm you are a real visitor.",
    ],
  },
  {
    heading: "3. How we use your information",
    body: [
      "We use the information we collect only to respond to your enquiries, provide and manage our services, keep the website secure and working properly, and improve the content and performance of the site. We do not use your contact details for unsolicited marketing, and we never sell your personal information to anyone.",
    ],
  },
  {
    heading: "4. Cookies",
    body: [
      "Cookies are small text files stored on your device by your browser. This website and the third-party services it uses may set cookies or use similar technologies (such as local storage) to keep the site functioning, remember basic preferences, protect forms from spam, and — where advertising is shown — to serve and measure ads.",
      "You can control or delete cookies through your browser settings at any time. Blocking cookies may affect how some parts of the site work, such as form protection.",
    ],
  },
  {
    heading: "5. Third-party services and advertising",
    body: [
      "We rely on a small number of trusted providers to run this website, including our hosting provider (Vercel), our database and email services, and Cloudflare Turnstile for spam protection. These providers process data only as needed to deliver their service to us.",
      "Our analytics and advertising providers include Ahrefs (website analytics) and Meta Platforms (Meta Pixel for advertising measurement on Facebook and Instagram). You can control personalised advertising through your Facebook and Instagram ad settings, and control or delete cookies through your browser settings.",
      "This website may display advertising served by Google AdSense and other third-party advertising vendors. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website and other websites. Google's use of advertising cookies, including the DoubleClick cookie, enables Google and its partners to serve ads to you based on your visit to this site and/or other sites on the internet.",
      "You may opt out of personalised advertising by visiting Google Ads Settings (adssettings.google.com). You can also opt out of some third-party vendors' use of cookies for personalised advertising at aboutads.info. For more information about how Google uses data from sites that use its services, see Google's Privacy & Terms pages.",
    ],
  },
  {
    heading: "6. How we share information",
    body: [
      "We share personal information only with the service providers mentioned above, where necessary to operate the website or respond to you, or where we are required to do so by law. We do not sell, rent, or trade your personal information.",
    ],
  },
  {
    heading: "7. Data retention and security",
    body: [
      "We keep enquiry and client correspondence only for as long as needed to respond to you, deliver our services, and meet any legal or accounting obligations. We take reasonable technical and organisational measures to protect the information we hold, including encrypted connections (HTTPS) across the whole website.",
    ],
  },
  {
    heading: "8. Your rights",
    body: [
      "You may ask us at any time to confirm what personal information we hold about you, to correct it, or to delete it. To make a request, contact us using the details below and we will respond within a reasonable time. Depending on where you live, you may also have additional rights under laws such as the GDPR or similar privacy regulations.",
    ],
  },
  {
    heading: "9. Children's privacy",
    body: [
      "This website and our services are intended for businesses and adults. We do not knowingly collect personal information from children under 13. If you believe a child has provided us with personal information, please contact us and we will delete it.",
    ],
  },
  {
    heading: "10. Links to other websites",
    body: [
      "Our website may link to external sites, such as our profiles on freelance platforms and social media. We are not responsible for the privacy practices of those websites, and we encourage you to read their privacy policies.",
    ],
  },
  {
    heading: "11. Changes to this policy",
    body: [
      "We may update this privacy policy from time to time to reflect changes in our services or legal requirements. The latest version will always be published on this page, with the effective date shown at the top.",
    ],
  },
  {
    heading: "12. Contact us",
    body: [
      "If you have any questions about this privacy policy or how we handle your information, contact us at saleemiexpert@gmail.com or on WhatsApp at +92 334 7167040.",
    ],
  },
];

export const PrivacyPolicyPage = () => {
  usePageMeta({
    title: "Privacy Policy | SaleemiExpert",
    description:
      "How SaleemiExpert.com collects, uses, and protects your personal information, including cookies and third-party advertising disclosure.",
  });

  return (
    <section
      style={{
        backgroundColor: "#050816",
        padding: "8rem clamp(1.5rem, 5vw, 6rem) 5rem",
      }}
    >
      <div style={{ maxWidth: "820px", margin: "0 auto" }}>
        <h1
          style={{
            color: "#ffffff",
            fontSize: "clamp(1.75rem, 3vw, 2.75rem)",
            fontWeight: 800,
            marginBottom: "0.75rem",
          }}
        >
          Privacy <span style={{ color: "#1C9BEC" }}>Policy</span>
        </h1>
        <p
          style={{
            color: "#6b7280",
            fontSize: "0.95rem",
            marginBottom: "2.5rem",
          }}
        >
          Effective date: 21 December 2026
        </p>

        {sections.map((section) => (
          <div key={section.heading} style={{ marginBottom: "2rem" }}>
            <h2
              style={{
                color: "#ffffff",
                fontSize: "clamp(1.1rem, 1.6vw, 1.4rem)",
                fontWeight: 700,
                marginBottom: "0.75rem",
              }}
            >
              {section.heading}
            </h2>
            {section.body.map((paragraph, i) => (
              <p
                key={i}
                style={{
                  color: "#9ca3af",
                  lineHeight: 1.8,
                  fontSize: "1rem",
                  marginBottom: "0.75rem",
                }}
              >
                {paragraph}
              </p>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
};
