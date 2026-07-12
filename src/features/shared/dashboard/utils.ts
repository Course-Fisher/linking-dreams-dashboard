import type { DashboardOverviewBase } from "./types";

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
