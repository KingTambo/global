import { SITE } from "@/lib/site";

/** Plain-text site guide for LLM / answer-engine crawlers (llms.txt). */
export function buildLlmsTxt(): string {
  const base = SITE.url;

  const formatRoute = (label: string, path: string) => `- ${label}: ${base}${path}`;

  const lines = [
    `# ${SITE.name}`,
    "",
    `${SITE.name} helps people watch flight fares, set price alerts,`,
    "and get notified when deals drop across airlines and booking sites.",
    "",
    "## Main pages",
    formatRoute("Homepage", "/"),
    formatRoute("Home", "/home"),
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
