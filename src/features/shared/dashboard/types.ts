import type { LinkProps } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";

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

export interface StatDef<T> {
	title: string;
	key: keyof T;
	icon: LucideIcon;
	hint: (o: T) => string;
	format?: (n: number) => string;
	revenueTrend?: boolean;
	link?: Pick<LinkProps, "to" | "search">;
	linkLabel?: string;
	urgent?: boolean;
}

export interface MonthlyRevenuePoint {
	month: string;
	amount: string;
}

export interface CourseRevenuePoint {
	courseId: number;
	courseTitle: string;
	amount: string;
}

export interface EnrollmentTrendPoint {
	month: string;
	count: number;
}

export interface DashboardRevenue {
	total: string;
	byMonth: MonthlyRevenuePoint[];
	byCourse: CourseRevenuePoint[];
}
