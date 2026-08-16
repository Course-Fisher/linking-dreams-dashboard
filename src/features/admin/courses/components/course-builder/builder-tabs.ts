export const COURSE_BUILDER_TABS = [
	"basics",
	"timings",
	"details",
	"whatYouWillLearn",
	"requirements",
	"media",
	"pricing",
	"revenueSplit",
	"review",
	"curriculum",
	"liveClasses",
	"chat",
	"priceSplits",
	"insights",
	"certificateDesign",
] as const;

export type CourseBuilderTab = (typeof COURSE_BUILDER_TABS)[number];

export const DEFAULT_COURSE_BUILDER_TAB: CourseBuilderTab = "basics";
