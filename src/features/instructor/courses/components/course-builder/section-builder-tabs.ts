/**
 * Canonical list of section-builder tab keys, shared by the section-detail
 * route (`validateSearch` for the `?tab=…` URL param) and the section builder
 * layout (nav + active-tab state). One source of truth keeps the route schema
 * and the layout's nav keys from drifting apart.
 */
export const SECTION_BUILDER_TABS = [
	"lessons",
	"assignments",
	"resources",
	"announcements",
	"students",
] as const;

export type SectionBuilderTab = (typeof SECTION_BUILDER_TABS)[number];

export const DEFAULT_SECTION_BUILDER_TAB: SectionBuilderTab = "lessons";
