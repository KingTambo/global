"use client";

import Link from "next/link";
import CookieSettingsButton from "./CookieSettingsButton";
import { LANDING_FOOTER_DISCLAIMER, LANDING_FOOTER_TAGLINE, SITE } from "@/lib/site";

export default function Footer() {
  return (
    <footer role="contentinfo" className="footer-minimal">
      <div className="footer-minimal-inner">
        <p className="footer-brand">{SITE.name}</p>
        <p className="footer-tagline">{LANDING_FOOTER_TAGLINE}</p>
        <p className="footer-disclaimer-inline">{LANDING_FOOTER_DISCLAIMER}</p>
      </div>

      <div className="footer-bottom">
        <span>&copy; 2026 {SITE.name}</span>
        <div className="footer-bottom-links">
          <Link href="/privacy-policy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <CookieSettingsButton />
        </div>
      </div>
    </footer>
  );
}
