import type { Metadata } from "next";
import LandingHomeClient from "@/components/landing/LandingHomeClient";
import { createMetadata } from "@/lib/metadata";
import { SITE } from "@/lib/site";
import "./landing-home.css";

const landingDescription =
  "Compare scheduled US semi-private flights by the seat—JSX, Aero, Tradewind, Blade, and Surf Air on 8–30 seat jets and turboprops.";

export const metadata: Metadata = {
  ...createMetadata({
    title: "Semi-private by-the-seat flights",
    description: landingDescription,
    path: "",
  }),
  title: {
    absolute: `${SITE.name} | Fly by the seat.`,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE.name,
    title: `${SITE.name} | Fly by the seat.`,
    description: landingDescription,
    url: SITE.url,
  },
  twitter: {
    card: "summary",
    title: `${SITE.name} | Fly by the seat.`,
    description: landingDescription,
  },
};

export default function LandingHomePage() {
  return <LandingHomeClient />;
}
