import type { Metadata } from "next";
import PaywallPage from "@/components/paywall/PaywallPage";
import { createMetadata } from "@/lib/metadata";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  ...createMetadata({
    title: "Member access",
    description: "Unlock Business and First Class price alerts on Vova Voyage.",
    path: "/paywall",
  }),
  title: {
    absolute: `${SITE.name} | Member access`,
  },
};

export default function PaywallRoutePage() {
  return <PaywallPage />;
}
