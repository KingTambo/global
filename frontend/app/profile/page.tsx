import type { Metadata } from "next";
import FlyerProfilePage from "@/components/profile/FlyerProfilePage";
import { createMetadata } from "@/lib/metadata";

export const metadata: Metadata = createMetadata({
  title: "Flyer Profile",
  description:
    "One-account traveler profile for fast checkout across semi-private operators.",
  path: "/profile",
});

export default function ProfileRoutePage() {
  return <FlyerProfilePage />;
}
