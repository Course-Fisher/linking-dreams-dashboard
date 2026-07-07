import type {
	DashboardOverviewBase,
	DashboardRevenue,
	EnrollmentTrendPoint,
} from "#/features/shared/dashboard";

export interface IInstructorDashboardOverview extends DashboardOverviewBase {
	averageRating: string;
}

export type IInstructorDashboardRevenue = DashboardRevenue;

export type IEnrollmentTrend = EnrollmentTrendPoint;
