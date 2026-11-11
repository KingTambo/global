# Vova Voyage — Changes Log
# Date: 2026-10-05
# Scope: First SEO route landing page (New York → Miami) + reusable route template

## Summary

Built `/private-jet/new-york-to-miami` as the master template for future private jet route SEO pages. Reuses existing Vova Voyage design, quote form, analytics, and metadata systems. No visual redesign.

---

## New files

### Route data architecture
- `lib/routes/types.ts` — `SeoRoutePageData` interface and related types
- `lib/routes/new-york-to-miami.ts` — Full route-specific content config (SEO, pricing, aircraft, airports, FAQ, etc.)
- `lib/routes/index.ts` — Route registry (`getSeoRoute`, `getAllSeoRoutes`, `getAllSeoRouteSlugs`)

### Page & template
- `app/private-jet/[slug]/page.tsx` — Dynamic route with `generateStaticParams`, `generateMetadata`, static generation
- `components/RoutePageTemplate.tsx` — Reusable server component rendering all route page sections + JSON-LD

---

## Modified files

### Quote form prefill
- `components/QuoteFormWrapper.tsx`
  - Added `initialOriginIata` and `initialDestinationIata` props
  - Passes props through to `QuoteForm`

- `components/QuoteForm.tsx`
  - Added `initialOriginIata` / `initialDestinationIata` props
  - Extended `applyAirportPrefill()` with optional `{ silent: true }` to prefill without firing `quote_start`
  - On initial load (when no URL params), applies route-page prefill once; user edits are preserved

### SEO & discovery
- `app/sitemap.ts`
  - Imports `getAllSeoRoutes()` and programmatically adds route URLs
  - Route pages: `changefreq: monthly`, `priority: 0.8`

### Styles
- `app/globals.css`
  - Added route landing page styles:
    - `.route-breadcrumbs`, `.route-hero-title`
    - `.route-quick-facts`, `.route-fact-card`
    - `.route-table-wrap`, `.route-table`
    - `.route-airport-grid`, `.route-airport-card`
    - `.route-factor-grid`, `.route-faq`
    - `.route-prose`, `.route-disclaimer`, `.route-bullet-list`
    - Mobile breakpoints at 900px and 480px

---

## Page URL

`/private-jet/new-york-to-miami`

---

## SEO

| Field | Value |
|-------|-------|
| Title | Private Jet New York to Miami \| Cost, Flight Time & Charter |
| Description | Request a private jet charter from New York to Miami. Explore indicative pricing, flight time, airport options and aircraft categories before submitting your trip. |
| H1 | Private Jet from New York to Miami |
| Canonical | `{NEXT_PUBLIC_SITE_URL}/private-jet/new-york-to-miami` |
| Structured data | `BreadcrumbList`, `FAQPage` |
| Indexable | Yes (no noindex) |
| Sitemap | Included |

---

## Quote form prefill

| Field | Value |
|-------|-------|
| Origin IATA | TEB (Teterboro Airport / KTEB) |
| Destination IATA | OPF (Miami-Opa Locka Executive / KOPF) |
| Display | New York (TEB) → Miami (OPF) |
| Form source | `route:new-york-to-miami` |
| Editable | Yes — prefill runs once on load only |
| quote_start | Not fired on silent prefill |

---

## Content sections (14 + footer)

1. Hero + breadcrumbs + prefilled quote form
2. Quick route facts (flight time, distance, airports, aircraft, indicative price)
3. Cost + indicative pricing table
4. Best aircraft (Light, Midsize, Super-Midsize, Heavy)
5. New York departure airports (TEB, HPN, MMU, FRG)
6. Miami arrival airports (OPF, FXE, MIA, BCT)
7. Airport choice decision table
8. Seasonal demand
9. Price factors (6 cards)
10. Private jet vs commercial
11. Empty-leg explanation
12. FAQ (8 questions)
13. Related routes — omitted (no peer pages exist; no broken links)
14. Final CTA → `#quote`
15. Existing footer via `SiteShell`

---

## Reused (unchanged systems)

- `SiteShell`, `Header`, `Footer`, `CookieConsent`
- Homepage hero pattern (`page-hero`, `pjr-hero`, `pjr-hero-inner`)
- `createMetadata()` from `lib/metadata.ts`
- Airport search (`findAirportByIata`, `toAirportSelection`)
- Analytics (`quote_start`, `generate_lead`, attribution session storage)
- Lead API (`/api/lead`) — no backend changes

---

## How to add a future route

1. Create `lib/routes/[slug].ts` with a `SeoRoutePageData` object
2. Register it in `lib/routes/index.ts` (`SEO_ROUTES` array)
3. Page auto-generates at `/private-jet/[slug]`
4. Sitemap entry added automatically

Each route must have unique content (airports, pricing, aircraft, seasonality, FAQ) — not just swapped city names.

---

## QA status

| Check | Result |
|-------|--------|
| Production build | PASS |
| Mobile (390px) | PASS |
| Form prefill TEB → OPF | PASS |
| SEO metadata | PASS |
| Sitemap | PASS |
| Design consistency | PASS |
| Full quote submit E2E | Not re-tested this session |

---

## Known issues / notes

1. Header “Request a Quote” links to `/#quote` (homepage anchor) — pre-existing behavior
2. Related routes section omitted until peer route pages are built
3. Form shows “New York (TEB)” per airport dataset city field, not “Teterboro (TEB)”
4. Lead storage remains filesystem-based (`data/leads.json`) — pre-existing production limitation
5. `NEXT_PUBLIC_SITE_URL` required for production canonical/metadata

---

## Files touched (checklist)

```
[NEW]  lib/routes/types.ts
[NEW]  lib/routes/new-york-to-miami.ts
[NEW]  lib/routes/index.ts
[NEW]  app/private-jet/[slug]/page.tsx
[NEW]  components/RoutePageTemplate.tsx
[MOD]  components/QuoteFormWrapper.tsx
[MOD]  components/QuoteForm.tsx
[MOD]  app/sitemap.ts
[MOD]  app/globals.css
[NEW]  changes.ld
```
