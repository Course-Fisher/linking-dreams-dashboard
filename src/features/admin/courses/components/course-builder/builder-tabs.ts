/**
 * Canonical list of course-builder tab keys, shared by the edit route
 * (`validateSearch` for the `?tab=…` URL param) and the builder layout (nav +
 * active-tab state). Keeping it in one place stops the route's search schema
 * and the layout's nav keys from drifting apart. Order here is the sequential
 * order used by prev/next navigation.
 */
export const COURSE_BUILDER_TABS = [
	"basics",
	"details",
	"whatYouWillLearn",
	"requirements",
	"media",
	"pricing",
	"extras",
	"curriculum",
] as const;

export type CourseBuilderTab = (typeof COURSE_BUILDER_TABS)[number];

export const DEFAULT_COURSE_BUILDER_TAB: CourseBuilderTab = "basics";
