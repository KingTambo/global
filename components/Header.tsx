"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LANDING_NAV_ITEMS, NAV_ITEMS, SITE } from "@/lib/site";
import { trackCtaClicked } from "@/lib/analytics";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function Header() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const isLanding = pathname === "/";
  const isHome = pathname === "/home";
  const isAlerts = pathname === "/alerts";
  const isHomeShell = isHome || isAlerts;
  const isLandingShell = isLanding || isHomeShell;
  const navItems = isHomeShell
    ? [{ label: "Alerts", href: "/alerts" }]
    : isLanding
      ? LANDING_NAV_ITEMS
      : NAV_ITEMS;

  const close = () => setOpen(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!isHomeShell) {
      setUserEmail(null);
      return;
    }

    let cancelled = false;
    async function loadUser() {
      try {
        const supabase = createSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!cancelled) setUserEmail(user?.email ?? null);
      } catch {
        if (!cancelled) setUserEmail(null);
      }
    }
    void loadUser();
    return () => {
      cancelled = true;
    };
  }, [isHomeShell]);

  useEffect(() => {
    if (!profileOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [profileOpen]);

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      setProfileOpen(false);
      router.replace("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header
      className={`header${isLandingShell ? " header--landing" : ""}${isHomeShell ? " header--home" : ""}`}
      role="banner"
    >
      <div className="header-inner">
        <Link
          href={isHomeShell ? "/home" : "/"}
          className="logo logo-lockup"
          aria-label={`${SITE.name} Home`}
        >
          <img
            src="/vv-icon-smooth-1x.png"
            srcSet="/vv-icon-smooth-1x.png 1x, /vv-icon-smooth-2x.png 2x"
            alt=""
            width={36}
            height={24}
            className="logo-icon-mark"
            decoding="sync"
            fetchPriority="high"
          />
          <img
            src="/vova-voyage-wordmark-smooth-1x.png"
            srcSet="/vova-voyage-wordmark-smooth-1x.png 1x, /vova-voyage-wordmark-smooth-2x.png 2x"
            alt=""
            width={159}
            height={26}
            className="logo-wordmark"
            decoding="sync"
            fetchPriority="high"
          />
        </Link>

        <nav
          id="main-nav"
          role="navigation"
          aria-label="Primary Menu"
          className={open ? "mobile-open" : ""}
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={isHomeShell ? "header-nav-link" : undefined}
              aria-current={pathname === item.href ? "page" : undefined}
              onClick={close}
            >
              {item.label}
            </Link>
          ))}
          {isLanding ? (
            <>
              <Link
                href="/auth/login?next=/home"
                className="nav-mobile-cta nav-mobile-cta--text"
                onClick={() => {
                  close();
                  trackCtaClicked("Log in", "mobile-nav");
                }}
              >
                Log in
              </Link>
              <Link
                href="/auth/signup?next=/home"
                className="nav-mobile-cta"
                onClick={() => {
                  close();
                  trackCtaClicked("Sign up", "mobile-nav");
                }}
              >
                Sign up
              </Link>
            </>
          ) : null}
        </nav>

        <div className="header-right">
          {isLanding ? (
            <>
              <Link
                href="/auth/login?next=/home"
                className="header-login-link"
                onClick={() => trackCtaClicked("Log in", "header")}
              >
                Log in
              </Link>
              <Link
                href="/auth/signup?next=/home"
                className="btn-cta btn-cta--landing"
                onClick={() => trackCtaClicked("Sign up", "header")}
              >
                Sign up
              </Link>
            </>
          ) : isHomeShell ? (
            <div className="header-profile" ref={profileRef}>
              <button
                type="button"
                className="header-profile-btn"
                aria-label="Profile"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                onClick={() => setProfileOpen((prev) => !prev)}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
                  <path
                    d="M5.5 19c1.2-3.2 3.5-4.8 6.5-4.8s5.3 1.6 6.5 4.8"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              {profileOpen ? (
                <div className="header-profile-menu" role="menu">
                  {userEmail ? (
                    <p className="header-profile-menu-email" role="none" title={userEmail}>
                      {userEmail}
                    </p>
                  ) : null}
                  <button
                    type="button"
                    role="menuitem"
                    className="header-profile-menu-item"
                    disabled={loggingOut}
                    onClick={() => void logout()}
                  >
                    {loggingOut ? "Logging out…" : "Log out"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <Link
              href="/auth/login?next=/home"
              className="btn-cta"
              onClick={() => trackCtaClicked("Sign in", "header")}
            >
              Sign in
            </Link>
          )}
          {isHomeShell ? null : (
            <button
              className="burger"
              id="burger-btn"
              aria-label="Toggle menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <span />
              <span />
              <span />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
