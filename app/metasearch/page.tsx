import type { Metadata } from "next";
import PersistPendingSearch from "@/components/auth/PersistPendingSearch";
import FlightSearchWidget from "@/components/landing/FlightSearchWidget";
import { createMetadata } from "@/lib/metadata";
import { SITE } from "@/lib/site";
import "../landing-home.css";

const pageDescription =
  "Search and compare flights across airlines and travel sites, set price alerts, and discover great flight deals.";

export const metadata: Metadata = {
  ...createMetadata({
    title: "Compare flights & price alerts",
    description: pageDescription,
    path: "/metasearch",
  }),
  title: {
    absolute: `${SITE.name} | Compare flights & price alerts`,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE.name,
    title: `${SITE.name} | Compare flights & price alerts`,
    description: pageDescription,
    url: `${SITE.url}/metasearch`,
  },
  twitter: {
    card: "summary",
    title: `${SITE.name} | Compare flights & price alerts`,
    description: pageDescription,
  },
};

export default function MetasearchPage() {
  return (
    <article className="landing-page">
      <PersistPendingSearch />
      <section id="search" className="landing-hero landing-hero--shell">
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <h1 className="landing-hero-title">Find the cheapest flights</h1>
            <p className="landing-hero-sub">
              Compare airlines and travel sites in one search, set price alerts, and grab deals the
              moment fares drop.
            </p>
          </div>
          <FlightSearchWidget requireAuth={false} />
        </div>
      </section>
    </article>
  );
}
