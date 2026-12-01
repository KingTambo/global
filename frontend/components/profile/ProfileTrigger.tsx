"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserIcon } from "./ProfileIcons";

export default function ProfileTrigger({
  tone = "landing",
}: {
  tone?: "landing" | "solid";
}) {
  const pathname = usePathname();
  const active = pathname.startsWith("/profile");

  return (
    <div className="header-profile">
      <Link
        href="/profile"
        className={
          tone === "solid"
            ? "header-profile-btn header-profile-btn--solid"
            : "header-profile-btn"
        }
        aria-label="Flyer profile"
        aria-current={active ? "page" : undefined}
      >
        <UserIcon />
      </Link>
    </div>
  );
}
