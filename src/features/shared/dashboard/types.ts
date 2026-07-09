import type { LucideIcon } from "lucide-react";

/**
 * Numbers every role dashboard renders as KPI tiles. Role-specific overview
 * types (admin/instructor) extend this with their own extras so the shared
 * `StatCardGrid` / `StatDef` machinery works against either without casting.
 */
export interface DashboardOverviewBase {
	totalCourses: number;
	totalStudents: number;
	totalEnrollments: number;
	totalRevenue: string;
	publishedCourses: number;
	draftCourses: number;
	activeEnrollments: number;
	completedEnrollments: number;
	pendingTransactions: number;
}

/**
 * Declarative definition of a single KPI tile, resolved against an overview
 * object of type `T`. Roles supply an array of these as config instead of
 * hand-writing each `<StatCard>` — see `StatCardGrid`.
 */
export interface StatDef<T> {
	title: string;
	/** Key on the overview whose numeric value the tile shows. */
	key: keyof T;
	icon: LucideIcon;
	/** Secondary context line, derived from the whole overview. */
	hint: (o: T) => string;
	/** Formats the animated value, e.g. `(n) => \`$${n.toLocaleString()}\``. */
	format?: (n: number) => string;
	/** When set, the tile shows a MoM trend chip + sparkline from the revenue
	 * series passed to the grid (reserved for the revenue tile). */
	revenueTrend?: boolean;
}

/** Monthly revenue point returned by the dashboard revenue endpoints. */
export interface MonthlyRevenuePoint {
	month: string;
	amount: string;
}

/** Per-course revenue breakdown point. */
export interface CourseRevenuePoint {
	courseId: number;
	courseTitle: string;
	amount: string;
}

/** Monthly new-enrollment count point. */
export interface EnrollmentTrendPoint {
	month: string;
	count: number;
}

/** Shared shape of the `revenue` query payload (admin + instructor). */
export interface DashboardRevenue {
	total: string;
	byMonth: MonthlyRevenuePoint[];
	byCourse: CourseRevenuePoint[];
}
