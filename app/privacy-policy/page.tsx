import type { Metadata } from "next";
import { COMPANY } from "@/lib/company";
import { SITE } from "@/lib/site";
import { createMetadata } from "@/lib/metadata";

export const metadata: Metadata = createMetadata({
  title: "Privacy Policy",
  description: `How ${SITE.name} collects and uses information when you search flights or set price alerts.`,
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <article className="entry-content">
      <section className="page-hero page-hero-legal">
        <div className="page-hero-inner page-hero-inner-legal">
          <h1>Privacy Policy</h1>
          <p className="legal-updated">Last updated: 11 November 2026</p>
        </div>
      </section>

      <div className="page-content">
        <div className="content-section">
          <h2>Information we collect</h2>
          <p>
            When you use {SITE.name}, we may collect account details from your signed-in provider,
            flight search preferences, price alert settings, and any contact details you share. If
            you accept analytics cookies, we also collect standard usage data and campaign
            parameters.
          </p>
        </div>

        <div className="content-section">
          <h2>How we use your information</h2>
          <p>
            We use your information to provide flight search, save your searches and alerts, and
            contact you about price changes or account-related updates.
          </p>
        </div>

        <div className="content-section">
          <h2>Contact</h2>
          <p>
            Questions about privacy:{" "}
            <a href={`mailto:${COMPANY.businessEmail}`}>{COMPANY.businessEmail}</a>
          </p>
        </div>
      </div>
    </article>
  );
}
