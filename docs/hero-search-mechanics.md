# Vova Voyage — Hero Search Mechanics

This document describes how the **homepage hero search bar** works today. Use it as context when discussing UX, copy, or implementation changes.

---

## Overview

The hero search is a **two-step flow** inside a single pill-shaped search bar on the homepage (`/`).

| Step | Purpose |
|------|---------|
| **Step 1** | Trip details: route, date, passengers |
| **Step 2** | Departure time (regular or flexible) |

**Trip type:** **One-way only.** Round-trip, return dates, and return times were removed from the hero flow. All searches are treated as one-way.

**Main component:** `components/HeroFlightSearchShell.tsx`  
**State & helpers:** `lib/search/hero-jet-search.ts`  
**Styles:** `app/hero-search.css`

---

## Step 1 — Trip details

The search bar shows four expanded segments plus a continue button:

```
[ From ] [ To ] [ When ] [ Who ] [ → Continue ]
```

### From / To (airports)

- Always **expanded** (inline text inputs, not collapsed chips).
- User types city or airport name; after 2+ characters, an autocomplete dropdown appears.
- Selecting a result resolves to a structured `AirportSelection` (IATA, city, etc.).
- **Validation errors** show as a **red outline** on the segment only — no error text under the field.

### When (departure date)

- Clicking opens a **floating calendar panel** anchored above the search bar (`HeroFloatingPanelPortal`).
- Single month view; user picks **one departure date**.
- Past dates are disabled.
- Panel has a **fixed height (392px)** so layout does not jump when selecting a date.
- Calendar **closes automatically** after a date is picked.
- Click outside the bar/panel closes the panel.
- Display format in the segment: short date, e.g. `Oct 20`. Placeholder: `Add dates`.

### Who (passengers)

- Clicking opens a small inline stepper panel (not a portal).
- Range: **1–20** passengers.
- Display: `1 passenger` or `N passengers`.

### Continue button

- Blue circle with white arrow icon (right).
- Runs **Step 1 validation**. If anything is missing/invalid, affected segments get a red outline and the user stays on Step 1.
- On success → transitions to **Step 2**.

### Step 1 validation rules

- Origin and destination required (must be selected from list or marked unresolved).
- Origin ≠ destination.
- Departure date required; cannot be in the past.
- Passengers required (1–20).

---

## Step 2 — Departure time

The search bar collapses to a simpler layout:

```
[ ← Back ] [ Departure ] [ 🔍 Search ]
```

- **Back** returns to Step 1 (trip details preserved).
- **Departure** opens the time picker.
- **Search** is styled as an active blue circle with search icon but is **currently disabled** (`disabled` + `aria-disabled="true"`). The handler exists but the button does not submit yet.

### Departure time modal

Time selection uses a **centered modal** (`HeroModalPortal`), not a floating panel:

- Dimmed backdrop over the page.
- Page scroll is **not locked** (scrollbar stays visible; no layout jump from scroll lock).
- Close via X button, backdrop click, or **Escape**.
- Modal title: `Departure time`.

### Time picker sections (`HeroTimePicker`)

Inside the modal, four logical sections:

#### 1. Timezone (read-only)

Shows local context for the **origin city**, e.g.:

`GMT+2 · Miami (UTC+2)`

Timezone is **not shown** in the search bar segment after selection — only the time (or time range).

#### 2. Time type — Regular vs Flexible

Two tabs:

| Mode | Behavior |
|------|----------|
| **Regular** | User picks one exact time from a grid. Modal closes on selection. Segment shows e.g. `10:00 AM`. |
| **Flexible** | User first picks a flexibility window, then a preferred time. Segment shows a **range**, e.g. `9:00 AM – 11:00 AM`. |

#### 3. Regular mode — time grid

- 30-minute slots from **6:00 AM to 10:00 PM** (33 options).
- If departure date is **today**, past times are filtered out (rounded up to next 30-min slot).
- Clicking a time selects it, sets mode to `regular`, clears flex, closes modal.

#### 4. Flexible mode — flexibility + preferred time

**Flexibility chips** (must pick one before times unlock):

- `±30 min`
- `±1 hour`
- `±2 hours`

Until a chip is selected:

- Time grid is **disabled**.
- Hint text: *"Choose flexibility first, then pick a time."*

After flex is selected:

- User picks a **preferred time** from the same grid.
- Range is computed as `preferred ± flex` (clamped to 6:00 AM–10:00 PM).
- Modal closes on preferred time selection.
- Segment updates live when switching flex chips (even before re-picking time, if a preferred time already exists).
- Switching **Flexible → Regular** keeps the preferred time as an exact time.

**Flexible preview** inside modal (below grid): shows computed range, e.g. `9:00 AM – 11:00 AM`.

### Step 2 validation

- Departure time (`outboundTime`) is required.
- Errors = red outline on the Departure segment only.

---

## Error UX (both steps)

- Invalid segments get class `has-error` → **red border/outline**.
- **No inline error messages** in the hero bar (by design).
- Error clears when the user fixes that field.

---

## State & persistence

### In-memory state (`HeroJetSearchState`)

Key fields:

```ts
{
  tripType: "one-way",           // always one-way in hero UI
  origin, originDisplay,
  destination, destinationDisplay,
  departureDate,                // ISO yyyy-mm-dd
  passengers,                   // number 1–20
  outboundTime,                 // "HH:mm" 24h, e.g. "10:00"
  outboundTimeMode,             // "regular" | "flexible"
  outboundFlexMinutes,          // 0 | 30 | 60 | 120
}
```

Legacy return/round-trip fields still exist in the type for compatibility but are unused/cleared in the hero flow.

### Session storage draft

- Key: `vova-hero-jet-search-draft`
- Saves **form + current step** on every change.
- Restored on page reload.
- Loaded drafts are **normalized to one-way** (return fields cleared).
- Cleared when a successful search navigation happens.

---

## UI primitives

| UI | Component | Used for |
|----|-----------|----------|
| Floating panel | `HeroFloatingPanelPortal` | Date calendar (step 1) |
| Centered modal | `HeroModalPortal` | Departure time (step 2) |
| Calendar | `HeroDateCalendar` | Single-month date picker |
| Time picker | `HeroTimePicker` | Regular/flexible time selection |

Click-outside closes open panels/modals except when clicking inside `[data-hero-floating-panel]` or `[data-hero-modal]`.

---

## Search submission (when enabled)

Flow in `handleSearch()`:

1. Validate step 2 (departure time present).
2. Build payload via `buildHeroSearchPayload()` — includes time, mode, flex window.
3. Validate full criteria via `validateSearchForm()`.
4. Track analytics (`trackSearchStarted`).
5. Clear session draft.
6. Navigate to `/search?from=…&to=…&departure=…&passengers=…`

**Note:** Departure time is **not** currently passed in the URL query string. It lives in the built payload / console log only. URL builder: `lib/search/params.ts`.

---

## Search results page (`/search`)

The `/search` route shows **mock hotel results** (Paris placeholder) while jet search UX is being built. Site header/footer are hidden on this route.

**URL params today:** `from`, `to`, `departure`, `passengers` (e.g. `/search?from=TEB&to=OPF&departure=2026-10-20&passengers=4`). Time is not in the URL yet.

**Results area:** static mock cards (`lib/search/mock-hotels-paris.ts`). Unrelated to the jet search bar — only the top bar is in scope for the redesign below.

---

## Search page bar — current state (what we dislike)

**Component:** `components/search/SearchPageBar.tsx`  
**Styles:** `app/search-layout.css` (classes like `search-page-bar-airbnb`, `airbnb-search-pill`)

### Collapsed bar (default)

Centered pill ~**398×48px** in a white top bar, next to the Vova logo:

```
[ Homes in Paris | Oct 21 – 25 | 2 guests | 🔍 ]
```

- **Airbnb/hotel styling** — segmented pill with vertical dividers, gray hover states, small blue search circle.
- **Wrong content** — shows Paris hotel mock copy (`PARIS_SEARCH_BAR` from `mock-hotels-paris.ts`), **not** the active jet search from URL params (TEB → OPF, Oct 20, 4 passengers).
- **Misleading labels** — “Homes in Paris”, “2 guests” (hotel language).

### Expanded bar (on click)

Clicking any segment **replaces the pill inline** with `JetSearchFormWrapper` → legacy `JetSearchForm`:

- Vertical card layout (“Where do you want to fly?”)
- **Old form** — radio One way / Round trip, native date `<input>`, passengers `<select>`, text submit button
- **Not the homepage hero search** — completely different UI, validation, calendar, and time flow
- Expands **in the header flow** (pushes layout), not a modal
- Does **not** include Step 2 (departure time) at all

### Why this fails

| Issue | Detail |
|-------|--------|
| Visual mismatch | Airbnb/hotel pill vs homepage hero white bar |
| Wrong form | Legacy `JetSearchForm` instead of `HeroFlightSearchShell` |
| Wrong data | Mock Paris strings instead of URL/search state |
| Wrong interaction | Inline expand vs homepage floating panel + modal |
| Too busy when open | Full legacy form card in the header |

---

## Search page bar — redesign direction (target)

**Goal:** Keep the **same design language as the homepage hero search**, adapted for the results page — **minimal when closed**, **homepage-identical when editing**.

This is a **design brief for discussion**, not yet implemented.

### Collapsed state (summary pill)

A **compact version of the homepage search bar** — same white pill, same typography/icons, same segment feel — but **shorter** because the user already searched.

**Suggested segments (jet copy, from URL/state):**

```
[ TEB → OPF | Oct 20 | 4 passengers | 🔍 ]
```

Or even more minimal (single line clickable area):

```
[ TEB → OPF · Oct 20 · 4 pax ]
```

**Design rules:**

- Reuse homepage tokens from `app/hero-search.css` (segment labels, icons, pill shadow, blue circle search/continue button style).
- **Smaller than homepage** — lower height (~48–56px vs homepage ~71px), tighter padding, possibly hide segment labels and show values only.
- **Read-only summary** — entire pill is one click target (or each segment opens the editor — TBD).
- **No hotel/Airbnb styling** — remove `airbnb-search-*` look entirely.
- **Reflect live search** — read `from` / `to` / `departure` / `passengers` from URL (and later time from state/URL). No mock “Homes in Paris”.
- Optional: show departure time in summary once available, e.g. `Oct 20 · 10:00 AM`.

**Layout on `/search`:**

- Logo left (keep current compact VV mark + link home).
- Summary pill **centered** in top bar (same grid idea as now, better styling).
- Light `#f5f7f9` page background stays; bar can stay white with subtle bottom border.

### Open state (editing search)

**Preferred:** open a **centered modal** (reuse `HeroModalPortal` pattern from homepage Step 2), **not** inline expansion in the header.

**Modal contents:** the **same two-step flow** as homepage:

1. **Step 1** — From, To, When, Who + Continue (identical to `HeroFlightSearchShell` step 1)
2. **Step 2** — Departure time (Regular/Flexible) + Search button

**Modal behavior:**

- Dimmed backdrop; page scroll **not** locked (match homepage time modal).
- Close: X, backdrop, Escape.
- On successful search → update URL, close modal, refresh results (future).
- Modal width: slightly wider than homepage bar if needed (~720–857px max), but **same internal segment layout and CSS** — not a separate form.

**Implementation direction (when built):**

- Reuse `HeroFlightSearchShell` with a `variant="search-page"` or extract shared shell; **do not** use `JetSearchForm` / `JetSearchFormWrapper` on this page.
- Pre-fill from URL params on open.
- Collapsed pill is a separate lightweight component that only displays formatted labels.

### What to keep from homepage

| Element | Keep? |
|---------|-------|
| White pill bar + segment dividers | Yes |
| Pin / calendar / guests icons | Yes |
| Floating calendar panel (step 1 dates) | Yes |
| Centered time modal (step 2) | Yes |
| Regular / Flexible time picker | Yes |
| Red outline errors (no text) | Yes |
| Blue circle continue/search buttons | Yes |
| One-way only | Yes |
| Always-expanded From/To inputs in step 1 | Yes |

### What to change vs homepage

| Element | Search page adjustment |
|---------|------------------------|
| Default visibility | Collapsed summary pill, not full bar |
| Bar height | Smaller / tighter |
| Open interaction | Modal wrapper around full hero flow |
| Copy | Jet labels (route, date, passengers) not hotels |
| Data source | URL params + shared search state, not mock Paris |
| Background | Light gray page, white bar (not hero image) |

### What to remove

- `airbnb-search-pill` and all Airbnb/hotel segment styles
- `PARIS_SEARCH_BAR` mock strings in the bar (hotels mock can stay for result cards until jet results exist)
- Inline `JetSearchFormWrapper` expand in header
- Round trip UI on this page (align with homepage one-way)

### Open questions (for ChatGPT / design back-and-forth)

1. **Collapsed click target** — whole pill vs individual segments (route / date / pax)?
2. **Step 2 in modal** — always show both steps, or skip to step 1 only for quick edits?
3. **Search button on `/search`** — enable here even while homepage hero search button stays disabled?
4. **Time in collapsed summary** — show range (`9:00 AM – 11:00 AM`) or hide until user re-opens?
5. **Mobile** — full-width pill below logo; modal goes full-screen on small breakpoints?

### Files involved (when implementing)

| File | Action |
|------|--------|
| `components/search/SearchPageBar.tsx` | Rewrite: collapsed summary + modal trigger |
| `components/HeroFlightSearchShell.tsx` | Reuse or add search-page variant / prefill props |
| `app/hero-search.css` | Reuse; add optional `.hero-flight-search--compact` modifiers |
| `app/search-layout.css` | Remove Airbnb styles; minimal bar layout only |
| `lib/search/params.ts` | Parse URL → prefill hero state |
| `lib/search/mock-hotels-paris.ts` | Stop using `PARIS_SEARCH_BAR` for the bar |

---

## What is NOT in the hero search

- Round-trip toggle
- Return date
- Return / outbound time split (only **Departure**)
- GMT/timezone in the segment label after time is chosen
- Enabled search button (intentionally disabled for now)
- Error text strings visible in the UI

---

## Other search entry points (outside hero)

These still support round-trip in code but are separate from the hero bar:

- `components/JetSearchForm.tsx` — legacy/alternate form
- `components/QuoteForm.tsx` — quote request flow

---

## File map (quick reference)

| File | Role |
|------|------|
| `components/HeroFlightSearchShell.tsx` | Main 2-step shell, segments, navigation |
| `components/HeroDateCalendar.tsx` | Departure date calendar |
| `components/HeroTimePicker.tsx` | Regular/flexible time UI |
| `components/HeroModalPortal.tsx` | Centered modal (step 2) |
| `components/HeroFloatingPanelPortal.tsx` | Floating panel (step 1 dates) |
| `lib/search/hero-jet-search.ts` | State shape, validation, time helpers, labels |
| `lib/search/hero-jet-search-storage.ts` | sessionStorage draft |
| `lib/search/validate-criteria.ts` | Shared airport/date/passenger validation |
| `lib/search/params.ts` | URL build/parse for `/search` |
| `app/hero-search.css` | All hero search + modal + calendar styles |
| `components/search/SearchPageBar.tsx` | Search results top bar (needs redesign) |
| `app/search-layout.css` | Search page layout + current Airbnb bar styles |

---

## User flow summary (happy path)

1. Enter **From** and **To** airports.
2. Pick **departure date** in calendar → panel closes.
3. Set **passengers**.
4. Click **Continue** → Step 2.
5. Click **Departure** → modal opens.
6. Choose **Regular** or **Flexible**.
   - Regular: pick exact time → modal closes → segment shows `7:30 AM`.
   - Flexible: pick ±window → pick preferred time → modal closes → segment shows `9:00 AM – 11:00 AM`.
7. (Future) Click **Search** → `/search` with route/date/passengers.

---

*Last updated: one-way hero search, disabled homepage search button, and search-page bar redesign brief.*
