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

type SearchParams = Record<string, string | string[] | undefined>;

function one(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function AlertsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  return (
    <article className="landing-page">
      <AlertsPanel
        initialRoute={{
          from: one(params.from),
          to: one(params.to),
          fromCode: one(params.fromCode),
          toCode: one(params.toCode),
          cabins: one(params.cabins),
          months: one(params.months),
        }}
      />
    </article>
  );
}
