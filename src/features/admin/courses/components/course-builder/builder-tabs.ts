export const COURSE_BUILDER_TABS = [
	"basics",
	"whatYouWillLearn",
	"requirements",
	"metadata",
	"media",
	"pricing",
	"curriculum",
] as const;

export type CourseBuilderTab = (typeof COURSE_BUILDER_TABS)[number];

export const DEFAULT_COURSE_BUILDER_TAB: CourseBuilderTab = "basics";
