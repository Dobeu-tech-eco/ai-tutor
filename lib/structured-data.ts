/**
 * Site facts for search engines. Only facts a visitor can already read on the
 * page go here: no ratings, reviews, address, phone or availability.
 */
import { SESSION_PRICE_USD, SHOW_SESSION_PRICE } from "./session-price";

export const SITE_URL = "https://tutor.dobeu.net";
export const SITE_NAME = "Learn with Dobeu";
export const SITE_DESCRIPTION =
  "For business owners: bring a task you repeat, like drafting customer replies, and set it up with AI on the tools you already have in one live, 60-minute session.";

const STUDIO_URL = "https://dobeu.net/";
const ORGANIZATION_ID = `${STUDIO_URL}#organization`;
const LEGAL_NAME = "Dobeu Tech Solutions LLC";

export function structuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        inLanguage: "en",
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: LEGAL_NAME,
        url: STUDIO_URL,
      },
      {
        "@type": "Service",
        "@id": `${SITE_URL}/#session`,
        name: `${SITE_NAME} session`,
        serviceType: "1-on-1 AI tutorial",
        description: SITE_DESCRIPTION,
        url: `${SITE_URL}/`,
        provider: { "@id": ORGANIZATION_ID },
        audience: { "@type": "Audience", audienceType: "Business owners" },
        ...(SHOW_SESSION_PRICE && {
          offers: {
            "@type": "Offer",
            price: SESSION_PRICE_USD,
            priceCurrency: "USD",
            url: `${SITE_URL}/#book`,
          },
        }),
      },
    ],
  };
}

/** JSON that cannot close its own script element. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
