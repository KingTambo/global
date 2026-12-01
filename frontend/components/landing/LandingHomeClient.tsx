"use client";

import LandingSignInSearch from "@/components/landing/LandingSignInSearch";
import { HERO_BACKGROUND_STYLE } from "@/lib/hero";
import { SITE } from "@/lib/site";

export default function LandingHomeClient() {
  return (
    <article className="landing-page">
      <section id="search" className="landing-hero" style={HERO_BACKGROUND_STYLE}>
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <h1 className="landing-hero-brand logo logo-lockup">
              <img
                src="/globl-icon.png"
                alt=""
                width={42}
                height={54}
                className="logo-icon-mark"
                decoding="sync"
                fetchPriority="high"
              />
              <img
                src="/globl-wordmark-2x.png"
                srcSet="/globl-wordmark-2x.png 1x, /globl-wordmark-4x.png 2x"
                alt=""
                width={228}
                height={52}
                className="logo-wordmark"
                decoding="sync"
                fetchPriority="high"
              />
              <span className="sr-only">{SITE.name}</span>
            </h1>
            <p className="landing-hero-sub">Compare scheduled semi-private flights across the US.</p>
          </div>
          <LandingSignInSearch />
        </div>
      </section>
    </article>
  );
}
