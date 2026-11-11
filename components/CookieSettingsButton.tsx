"use client";

import { COOKIE_REOPEN_EVENT } from "@/lib/cookie-consent";

export default function CookieSettingsButton() {
  return (
    <button
      type="button"
      className="footer-cookie-settings"
      onClick={() => {
        try {
          localStorage.removeItem("cookie-consent");
        } catch {
          /* ignore */
        }
        window.dispatchEvent(new Event(COOKIE_REOPEN_EVENT));
      }}
    >
      Cookie settings
    </button>
  );
}
