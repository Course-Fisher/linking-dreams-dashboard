export const COURSE_BUILDER_TABS = [
	"info",
	"details",
	"whatYouWillLearn",
	"requirements",
	"media",
	"pricing",
	"revenueSplit",
	"review",
	"curriculum",
	"liveClasses",
	"forums",
	"certificateDesign",
] as const;

export type CourseBuilderTab = (typeof COURSE_BUILDER_TABS)[number];

export const DEFAULT_COURSE_BUILDER_TAB: CourseBuilderTab = "info";
