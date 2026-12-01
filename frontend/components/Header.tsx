"use client";

import Link from "next/link";
import { LANDING_NAV_ITEMS, SITE } from "@/lib/site";
import ProfileTrigger from "@/components/profile/ProfileTrigger";

export default function Header({
  variant = "landing",
}: {
  variant?: "landing" | "solid";
}) {
  const isLanding = variant === "landing";

  return (
    <header
      className={isLanding ? "header header--landing" : "header header--solid"}
      role="banner"
    >
      <div className="header-inner">
        <Link href="/" className="logo logo-lockup" aria-label={`${SITE.name} Home`}>
          <img
            src="/globl-icon.png"
            alt=""
            width={28}
            height={36}
            className="logo-icon-mark"
            decoding="sync"
            fetchPriority="high"
          />
        </Link>

        {LANDING_NAV_ITEMS.length > 0 ? (
          <nav id="main-nav" role="navigation" aria-label="Primary Menu">
            {LANDING_NAV_ITEMS.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        ) : null}

        <div className="header-right">
          <ProfileTrigger tone={isLanding ? "landing" : "solid"} />
        </div>
      </div>
    </header>
  );
}
