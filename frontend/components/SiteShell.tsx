"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";
import Footer from "./Footer";
import { FlyerProfileProvider } from "@/components/profile/FlyerProfileContext";
import ProfileToast from "@/components/profile/ProfileToast";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLandingHero = pathname === "/";
  const showSolidHeader =
    pathname.startsWith("/search") || pathname.startsWith("/profile");

  return (
    <FlyerProfileProvider>
      <div
        id="page"
        className={isLandingHero ? "site site--landing" : "site site--search"}
      >
        {isLandingHero ? <Header variant="landing" /> : null}
        {showSolidHeader ? <Header variant="solid" /> : null}
        <main
          id="main"
          className={
            isLandingHero ? "site-main site-main--landing" : "site-main site-main--search"
          }
          role="main"
        >
          {children}
        </main>
        <Footer />
        <ProfileToast />
      </div>
    </FlyerProfileProvider>
  );
}
