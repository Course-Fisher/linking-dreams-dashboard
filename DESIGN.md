---
name: Linking Dreams Dashboard
description: Operator console for a multi-tenant learning platform — flat, dense, pink-signalled.
colors:
  pink-100: "#FEEFF4"
  pink-200: "#F4CFDD"
  pink-300: "#DE9DB6"
  signal-pink: "#D22C83"
  pink-500: "#B5006C"
  pink-600: "#A81065"
  pink-800: "#770045"
  hot-pink: "#EC4899"
  ink: "#1C1D1F"
  ink-secondary: "#6A6F73"
  rule: "#D1D7DC"
  surface-raised: "#F7F9FA"
  surface-dark: "#2D2F31"
  paper: "#FFFFFF"
typography:
  headline:
    fontFamily: "Public Sans Variable, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Public Sans Variable, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Public Sans Variable, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "normal"
  label:
    fontFamily: "Public Sans Variable, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.625
    letterSpacing: "normal"
rounded:
  sm: "2px"
  md: "4px"
  lg: "6px"
  xl: "10px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.signal-pink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "0 8px"
    height: "28px"
    typography: "{typography.label}"
  button-primary-hover:
    backgroundColor: "{colors.pink-500}"
  button-outline:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 8px"
    height: "28px"
  button-ghost:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 8px"
    height: "28px"
  button-destructive:
    backgroundColor: "{colors.pink-100}"
    textColor: "{colors.pink-800}"
    rounded: "{rounded.md}"
    padding: "0 8px"
    height: "28px"
  card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "16px"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "2px 8px"
    height: "28px"
  badge-status:
    backgroundColor: "{colors.pink-100}"
    textColor: "{colors.pink-800}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
---

# Design System: Linking Dreams Dashboard

## 1. Overview

**Creative North Star: "The Operator's Console"**

This is built for someone who sits here all day and already knows the controls. Panels are flat, rules are one pixel, shadows are absent. Hierarchy is carried by **weight**, not by size — headings are the body sans at 700 with a slight negative tracking, never a second display face. Controls are small on purpose: the default button and input are 28px tall (`h-7`) with 12px labels, because density is the affordance when a user is scanning enrollments, transactions, and lesson trees in the same session. Nothing here is sized for a marketing screenshot.

The color system is the load-bearing idea. It is Udemy's own ramp with its **lightness steps preserved** and the hue re-taken from a pink anchor, so every step's contrast matches its Udemy equivalent within 0.2:1 — the pink at the interactive slot (`#D22C83`) lands at 4.74:1 on white against Udemy's 4.83:1. Re-hueing this way keeps the accessibility guarantees, not just the look. Dark mode is a genuine extrapolation on Udemy's dark surfaces (`#1C1D1F` page, `#2D2F31` raised), tuned independently rather than inverted, which is why the dark primary is the lighter `#EC4899` carrying near-black text at 4.78:1.

What this system rejects, in PRODUCT.md's own words: the **generic bootstrap admin template** (identical card grids, gray-on-gray tables, stat tiles with no hierarchy), the **consumer social app** (illustrated blobs, gamification, emoji empty states), **enterprise SAP/Oracle heaviness** (nested toolbars, gray gradients), and the **AI-generated SaaS landing aesthetic** (gradient text, glassmorphism, hero metrics, purple-blue gradients, tracked uppercase eyebrows). The pink is not there to be fun. It is there so that *interactive* and *not interactive* are never in question.

**Key Characteristics:**
- Flat by absolute rule — no shadow anywhere at rest; depth is a 1px `#D1D7DC` rule and a tonal surface shift
- Small, dense controls (28px default height, 12px labels at weight 700)
- One typeface, four weights; emphasis is weight and tracking, never a second family
- Near-square shape language (4px buttons, 6px cards)
- Color is signal: pink means interactive, status tints mean state, nothing means decoration
- Both themes tuned independently against measured contrast, never inverted

## 2. Colors

A monochrome console — near-black ink on white, structured by a single cool-gray rule — with one saturated pink admitted as the interactive signal and a four-hue status set admitted as state.

### Primary
- **Signal Pink** (`#D22C83`): the interactive slot. Primary buttons, focus rings, active nav, selected states, links. It clears 4.5:1 with white text, which is precisely why this step and not the brighter anchor was chosen for light-mode fills. Hover darkens toward `#B5006C` rather than fading opacity — fading toward a white page *lightens* the fill and drops the label below AA on the way.
- **Hot Pink** (`#EC4899`): the brand anchor and the **dark-mode** primary. At L=0.656 it is too light to carry white text (3.53:1), so it never fills a light-mode button; in dark mode it carries near-black text at 4.78:1.

### Secondary
- **Blush Tint** (`#FEEFF4`): the selected/active surface. Sidebar active item, accent backgrounds, hovered rows in a pink context. Always paired with Oxblood text, never with body ink.
- **Oxblood** (`#770045`): on-tint text for every blush surface. The deepest step of the ramp; the only pink allowed as a text color at body size.

### Tertiary
Four status hues, defined once and only once — in the `.badge-*` component layer, sourced from the `--*-soft` / `--*-soft-foreground` token pairs. Each pair is tuned per theme rather than reused across modes, so tints stay visible and labels clear 4.5:1 in both. Green for success, amber for pending or warning, blue for informational, red for failed or destructive. The solid `--success` was darkened from L=0.6 to L=0.5 specifically so white foreground clears AA; it was failing at ~2.8:1.

### Neutral
- **Ink** (`#1C1D1F`): all body and heading text on light; the page background on dark.
- **Ink Secondary** (`#6A6F73`): muted text — descriptions, timestamps, table meta, placeholders. Note it is a *measured* muted, not a light gray for elegance; in dark mode it is lifted to hold 4.5:1 on `#1C1D1F`.
- **Rule** (`#D1D7DC`): every border, divider, and input stroke. One value does all structural separation in light mode.
- **Raised Surface** (`#F7F9FA`): secondary buttons, muted fills, table header bands.
- **Dark Raised** (`#2D2F31`): the dark-mode card and popover surface against the `#1C1D1F` page.

### Named Rules

**The Lightness-Preserving Rule.** Any new color enters this system by taking an existing step's *lightness* and changing only hue and chroma. Lightness is what carries contrast; re-hueing at fixed lightness inherits the ramp's accessibility guarantees instead of gambling on them. Never introduce a color by eyeballing a hex.

**The Signal Rule.** Pink means interactive. If an element is pink and does nothing when clicked, the pink is wrong. Decorative pink is prohibited.

**The One Status Vocabulary Rule.** Meaning-bearing state uses the `.badge-*` classes and nothing else. Raw Tailwind pairs (`bg-green-100 dark:bg-green-900`) are forbidden for status — they were tuned per-file and some rendered invisibly. Multi-hue *category* palettes (notification type, stat tiles) may stay on the raw ramp, because their job is distinctness, not semantics.

## 3. Typography

**Display Font:** Public Sans Variable (with `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `Roboto`, `Helvetica Neue`, Arial, sans-serif)
**Body Font:** the same — there is no second family
**Label/Mono Font:** none distinct

**Character:** One neo-grotesque doing every job. Public Sans is the closest free stand-in for Udemy Sans, and the rest of the stack is Udemy's own fallback order. The `--font-heading` token exists and many components reference it, but it deliberately resolves to `--font-sans`: emphasis comes from weight, not from a display face.

### Hierarchy
- **Headline** (700, 1.5rem, ~1.2, `-0.02em`): page titles. The tightening is what makes weight read as authority rather than as shouting.
- **Title** (700, 0.875rem / 14px, ~1.4, `-0.02em`): card titles, section headers, dialog titles.
- **Body** (400, 0.75rem / 12px, 1.625): the default. Card content, table cells, descriptions. The generous 1.625 line-height is what keeps 12px readable at density.
- **Label** (700, 0.75rem / 12px, 1.625): every button label and form label. Button text at weight 700 is a large part of why this UI reads the way it does — do not soften it to 500.
- **Muted body** (400, 0.75rem, `#6A6F73`): descriptions and metadata only. Never the primary reading path.

### Named Rules

**The One Family Rule.** There is exactly one typeface. A second family is prohibited — including for code, numerals, or "editorial" accents. If something needs to stand apart, change its weight or its color.

**The No-Eyebrow Rule.** Tiny uppercase tracked labels above section headings are forbidden. Sections are introduced by their heading at weight 700, or by nothing.

**The Prose Cap.** Any genuinely long-form text (help copy, tutorial content, tiptap output) caps at 65–75ch. Table cells and dense UI are exempt — they have their own column discipline.

## 4. Elevation

**This system has no shadows.** Not "few" — none, at rest or on hover. Panels are flat: a solid 1px `#D1D7DC` rule and a surface color, never a translucent ring floated over the page. Depth is communicated three ways and no others: the 1px rule, a tonal surface step (`#FFFFFF` page → `#F7F9FA` raised, or `#1C1D1F` page → `#2D2F31` raised in dark), and overlay dimming for modal layers.

The border-over-ring choice is also a layout decision: preflight sets `box-sizing: border-box`, so a 1px border insets the content rather than growing the card, and nested containers stay on the grid.

### Named Rules

**The Zero-Shadow Rule.** `box-shadow` is prohibited on cards, panels, tables, and buttons. The only permitted uses are true floating layers — dropdown, popover, dialog, toast, tooltip — and even there it stays a functional separation cue, not a glow.

**The Tonal Depth Rule.** To raise a surface, change its background one tonal step and keep the rule. Do not reach for a shadow, a gradient, or a backdrop blur. Glassmorphism is forbidden outright.

**The Audit Test.** If a panel looks like it's floating, it's wrong. If you can see where a shadow is by squinting, delete it.

## 5. Components

### Buttons
- **Shape:** near-square (4px radius). This is the most recognisable part of the shape language — it is not a rounded pill and never becomes one.
- **Size:** default is 28px tall with 8px horizontal padding and a 12px/700 label; a full size ladder exists (`xs` 20px → `lg` 32px, plus square icon variants at 20/24/28/32px). Icons inside buttons are 14px at default.
- **Primary:** Signal Pink fill, white label. Hover **darkens** via `color-mix(in oklch, var(--primary), black 14%)`. Dark mode inverts the direction — mixing toward white 14% — because its primary is light enough to carry a near-black label and darkening would crush it.
- **Outline:** transparent fill, `--border` stroke, muted-tint hover. The workhorse for secondary actions in toolbars.
- **Ghost:** no stroke, muted hover fill. For icon actions and in-row controls.
- **Destructive:** a *tinted* button — `destructive/10` fill with destructive text, deepening to `/20` on hover. Deliberately not a solid red fill; destructive actions announce themselves without dominating a dense toolbar.
- **Focus:** border shifts to `--ring` plus a 2px `ring/30` halo. Never an outline-none with no replacement.
- **Press:** translates down 1px (`active:translate-y-px`), suppressed on menu triggers so popovers don't jump.

### Cards / Containers
- **Corner Style:** 6px — near-square, matching the panel language.
- **Background:** `--card` (white / `#2D2F31`).
- **Shadow Strategy:** none. See Elevation.
- **Border:** solid 1px `--border`.
- **Internal Padding:** driven by a `--card-spacing` variable (16px default, 12px at `size="sm"`) so header, content, and footer share one rhythm. Edge-to-edge images clip to the card radius automatically.
- **Nesting:** a card inside a card is prohibited. Use a rule, a tonal band, or nothing.

### Inputs / Fields
- **Style:** 28px tall, 4px radius, plain `--background` fill (not a tint) bounded by the solid `--input` stroke. Dark mode keeps a slight lift so the field separates from the page.
- **Focus:** border shifts to `--ring` with a 2px `ring/30` halo — the same treatment as buttons, so focus is one learnable thing.
- **Error:** `aria-invalid` drives a destructive border plus a `destructive/20` ring. Error state is attribute-driven, never a manually applied class.
- **Placeholder:** `--muted-foreground`, which is contrast-checked. Do not substitute a lighter gray.

### Navigation
- **Sidebar:** white in light mode, `#1C1D1F` in dark — the one place the two themes diverge structurally. Grouped by function (Overview, Teaching, People, Management, Finance) with lucide icons at 16px and 12px labels.
- **Active state:** blush tint background (`--sidebar-accent`) with Oxblood text (`--sidebar-accent-foreground`). Not a left stripe.
- **Hover:** the same tint at lower commitment. Focus uses the standard ring.

### Status Badges
The signature primitive. Five classes (`.badge-success`, `.badge-warning`, `.badge-info`, `.badge-danger`, `.badge-neutral`), each a soft-tint background plus its matched on-tint text, so both fill and label re-theme automatically and clear 4.5:1 in light *and* dark. This is the single definition of status color in the product. Small radius (2px), 12px text, tight padding.

## 6. Do's and Don'ts

### Do:
- **Do** derive any new color by holding an existing step's lightness and changing only hue and chroma (The Lightness-Preserving Rule). Document the resulting contrast ratio in a comment, as every existing token does.
- **Do** use `.badge-*` for every meaning-bearing status. One vocabulary, defined once.
- **Do** darken Signal Pink on hover via `color-mix` — and invert the direction in dark mode. Never fade opacity on a colored fill.
- **Do** keep controls at 28px with 12px/700 labels. Density is the affordance for an all-day operator console.
- **Do** separate surfaces with a 1px `#D1D7DC` rule or a one-step tonal shift.
- **Do** tune light and dark independently against measured contrast. Never derive dark by inverting light.
- **Do** carry emphasis with weight (400 → 700) and tracking, within the single Public Sans family.
- **Do** cap long-form prose at 65–75ch; dense tabular UI is exempt.
- **Do** give every animation a `prefers-reduced-motion: reduce` alternative — the onboarding and illustration keyframes are real motion and need real fallbacks.

### Don't:
- **Don't** ship the **generic bootstrap admin template**: identical card grids, gray-on-gray tables, stat tiles with no hierarchy. If a screen is three rows of same-sized cards, redesign it.
- **Don't** ship the **AI-generated SaaS landing aesthetic**: gradient text (`background-clip: text`), glassmorphism, the hero-metric template, purple-blue gradients, or tiny uppercase tracked eyebrows above every section. All prohibited by name.
- **Don't** drift toward the **consumer social app**: playful illustrations as decoration, oversized rounded blobs, gamification, emoji-heavy empty states.
- **Don't** reintroduce **enterprise SAP/Oracle heaviness**: nested toolbars, gray gradients, chrome that needs training.
- **Don't** add a `box-shadow` to a card, panel, table, or button. Ever. (The Zero-Shadow Rule.)
- **Don't** use `border-left` or `border-right` above 1px as a colored accent stripe on cards, list items, alerts, or nav — including for the sidebar active state, which is a tint.
- **Don't** nest a card inside a card.
- **Don't** introduce a second typeface, for any reason, including code and numerals.
- **Don't** use raw Tailwind color pairs (`bg-green-100 dark:bg-green-900`) for status. They were tuned per-file and some rendered invisibly; that is exactly what `.badge-*` replaced.
- **Don't** use pink decoratively. If it isn't interactive, it isn't pink.
- **Don't** fill a light-mode button with `#EC4899` — it carries white text at 3.53:1 and fails AA. That step is the brand anchor and the dark-mode primary only.
- **Don't** round buttons past 4px or cards past 6px. The near-square shape is the identity.
- **Don't** lighten `--muted-foreground` "for elegance". It sits at a measured 4.5:1 in both themes and that is the floor, not a starting point.
