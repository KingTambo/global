import type { Metadata } from "next";
import MembershipSuccess from "@/components/membership/MembershipSuccess";
import { createMetadata } from "@/lib/metadata";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  ...createMetadata({
    title: "Payment successful",
    description: "Your Vova Voyage membership is active.",
    path: "/membership/success",
  }),
  title: {
    absolute: `${SITE.name} | Payment successful`,
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function MembershipSuccessPage() {
  return <MembershipSuccess />;
}
