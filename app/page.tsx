import type { Metadata } from "next";
import LandingSignInSearch from "@/components/landing/LandingSignInSearch";
import { HERO_BACKGROUND_STYLE } from "@/lib/hero";
import { createMetadata } from "@/lib/metadata";
import { SITE } from "@/lib/site";
import "./landing-home.css";

const landingDescription =
  "Watch fares on your routes, set a target price, and get notified when deals drop.";

export const metadata: Metadata = {
  ...createMetadata({
    title: "Flight price alerts",
    description: landingDescription,
    path: "",
  }),
  title: {
    absolute: `${SITE.name} | Flight price alerts`,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE.name,
    title: `${SITE.name} | Flight price alerts`,
    description: landingDescription,
    url: SITE.url,
  },
  twitter: {
    card: "summary",
    title: `${SITE.name} | Flight price alerts`,
    description: landingDescription,
  },
};

export default function LandingHomePage() {
  return (
    <article className="landing-page">
      <section id="search" className="landing-hero" style={HERO_BACKGROUND_STYLE}>
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <h1 className="landing-hero-title">Watch fares. Catch the drop.</h1>
            <p className="landing-hero-sub">
              Set your route and target, then get alerted when prices move.
            </p>
          </div>
          <LandingSignInSearch />
        </div>
      </section>

      <section id="price-alerts" className="landing-alerts">
        <div className="landing-alerts-inner">
          <div className="landing-alerts-copy">
            <p className="landing-alerts-eyebrow">Price alerts</p>
            <h2 className="landing-alerts-title">
              We scan fares across airlines and travel sites
            </h2>
            <p className="landing-alerts-lede">
              We are not a booking platform. Know when prices drop, get the alert, then book with
              the airline or site you choose.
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
                  <strong>Pick your cabin and target</strong>
                  <span>Then set the fare you want to pay.</span>
                </div>
              </li>
              <li className="landing-alerts-step">
                <span className="landing-alerts-step-index">03</span>
                <div>
                  <strong>Get notified</strong>
                  <span>We alert you when a fare hits your target.</span>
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
                <strong>Apr to May</strong>
              </div>
              <div className="landing-alerts-card-row">
                <span>Current fare</span>
                <strong>$289</strong>
              </div>
              <div className="landing-alerts-card-target">
                <span>Your target</span>
                <strong>$200</strong>
              </div>
            </div>

            <div className="landing-alerts-ping">
              <span className="landing-alerts-ping-dot" />
              <div>
                <strong>Fare drop on JFK → LHR</strong>
                <span>Price is now $54.</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
