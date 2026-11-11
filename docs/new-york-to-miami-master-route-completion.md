# New York → Miami master route — completion

The New York → Miami master route page is approved.

## Final mobile fixes (completed)

### 1. iPhone input zoom

On mobile/tablet widths up to 768px, route form inputs and selects now render at **16px** effective font size. This prevents iOS Safari from zooming when tapping From, To, Date, and other form fields.

**Cause:** The Astro base stylesheet (`/_astro/Layout.Dm7qU3U6.css`) loads after `globals.css` and was setting form inputs to 15px.

**Fix:** Higher-specificity rules in `app/globals.css` at `max-width: 768px` using `.page-hero .pjr-form` and `#quote-form`.

### 2. Miami airport table on mobile

The **Which Miami-area airport should you choose?** section no longer requires horizontal scrolling on mobile. Both destination area and airport code are visible immediately at ≤600px.

**Fix:** Added `route-airport-choice-table` class in `components/RoutePageTemplate.tsx` with responsive rules in `app/globals.css` (removed fixed min-width, fixed column percentages, no wrapper overflow on mobile).

## Final check

| Check | Result |
| --- | --- |
| Mobile inputs | **PASS** — verified 16px at 390px, 430px, 768px |
| Airport table | **PASS** — both columns visible at 390px and 430px, no page-level horizontal scroll |
| Desktop regression | **PASS** — airport choice table keeps desktop layout above 600px; hero unchanged |

## Master template status

**READY TO DUPLICATE**

## Files changed (final mobile pass)

- `app/globals.css` — 16px form inputs on mobile; responsive airport choice table
- `components/RoutePageTemplate.tsx` — `route-airport-choice-table` class on airport choice table

## Notes

- Hero image was not modified in this pass.
- No redesign was applied; changes are scoped CSS/template class only.
