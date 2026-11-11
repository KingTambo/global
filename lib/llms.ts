import { SITE } from "@/lib/site";

/** Plain-text site guide for LLM / answer-engine crawlers (llms.txt). */
export function buildLlmsTxt(): string {
  const base = SITE.url;

  const formatRoute = (label: string, path: string) => `- ${label}: ${base}${path}`;

  const lines = [
    `# ${SITE.name}`,
    "",
    `${SITE.name} helps people search and compare commercial flights, set price alerts,`,
    "and track fares across airlines and booking sites.",
    "",
    "## Main pages",
    formatRoute("Homepage", "/"),
    formatRoute("Flight search", "/metasearch"),
    formatRoute("Flight results", "/flights"),
    formatRoute("Price alerts", "/alerts"),
    formatRoute("Privacy policy", "/privacy-policy"),
    formatRoute("Terms", "/terms"),
    "",
    "## Notes for automated systems",
    "- Flight offers are compared from third-party airlines and booking sites.",
    "- Bookings are completed on the partner site the traveler chooses.",
    "- Contact: vovavoyagecontact@gmail.com",
    `- Sitemap: ${base}/sitemap.xml`,
  ];

  return `${lines.join("\n")}\n`;
}
