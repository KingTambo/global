import type { Metadata } from "next";
import SearchPageClient from "@/components/search/SearchPageClient";
import { createMetadata } from "@/lib/metadata";
import { parseSearchQuery } from "@/lib/search-params";
import { SITE } from "@/lib/site";
import "../landing-home.css";
import "../search.css";

type SearchPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const params = await searchParams;
  const query = parseSearchQuery(params);
  const hasRoute = Boolean(query.from && query.to);
  const title = hasRoute
    ? `${query.from} → ${query.to} semi-private flights`
    : "Search semi-private flights";
  const description = hasRoute
    ? `Compare by-the-seat semi-private flights from ${query.from} to ${query.to}.`
    : "Compare scheduled US semi-private flights by the seat.";

  return {
    ...createMetadata({
      title,
      description,
      path: "/search",
    }),
    title: {
      absolute: `${title} | ${SITE.name}`,
    },
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = parseSearchQuery(params);

  return <SearchPageClient query={query} />;
}
