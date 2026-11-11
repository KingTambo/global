import type { Metadata } from "next";
import AlertsPanel from "@/components/alerts/AlertsPanel";
import { createMetadata } from "@/lib/metadata";
import { SITE } from "@/lib/site";
import "../landing-home.css";

export const metadata: Metadata = {
  ...createMetadata({
    title: "Alerts",
    description: "Manage your flight price alerts on Vova Voyage.",
    path: "/alerts",
  }),
  title: {
    absolute: `${SITE.name} | Alerts`,
  },
};

export default function AlertsPage() {
  return (
    <article className="landing-page">
      <AlertsPanel />
    </article>
  );
}
