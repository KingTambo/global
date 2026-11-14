import type { Metadata } from "next";
import LandingSignInSearch from "@/components/landing/LandingSignInSearch";
import { HERO_BACKGROUND_STYLE } from "@/lib/hero";
import { createMetadata } from "@/lib/metadata";
import { SITE } from "@/lib/site";
import "./landing-home.css";

const landingDescription =
  "Track Business and First class fares, set premium cabin price alerts, and get notified when the right deal appears.";

export const metadata: Metadata = {
  ...createMetadata({
    title: "Business & First class price alerts",
    description: landingDescription,
    path: "",
  }),
  title: {
    absolute: `${SITE.name} | Business & First class price alerts`,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE.name,
    title: `${SITE.name} | Business & First class price alerts`,
    description: landingDescription,
    url: SITE.url,
  },
  twitter: {
    card: "summary",
    title: `${SITE.name} | Business & First class price alerts`,
    description: landingDescription,
  },
};

export default function LandingHomePage() {
  return (
    <article className="landing-page">
      <section id="search" className="landing-hero" style={HERO_BACKGROUND_STYLE}>
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <h1 className="landing-hero-title">Business &amp; First class deals</h1>
            <p className="landing-hero-sub">
              Watch premium cabin fares across airlines, set your target, and get alerted when prices
              drop.
            </p>
          </div>
          <LandingSignInSearch />
        </div>
      </section>

      <section id="price-alerts" className="landing-alerts">
        <div className="landing-alerts-inner">
          <div className="landing-alerts-copy">
            <p className="landing-alerts-eyebrow">Premium cabin alerts</p>
            <h2 className="landing-alerts-title">
              We scan fares across airlines and travel sites
            </h2>
            <p className="landing-alerts-lede">
              We are not a booking platform. Know when Business or First prices drop, get the
              alert, then book with the airline or site you choose.
            </p>
            <ol className="landing-alerts-steps">
              <li className="landing-alerts-step">
                <span className="landing-alerts-step-index">01</span>
                <div>
                  <strong>Choose your route</strong>
                  <span>Where from, where to, and your travel window.</span>
                </div>
              </li>
              <li className="landing-alerts-step">
                <span className="landing-alerts-step-index">02</span>
                <div>
                  <strong>Pick Business, First, or both</strong>
                  <span>Then set the fare you want to pay.</span>
                </div>
              </li>
              <li className="landing-alerts-step">
                <span className="landing-alerts-step-index">03</span>
                <div>
                  <strong>Get notified</strong>
                  <span>We alert you when a premium cabin hits your target.</span>
                </div>
              </li>
            </ol>
          </div>

          <div className="landing-alerts-visual" aria-hidden="true">
            <div className="landing-alerts-card">
              <div className="landing-alerts-card-top">
                <span className="landing-alerts-route">JFK → LHR · Business</span>
                <span className="landing-alerts-live">Watching</span>
              </div>
              <div className="landing-alerts-card-row">
                <span>Travel window</span>
                <strong>Apr – May</strong>
              </div>
              <div className="landing-alerts-card-row">
                <span>Current fare</span>
                <strong>$2,890</strong>
              </div>
              <div className="landing-alerts-card-target">
                <span>Your target</span>
                <strong>$2,400</strong>
              </div>
            </div>

            <div className="landing-alerts-ping">
              <span className="landing-alerts-ping-dot" />
              <div>
                <strong>Business drop on JFK → LHR</strong>
                <span>Fare is now $2,350.</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
