import type { DashboardOverviewBase } from "./types";

/** Time-of-day greeting. Injectable clock keeps it testable. */
export function greeting(now: Date = new Date()): string {
	const h = now.getHours();
	if (h < 12) return "Good morning";
	if (h < 18) return "Good afternoon";
	return "Good evening";
}

/** First name from a full name, for the greeting line. */
export function firstNameOf(name: string | undefined | null): string {
	return name?.trim().split(/\s+/)[0] ?? "";
}

/** Zeroed base overview — the fallback both dashboards render before/without
 * data. Roles spread this and add their own extras (e.g. `averageRating`). */
export const EMPTY_DASHBOARD_OVERVIEW: DashboardOverviewBase = {
	totalCourses: 0,
	totalStudents: 0,
	totalEnrollments: 0,
	totalRevenue: "0",
	publishedCourses: 0,
	draftCourses: 0,
	activeEnrollments: 0,
	completedEnrollments: 0,
	pendingTransactions: 0,
};
