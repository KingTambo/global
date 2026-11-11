import type { Metadata } from "next";
import FlightsResultsPage from "@/components/flights/FlightsResultsPage";
import { createMetadata } from "@/lib/metadata";
import "./flights.css";

export const metadata: Metadata = {
  ...createMetadata({
    title: "Flight results",
    description: "Compare flights and find the best options for your trip.",
    path: "/flights",
  }),
};

type SearchParams = Record<string, string | string[] | undefined>;

function one(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function FlightsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  return (
    <FlightsResultsPage
      search={{
        from: one(params.from),
        to: one(params.to),
        fromCode: one(params.fromCode),
        toCode: one(params.toCode),
        depart: one(params.depart),
        returnDate: one(params.return),
        adults: one(params.adults),
        children: one(params.children),
        cabin: one(params.cabin),
        trip: one(params.trip),
      }}
    />
  );
}
