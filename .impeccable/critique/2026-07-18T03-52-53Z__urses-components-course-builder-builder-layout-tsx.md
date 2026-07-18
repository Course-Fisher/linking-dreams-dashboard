---
target: instructor course builder
total_score: 18
p0_count: 2
p1_count: 2
timestamp: 2026-07-18T03-52-53Z
slug: urses-components-course-builder-builder-layout-tsx
---
Method: dual-agent (A: a26d7dfced065fad4 · B: afbfcac2ce800ae74)

Source-only review. No browser automation exposed and the dev server was not running, so nothing rendered was observed; every finding is traceable to a line of code.

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 2 | Completion % computed from 3 in-flight queries with no isLoading branch — renders "0% complete" while loading, then jumps |
| 2 | Match System / Real World | 2 | Nav group "Curriculum" holds one item labelled "Live classes"; "lecture" and "lesson" used interchangeably in one panel |
| 3 | User Control and Freedom | 1 | No undo on reorder, no unsaved-work guard, `replace: true` on every tab switch means Back exits the builder |
| 4 | Consistency and Standards | 2 | Six named DESIGN.md rules broken; two different active-nav treatments across sibling builders |
| 5 | Error Prevention | 2 | Publish gating is genuinely good; unpublishing a live course fires on one unguarded click |
| 6 | Recognition Rather Than Recall | 3 | Checklist is strong, but SETUP_TRACK omits 2 of 7 nav items so they render no state indicator at all |
| 7 | Flexibility and Efficiency | 2 | Alt+←/→ exists and is documented nowhere; no keyboard reorder; no bulk actions |
| 8 | Aesthetic and Minimalist Design | 2 | Card-in-card on all 7 tabs, shadows, spring pops, eyebrow labels — decoration DESIGN.md rejects by name |
| 9 | Error Recovery | 1 | `isError` is passed to exactly one ListCard in the whole courses feature; a failed fetch renders as an empty state |
| 10 | Help and Documentation | 1 | Nothing explains "Submit for review", what unpublish does to enrolled students, or why a publish toggle is disabled |
| **Total** | | **18/40** | **Poor — major UX work needed on the core flow** |

Adjudication note: Assessment A scored Consistency 1 (total 17). Raised to 2 — the rule violations are real, but the surface is internally consistent and the shared-implementation/role-wrapper pattern is clean.

## Anti-Patterns Verdict

**Does this look AI-generated? No.** This is hand-built, opinionated code with real invariants encoded in it. But it fails the *product-register* slop test in three specific places, and the tell is that all three violate this project's own committed documents rather than any generic LLM pattern:

1. **The animated nav pill** (`builder-layout.tsx:163-171`) — `motion.span` with `layoutId` and a spring slides a filled pill between nav items. Its sibling screen (`section-builder-layout.tsx:90`) does the identical job with a plain `bg-primary` class and no motion. Two sibling builders, two active-nav vocabularies.
2. **The celebratory checkmark pop** (`builder-layout.tsx:364-378`) — an AnimatePresence spring scaling a check from `scale: 0, rotate: -30` when completion hits 100%. PRODUCT.md, Brand Personality: *"The interface does not congratulate."*
3. **Modal-as-first-thought** — a section row hangs three modals off it (FormDialog, DeleteDialog, ViewDialog). Renaming a section requires a `lg:max-w-4xl` modal. There is no inline-edit path anywhere in the builder.

**Named DESIGN.md rule violations:**

| Rule | Violation |
|---|---|
| The Zero-Shadow Rule | `builder-layout.tsx:165`, `section-builder-layout.tsx:90` (`shadow-sm`); `shared/courses/components/section-item.tsx:103-104` (`hover:shadow-sm`, `shadow-lg ring-2`) |
| Don't nest a card inside a card | `builder-layout.tsx:329` returns a `<Card>`; every tab renders `ListCard`, itself a `<Card>`. All 7 tabs, both builders. |
| The One Status Vocabulary Rule | `section-item.tsx:147-148` `bg-emerald-500`/`bg-amber-500`; `lesson-item.tsx:122` `border-emerald-500/30 text-emerald-600 dark:text-emerald-400`; `builder-layout.tsx:187` `bg-amber-500/80` |
| The No-Eyebrow Rule | `builder-layout.tsx:310` — `text-[11px] font-bold uppercase tracking-widest` above each nav group |
| Don't round cards past 6px | `section-item.tsx:102` `rounded-xl` (10px) |
| Type scale | h1 at `text-lg` (18px) and nav at `text-sm` (14px) — neither is a token step |

**Deterministic scan:** `detect.mjs` exit 2, 1 finding on the target (`design-system-font-size`, `builder-layout.tsx:310`, `text-[11px]`), 2 on the wider sweep. It is primarily an HTML/CSS rule engine; on `.tsx` it fired only class-literal rules, so its silence elsewhere is not evidence of cleanliness. Notably it independently flagged the same line as the No-Eyebrow violation.

Grep evidence confirmed clean on: side-stripe borders (0), gradients/backdrop-blur (0), hardcoded hex outside styles.css (0), onClick on non-button elements (0 of 13 sites), `outline-none` without a focus-visible replacement (0 of 6 — all paired), animation durations outside 150-250ms (0), `alert`/`confirm` (0).

**Visual overlays:** none. Browser visualization was skipped — no browser automation tool exposed and the dev server was not running. No overlay exists in any browser tab.

## Overall Impression

The scaffolding here is better than the score suggests. Tab state lives in the URL behind a single canonical list, publish gating encodes real domain invariants, and the shared-implementation-plus-role-wrapper pattern is exactly what PRODUCT.md asks for. This is not a weak surface architecturally.

What drags it to 18 is that the two things a course builder must never do, it does: **it loses your work without telling you, and it cannot be operated from a keyboard.** Everything else on this list is polish by comparison.

The single biggest opportunity: make tab switching save. It collapses the P0 data-loss bug, all six Save buttons, and the dirty-guard dialog you'd otherwise have to build — into one decision.

## What's Working

1. **Tab state in the URL with a shared canonical list.** `builder-tabs.ts` is the single source for both `validateSearch` and the layout's nav keys, and `.catch(undefined)` degrades a stale `?tab=` to the default instead of a blank pane. Correct for an audience that returns to the same screens daily.
2. **The completion checklist is data-driven.** `COMPLETION_CHECKS` binds each check to a `navKey`, so every checklist row is a working jump target and `nextStep` derives from the same array. No hand-maintained duplicate to drift.
3. **Publish gating encodes real invariants.** Sections can't publish with zero lessons, lessons can't publish without content, pricing is immutable once published. Error prevention at the source, not validation after the fact.
4. **The role-wrapper pattern.** `instructor/section-item.tsx` and `admin/section-item.tsx` are byte-identical 60-line wrappers over one 262-line shared implementation, differing only in which mutations/types they import. This is PRODUCT.md's "Both roles, one system" done right.

## Priority Issues

**[P0] Unsaved form state is destroyed on tab switch, silently.**
- *What:* `AnimatePresence mode="wait"` keyed on `activeNav` (`builder-layout.tsx:507-521`) unmounts the active tab's form. No dirty tracking, no guard, no persistence. Triggered by nav click, checklist row, the "Next:" button, Alt+Arrow, and drawer selection.
- *Why it matters:* The course description is the longest-form input in the product. The affordances the UI pushes hardest are the ones that destroy it. Losing it once destroys trust in the whole builder.
- *Aggravating case:* the keydown guard (`builder-layout.tsx:255-260`) checks only `HTMLInputElement` and `HTMLTextAreaElement`. Tiptap renders a **contenteditable div**. Alt+← is word-wise cursor movement on Windows/Linux — an instructor mid-sentence in the description gets teleported to another tab and loses the draft.
- *Fix:* Guard with `e.target instanceof HTMLElement && e.target.isContentEditable` first — that one line stops the worst case. Then subscribe to `form.state.isDirty` per tab, hoist via context, and either auto-submit on navigate or show a Save/Discard/Cancel dialog. Add a persistent `.badge-warning` "Unsaved" next to dirty tab names.
- *Suggested command:* `/impeccable harden`

**[P0] Drag-and-drop reordering has no keyboard path.**
- *What:* `src/components/shared/draggable-list.tsx:31-35` registers **only** `PointerSensor`. No `KeyboardSensor`, no `sortableKeyboardCoordinates`, no `DragOverlay`, no announcements. This is the sole `DndContext` in the repo, consumed by 7 lists.
- *Why it matters:* Reordering is the only way to sequence a curriculum — no menu fallback, no order input, no move up/down. For a keyboard or screen-reader user the curriculum is **permanently frozen in creation order**. PRODUCT.md commits to WCAG 2.1 AA; this fails 2.1.1 Keyboard outright. It affects 7 lists, not one.
- *Fix:* Add `useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })` plus dnd-kit's `announcements`. Add "Move up"/"Move down" to the existing kebab menus — the cheap complete fallback, and it serves power users too. Give the lesson grip an `aria-label` (it has none).
- *Suggested command:* `/impeccable audit`

**[P1] Query failure renders as an empty state.**
- *What:* `isError` appears 3 times in the entire courses/sections/lessons surface, all in one panel. `sections.tsx` and `section-lessons-panel.tsx` pass `isLoading` and `isEmpty` but never `isError`, though `ListCard` supports it.
- *Why it matters:* A backend hiccup tells an instructor their curriculum is gone and invites them to "Build your curriculum." Worst case they start rebuilding. There is no retry affordance.
- *Fix:* Destructure `isError, refetch`; pass `isError={isError}` and an error state with `reset={refetch}`. Two lines per panel; the primitive already exists.
- *Suggested command:* `/impeccable harden`

**[P1] Six named DESIGN.md rules broken on the deepest instructor surface.**
- *What:* Zero-Shadow (4 sites), card-in-card (all 14 tab renders across both builders), One Status Vocabulary (3 sites of raw emerald/amber), No-Eyebrow, card radius >6px, off-scale type.
- *Why it matters:* PRODUCT.md's core principle is that a user moving between unfamiliar feature areas shouldn't have to relearn the interface. If the system's rules break on its most-visited surface, they aren't rules.
- *Fix:* Delete the `shadow-*` classes. Replace the wrapping `<Card>` with a bordered `div` (the tabs bring their own). Swap emerald/amber dots for `.badge-success`/`.badge-warning`. Drop `uppercase tracking-widest`, set the group label at 12px/700. `rounded-xl` → `rounded-lg`. Nav to `text-xs`, h1 to the 24px headline step.
- *Suggested command:* `/impeccable polish`

**[P2] Destructive and high-stakes actions carry generic or absent confirmation.**
- *What:* `DeleteDialog` is invoked with no `title` and no `description` (`section-item.tsx:226`, `lesson-item.tsx:191`), so it renders the default *"This will permanently delete the item and all of its data."* — "the item." It never names the section and never says how many lessons die with it, despite `item.lessonsCount` being in scope. Unpublishing a live course has no dialog at all.
- *Why it matters:* "the item" gives the user nothing to verify against — the classic wrong-row deletion. Unpublish removes a course from paying enrolled students on one click.
- *Fix:* Pass a title naming the section and a description counting its lessons. Wrap the unpublish path in an AlertDialog that names the consequence for enrolled students.
- *Suggested command:* `/impeccable clarify`

## Persona Red Flags

**Alex (impatient power user)**
- Alt+←/→ is the only shortcut and is advertised nowhere — no tooltip, no `⌥→` hint on the "Next:" button, no shortcuts sheet. If he stumbles on it, it eats his draft.
- Every tab requires an explicit Save click and there is no cross-tab save. A full course is 6 tabs × (edit → find footer Save → click). PRODUCT.md promises "optimistic updates are preferred to spinners"; this is the opposite.
- `draggable-list.tsx:63` sets `pointer-events-none opacity-60` on the **entire list** while a reorder is in flight. Dragging three sections in a row locks him out after each drop — and the optimistic write already happened, so the lockout buys nothing.
- No bulk operations: publishing 20 lessons is 20 clicks and 20 requests.
- No expand-in-place for a section's lessons; checking one lesson is a full route navigation in and back.

**Sam (keyboard + screen reader)**
- **Reordering is impossible.** No sensor, no fallback, no announcements.
- The active nav pill is a `motion.span` with `absolute inset-0 bg-primary` rendered behind the label. State is carried by a decorative sibling. `aria-current="page"` is present and correct, and is doing all the work alone.
- The incomplete-step marker is a bare `<span aria-hidden>` dot with no text alternative. Per-tab completion — the builder's primary signal — is invisible to a screen reader. Same in the section checklist popover.
- The disabled publish button is out of the tab order with no explanation; Sam cannot discover it needs a lesson first.
- Focus is never managed across tab switches. The whole panel swaps, focus stays on the nav button, no live region announces the change.
- `AnimatePresence mode="wait"` adds a 180ms window where content is absent from the a11y tree on every switch.

## Minor Observations

- `lesson-list.tsx:36-43` renders an `EmptyState` that is unreachable — `ListCard` already catches `isEmpty` upstream. Dead code, and its copy says "add your first one **below**" when the Add button is in the header above.
- `COMPLETION_CHECKS` treats `title.length > 0` as a check, but a course cannot exist without a title — that row is always green, so the progress bar starts at ~17% before the user does anything.
- `FormDialog` titles are literally `"Create"` and `"Edit"` — screen-reader-only titles that name no object.
- Long course titles: `truncate` on the h1 with no `title` attribute, so the full text is unrecoverable. Same on section rows.
- 200 lessons: `getLessonsOptions(sectionId)` is flat and non-paginated, and `DraggableList` renders all items with no virtualization.
- `Number(getItemId(item))` in `draggable-list.tsx:57` coerces IDs to numbers — if the backend ever returns a UUID, every reorder silently posts `NaN`.
- `section-builder-layout.tsx:120-122` fetches resources unfiltered and assignments filtered by type, so the resources count likely includes assignments and two checklist rows are not independent.
- The `Card` at `builder-layout.tsx:329` uses `py-0` to defeat its own padding — a sign the wrapper shouldn't be a Card.
- Two icon-only buttons in `announcements.tsx:91-102` have no `aria-label`. `search-input.tsx:34` has a placeholder but no accessible name.

## Questions to Consider

1. **Why is `SETUP_TRACK` allowed to disagree with `COMPLETION_CHECKS`?** The builder says "Ready to publish" at 100% while Outcomes and Requirements — two of six nav items, and the two things a student reads before buying — were never checked and show no indicator. Either they matter and belong in the checklist, or they don't and shouldn't be tabs.

2. **Should tab switching save instead of asking?** Every tab is an independent form against the same `PATCH /courses/:id` with no cross-tab validation. Auto-submitting on navigate would collapse the P0, all six Save buttons, and the dirty-guard dialog into one change. What is the Save button actually buying?

3. **Does "Curriculum → Live classes" reveal that the tabs model the schema rather than the author's workflow?** An author thinks outline first, polish later. The tab order is `info → details → whatYouWillLearn → requirements → media → pricing → curriculum` — the curriculum, which is 90% of the work, is dead last under a one-item group whose label doesn't match its child. Why is the default landing tab a text field instead of the outline?
