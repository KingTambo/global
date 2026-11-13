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
  const isAuthPage = pathname?.startsWith("/auth");
  const isPaywallPage = pathname === "/paywall";
  const isMembershipSuccessPage = pathname === "/membership/success";
  const isChromeLessPage = isPaywallPage || isMembershipSuccessPage;

  if (isAuthPage || isChromeLessPage) {
    return (
      <>
        <AttributionCapture />
        {children}
        {isChromeLessPage ? <CookieConsent /> : null}
      </>
    );
  }

  const isHomeShell = pathname === "/home" || pathname === "/alerts";
  const isLandingShell = pathname === "/" || isHomeShell;

  return (
    <div
      id="page"
      className={`site${isLandingShell ? " site--landing" : ""}${isHomeShell ? " site--home-shell" : ""}`}
    >
      <AttributionCapture />
      {isHomeShell ? (
        <div className="home-shell-bg" style={HERO_BACKGROUND_STYLE} aria-hidden="true" />
      ) : null}
      <Header />
      <main
        id="main"
        className={`site-main${isLandingShell ? " site-main--landing" : ""}`}
        role="main"
      >
        {children}
      </main>
      {!isHomeShell && <Footer />}
      <OnboardingHost />
      <CookieConsent />
    </div>
  );
}
