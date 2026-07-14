export const SECTION_BUILDER_TABS = [
	"lessons",
	"assignments",
	"resources",
	"announcements",
	"students",
] as const;

export type SectionBuilderTab = (typeof SECTION_BUILDER_TABS)[number];

export const DEFAULT_SECTION_BUILDER_TAB: SectionBuilderTab = "lessons";
