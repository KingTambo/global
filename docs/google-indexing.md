# Google indexing — Vova Voyage

Instructions for Claude Chrome extension (or manual Google Search Console work).

**Site:** `https://www.vovavoyage.com`  
**Sitemap:** `https://www.vovavoyage.com/sitemap.xml`

---

## 1. Index these pages only (13 URLs)

Submit each URL for indexing. Use **www** — not the apex domain.

```
https://www.vovavoyage.com/
https://www.vovavoyage.com/privacy-policy
https://www.vovavoyage.com/terms
https://www.vovavoyage.com/private-jet/new-york-to-miami
https://www.vovavoyage.com/private-jet/new-york-to-palm-beach
https://www.vovavoyage.com/private-jet/new-york-to-aspen
https://www.vovavoyage.com/private-jet/new-york-to-los-angeles
https://www.vovavoyage.com/private-jet/new-york-to-dallas
https://www.vovavoyage.com/private-jet/miami-to-new-york
https://www.vovavoyage.com/private-jet/miami-to-nassau
https://www.vovavoyage.com/private-jet/miami-to-aspen
https://www.vovavoyage.com/private-jet/miami-to-los-angeles
https://www.vovavoyage.com/private-jet/miami-to-chicago
```

### Priority order

1. Homepage — `https://www.vovavoyage.com/` (also fixes favicon in search over time)
2. All 10 `/private-jet/...` route pages
3. Legal pages — privacy policy, terms

### Do not submit as separate URLs

These are homepage sections, not standalone pages:

- `https://www.vovavoyage.com/#quote`
- `https://www.vovavoyage.com/#routes`
- `https://www.vovavoyage.com/#aircraft`
- `https://www.vovavoyage.com/#how-it-works`

---

## 2. Delete / remove from index — anything extra

If any of the URLs below appear in Google Search Console (Pages, Removals, or sitemaps), **request removal** or mark as **noindex**. Do not keep them indexed.

### Must NOT be indexed

```
https://www.vovavoyage.com/search
https://www.vovavoyage.com/search?*
https://www.vovavoyage.com/sign-in
https://www.vovavoyage.com/api/*
https://www.vovavoyage.com/_next/*
```

Also remove from index if found:

- Any **404** or soft-404 URL
- **Apex-only** duplicates: `https://vovavoyage.com/*` (should redirect to www; if indexed separately, prefer www version and remove apex duplicate)
- Old deploy / preview URLs (e.g. `*.vercel.app`)
- Query-string junk URLs (e.g. `/?utm_*`, tracking params) — keep only clean canonical URLs above
- Any page that is not in the list in section 1

### Do not manually “index” these (they are helpers, not pages)

```
https://www.vovavoyage.com/sitemap.xml
https://www.vovavoyage.com/robots.txt
https://www.vovavoyage.com/llms.txt
https://www.vovavoyage.com/favicon.ico
```

---

## 3. Cleanup checklist in Google Search Console

1. **Pages** → filter indexed URLs → remove anything not in section 1.
2. **Removals** → request temporary removal for stray URLs (search, sign-in, vercel.app, apex duplicates) if they show in search results.
3. **Sitemaps** → ensure only `https://www.vovavoyage.com/sitemap.xml` is submitted; delete old or test sitemaps.
4. **Settings → Crawling** → confirm preferred domain is **www.vovavoyage.com** if the option exists.
5. After cleanup, **request indexing** again for the 13 URLs in section 1.

---

## 4. What “delete extra” means here

- **In Google:** Remove/de-index URLs that should not appear in search. Do not leave duplicate or test URLs indexed.
- **Do not delete** site files or Vercel deployment — only clean up what Google has indexed or is trying to index.
- **Do not index** `/search` — it is a demo/mock flow (`noindex` in code).
- **Do not index** `/sign-in` — page does not exist yet.

---

## 5. Expected timing

- URL indexing requests: often a few days
- Favicon update in Google search results: often **1–4 weeks** after homepage is recrawled (Google caches favicons separately from page content)

---

## 6. Quick copy block (all indexable URLs)

```
https://www.vovavoyage.com/
https://www.vovavoyage.com/privacy-policy
https://www.vovavoyage.com/terms
https://www.vovavoyage.com/private-jet/new-york-to-miami
https://www.vovavoyage.com/private-jet/new-york-to-palm-beach
https://www.vovavoyage.com/private-jet/new-york-to-aspen
https://www.vovavoyage.com/private-jet/new-york-to-los-angeles
https://www.vovavoyage.com/private-jet/new-york-to-dallas
https://www.vovavoyage.com/private-jet/miami-to-new-york
https://www.vovavoyage.com/private-jet/miami-to-nassau
https://www.vovavoyage.com/private-jet/miami-to-aspen
https://www.vovavoyage.com/private-jet/miami-to-los-angeles
https://www.vovavoyage.com/private-jet/miami-to-chicago
```
