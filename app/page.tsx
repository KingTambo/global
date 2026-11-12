import type { Metadata } from "next";
import LandingSignInSearch from "@/components/landing/LandingSignInSearch";
import { HERO_BACKGROUND_STYLE } from "@/lib/hero";
import { createMetadata } from "@/lib/metadata";
import { SITE } from "@/lib/site";
import "./landing-home.css";

const landingDescription =
  "Search and compare flights across airlines and travel sites, set custom price alerts, and discover great flight deals.";

export const metadata: Metadata = {
  ...createMetadata({
    title: "Compare flights & price alerts",
    description: landingDescription,
    path: "",
  }),
  title: {
    absolute: `${SITE.name} | Compare flights & price alerts`,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE.name,
    title: `${SITE.name} | Compare flights & price alerts`,
    description: landingDescription,
    url: SITE.url,
  },
  twitter: {
    card: "summary",
    title: `${SITE.name} | Compare flights & price alerts`,
    description: landingDescription,
  },
};

export default function LandingHomePage() {
  return (
    <article className="landing-page">
      <section id="search" className="landing-hero" style={HERO_BACKGROUND_STYLE}>
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <h1 className="landing-hero-title">Find the cheapest flights</h1>
            <p className="landing-hero-sub">
              Compare airlines and travel sites in one search, set price alerts, and grab deals the
              moment fares drop.
            </p>
          </div>
          <LandingSignInSearch />
        </div>
      </section>

      <section id="price-alerts" className="landing-alerts">
        <div className="landing-alerts-inner">
          <div className="landing-alerts-copy">
            <p className="landing-alerts-eyebrow">Price alerts</p>
            <h2 className="landing-alerts-title">Know when fares drop</h2>
            <ol className="landing-alerts-steps">
              <li className="landing-alerts-step">
                <span className="landing-alerts-step-index">01</span>
                <div>
                  <strong>Choose your route</strong>
                  <span>Where from, where to, and when.</span>
                </div>
              </li>
              <li className="landing-alerts-step">
                <span className="landing-alerts-step-index">02</span>
                <div>
                  <strong>Set a target price</strong>
                  <span>The most you want to spend.</span>
                </div>
              </li>
              <li className="landing-alerts-step">
                <span className="landing-alerts-step-index">03</span>
                <div>
                  <strong>Get notified</strong>
                  <span>We notify you when the price drops.</span>
                </div>
              </li>
            </ol>
          </div>

          <div className="landing-alerts-visual" aria-hidden="true">
            <div className="landing-alerts-card">
              <div className="landing-alerts-card-top">
                <span className="landing-alerts-route">JFK → LHR</span>
                <span className="landing-alerts-live">Watching</span>
              </div>
              <div className="landing-alerts-card-row">
                <span>Travel window</span>
                <strong>Apr – May</strong>
              </div>
              <div className="landing-alerts-card-row">
                <span>Current fare</span>
                <strong>$468</strong>
              </div>
              <div className="landing-alerts-card-target">
                <span>Your target</span>
                <strong>$420</strong>
              </div>
            </div>

            <div className="landing-alerts-ping">
              <span className="landing-alerts-ping-dot" />
              <div>
                <strong>Price drop on JFK → LHR</strong>
                <span>Price is now $409.</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
