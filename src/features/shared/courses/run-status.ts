export const COURSE_RUN_STATUSES = ["upcoming", "live", "completed"] as const;
export type CourseRunStatus = (typeof COURSE_RUN_STATUSES)[number];

export const RUN_STATUS_LABEL: Record<CourseRunStatus, string> = {
	upcoming: "Upcoming",
	live: "Live",
	completed: "Completed",
};

export function courseRunStatus(
	course: { startTime?: string | null; endTime?: string | null },
	now: Date = new Date(),
): CourseRunStatus {
	const start = course.startTime ? new Date(course.startTime) : null;
	const end = course.endTime ? new Date(course.endTime) : null;
	if (end && end < now) return "completed";
	if (start && start <= now) return "live";
	return "upcoming";
}
