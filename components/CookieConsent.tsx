"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadAnalyticsScripts, storeAttributionCookie } from "@/lib/analytics";
import { COOKIE_REOPEN_EVENT } from "@/lib/cookie-consent";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const showIfNeeded = () => {
      try {
        const choice = localStorage.getItem("cookie-consent");
        if (choice === "accepted") {
          loadAnalyticsScripts();
          storeAttributionCookie();
          setVisible(false);
        } else if (!choice) {
          setVisible(true);
        } else {
          setVisible(false);
        }
      } catch {
        setVisible(true);
      }
    };

    showIfNeeded();
    window.addEventListener(COOKIE_REOPEN_EVENT, showIfNeeded);
    return () => window.removeEventListener(COOKIE_REOPEN_EVENT, showIfNeeded);
  }, []);

  const accept = () => {
    try {
      localStorage.setItem("cookie-consent", "accepted");
    } catch {
      /* ignore */
    }
    loadAnalyticsScripts();
    storeAttributionCookie();
    setVisible(false);
  };

  const reject = () => {
    try {
      localStorage.setItem("cookie-consent", "rejected");
    } catch {
      /* ignore */
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="vv-cookie-banner" role="dialog" aria-label="Cookie preferences">
      <div className="vv-cookie-banner-inner">
        <p className="cookie-text">
          We use cookies for analytics to improve this site.{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>
        </p>
        <div className="vv-cookie-actions">
          <button type="button" className="cookie-btn cookie-btn-reject" onClick={reject}>
            Reject
          </button>
          <button type="button" className="cookie-btn cookie-btn-accept" onClick={accept}>
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
