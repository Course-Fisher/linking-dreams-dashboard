import type { Persona } from "#/lib/persona";

export const courseStudentsKeys = {
	all: ["course-students"] as const,
	list: (courseId: string, params?: Record<string, unknown>) =>
		[...courseStudentsKeys.all, courseId, params] as const,
};

export const courseReviewsKeys = {
	all: ["course-reviews"] as const,
	list: (courseId: string, params?: Record<string, unknown>) =>
		[...courseReviewsKeys.all, courseId, params] as const,
};

export const courseScheduleKeys = {
	all: ["course-schedule"] as const,
	detail: (persona: Persona, courseId: string) =>
		[...courseScheduleKeys.all, persona, courseId] as const,
};

export const COURSE_TYPES = [
	"online",
	"offline",
	"private",
	"blended",
	"video",
	"physical",
] as const;

export type CourseType = (typeof COURSE_TYPES)[number];

export const COURSE_TYPE_LABEL: Record<CourseType, string> = {
	online: "Online",
	offline: "In person",
	private: "Private",
	blended: "Blended",
	video: "Video",
	physical: "Physical",
};

export const COURSE_TYPE_OPTIONS = [
	{ label: "Blended", value: "blended" },
	{ label: "Online", value: "online" },
	{ label: "Video", value: "video" },
	{ label: "Physical", value: "physical" },
] as const;

export const COURSE_DURATION_UNITS = [
	"hours",
	"days",
	"weeks",
	"months",
] as const;

export type CourseDurationUnit = (typeof COURSE_DURATION_UNITS)[number];

export const COURSE_DURATION_UNIT_OPTIONS = [
	{ label: "Working hours", value: "hours" },
	{ label: "Days", value: "days" },
	{ label: "Weeks", value: "weeks" },
	{ label: "Months", value: "months" },
] as const;

export function formatCourseDuration(
	value: number | null | undefined,
	unit: CourseDurationUnit | null | undefined,
): string | null {
	if (!value || !unit) return null;
	const plural = unit === "hours" ? "working hours" : unit;
	const singular = plural.slice(0, -1);
	return `${value} ${value === 1 ? singular : plural}`;
}
