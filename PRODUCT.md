# Product

## Register

product

## Platform

web

## Users

Two co-equal audiences share one codebase. **Instructors** run their own teaching operation inside an organization: they build and publish courses, manage enrollments and students, answer questions, and track what they earn. **Platform admins** operate Linking Dreams itself: approving and overseeing courses and instructors, handling refunds and transactions, managing coupons, banners, and users across every organization.

Neither audience wins by default. Where the admin and instructor trees disagree, the resolution is a design decision to be made in the open, not a reflex toward one role. Most feature slices already live in `features/shared/` and are rendered by both trees — that shared surface is the norm, not an accident.

Context is a working session at a desk, often long. Users return to the same screens daily and expect them where they left them.

## Product Purpose

A control surface for a multi-tenant learning platform. It is the only place course content, enrollment, people, and money for an organization are visible and editable.

There is no single hot path. Breadth is the job: dozens of feature areas — courses, sections, lessons, resources, quizzes, enrollments, attendance, progress, Q&A, certificates, finance, refunds, transactions, coupons, categories, members, roles — each of which must be *findable* and behave the same way as its neighbors. Success is that a user can move between two feature areas they have never used together and not have to relearn the interface.

## Positioning

One platform, many institutes. Every organization runs its own courses, staff, and finance under one roof, and the dashboard makes whose data you are looking at, and what you are permitted to do with it, unambiguous at all times.

## Brand Personality

Sharp, fast, professional. A serious business tool for people who know what they are doing. Copy is direct and unpadded — labels over sentences, verbs over encouragement. The interface does not congratulate, explain itself unprompted, or decorate. Speed is part of the personality: interactions resolve immediately, and optimistic updates are preferred to spinners.

## Anti-references

- **The generic bootstrap admin template.** Identical card grids, gray-on-gray tables, stat tiles with no hierarchy. Cards are not the default answer to "how do I group this."
- **Consumer social app.** Playful illustrations, oversized rounded blobs, gamification, emoji-heavy empty states.
- **Enterprise SAP/Oracle heaviness.** Nested toolbars, gray gradients, chrome that requires training to navigate.
- **AI-generated SaaS landing aesthetic.** Gradient text, glassmorphism, hero-metric templates, purple-blue gradients, tiny uppercase tracked eyebrows above every section.

## Design Principles

**Consistency beats local optimization.** With this many feature areas, a screen designed perfectly for itself but differently from its neighbors is a net loss. Replicate the established pattern; earn deviations.

**Both roles, one system.** Design the shared view first, then let the role trees compose it. A pattern that only works for one audience is unfinished.

**Tenancy is always legible.** Which organization is active, and what the current role may do, are never something the user has to infer.

**Density with hierarchy.** Show a lot, but make the important thing findable. Dense is not the same as flat; the answer to crowding is hierarchy, not whitespace.

**The tool recedes.** Chrome stays quiet so the data reads. Color, motion, and emphasis are spent where they carry meaning — status, state change, destructive intent — and nowhere else.

## Accessibility & Inclusion

WCAG 2.1 AA is the standard. This is already the de-facto bar in `src/styles.css`, where every token pair carries its measured contrast ratio and light and dark themes are tuned independently rather than inverted — new work is held to the same standard rather than introducing an exception.
