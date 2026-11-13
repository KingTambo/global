import type { Metadata } from "next";
import FlightSearchWidget from "@/components/landing/FlightSearchWidget";
import { createMetadata } from "@/lib/metadata";
import { SITE } from "@/lib/site";
import "../landing-home.css";

const pageDescription =
  "Track Business and First class fares, set premium cabin price alerts, and get notified when the right deal appears.";

export const metadata: Metadata = {
  ...createMetadata({
    title: "Business & First class price alerts",
    description: pageDescription,
    path: "/home",
  }),
  title: {
    absolute: `${SITE.name} | Business & First class price alerts`,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE.name,
    title: `${SITE.name} | Business & First class price alerts`,
    description: pageDescription,
    url: `${SITE.url}/home`,
  },
  twitter: {
    card: "summary",
    title: `${SITE.name} | Business & First class price alerts`,
    description: pageDescription,
  },
};

export default function HomePage() {
  return (
    <article className="landing-page">
      <section id="search" className="landing-hero landing-hero--shell">
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <h1 className="landing-hero-title">Business &amp; First class deals</h1>
            <p className="landing-hero-sub">
              Set your route, cabin, and travel window, then get alerted when prices drop.
            </p>
          </div>
          <FlightSearchWidget />
        </div>
      </section>
    </article>
  );
}
