"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";
import Footer from "./Footer";
import CookieConsent from "./CookieConsent";
import AttributionCapture from "./AttributionCapture";
import OnboardingHost from "@/components/onboarding/OnboardingHost";
import { HERO_BACKGROUND_STYLE } from "@/lib/hero";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isFlightsPage = pathname === "/flights";
  const isAuthPage = pathname?.startsWith("/auth");
  const isPaywallPage = pathname === "/paywall";

  if (isFlightsPage || isAuthPage || isPaywallPage) {
    return (
      <>
        <AttributionCapture />
        {children}
        {!isAuthPage && !isPaywallPage && (
          <>
            <OnboardingHost />
            <CookieConsent />
          </>
        )}
        {isPaywallPage ? <CookieConsent /> : null}
      </>
    );
  }

  const isMetasearchShell = pathname === "/metasearch" || pathname === "/alerts";
  const isLandingShell = pathname === "/" || isMetasearchShell;

  return (
    <div
      id="page"
      className={`site${isLandingShell ? " site--landing" : ""}${isMetasearchShell ? " site--metasearch-shell" : ""}`}
    >
      <AttributionCapture />
      {isMetasearchShell ? (
        <div className="metasearch-shell-bg" style={HERO_BACKGROUND_STYLE} aria-hidden="true" />
      ) : null}
      <Header />
      <main
        id="main"
        className={`site-main${isLandingShell ? " site-main--landing" : ""}`}
        role="main"
      >
        {children}
      </main>
      {!isMetasearchShell && <Footer />}
      <OnboardingHost />
      <CookieConsent />
    </div>
  );
}
