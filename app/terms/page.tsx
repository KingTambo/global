import type { Metadata } from "next";
import { COMPANY } from "@/lib/company";
import { FOOTER_DISCLAIMER, SITE } from "@/lib/site";
import { createMetadata } from "@/lib/metadata";

export const metadata: Metadata = createMetadata({
  title: "Terms",
  description: `Terms governing use of ${SITE.name} flight search and price alerts.`,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <article className="entry-content">
      <section className="page-hero page-hero-legal">
        <div className="page-hero-inner page-hero-inner-legal">
          <h1>Terms</h1>
          <p className="legal-updated">Last updated: November 2026</p>
        </div>
      </section>

      <div className="page-content">
        <div className="content-section">
          <h2>Service description</h2>
          <p>{FOOTER_DISCLAIMER}</p>
        </div>

        <div className="content-section">
          <h2>Flight search and alerts</h2>
          <p>
            Searching for flights or setting a price alert does not create a booking. Any purchase
            is completed with the airline or travel site you choose.
          </p>
        </div>

        <div className="content-section">
          <h2>Contact</h2>
          <p>
            Questions: <a href={`mailto:${COMPANY.businessEmail}`}>{COMPANY.businessEmail}</a>
          </p>
        </div>
      </div>
    </article>
  );
}
