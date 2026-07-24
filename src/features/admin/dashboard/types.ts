import {
	type DashboardOverviewBase,
	type DashboardRevenue,
	EMPTY_DASHBOARD_OVERVIEW,
} from "#/features/shared/dashboard";

export interface IAdminDashboardOverview extends DashboardOverviewBase {
	pendingVerificationTransactions: number;
	pendingInstructorApplications: number;
	pendingRefunds: number;
	pendingCourseReviews: number;
}

export const EMPTY_ADMIN_OVERVIEW: IAdminDashboardOverview = {
	...EMPTY_DASHBOARD_OVERVIEW,
	pendingVerificationTransactions: 0,
	pendingInstructorApplications: 0,
	pendingRefunds: 0,
	pendingCourseReviews: 0,
};

export type IAdminDashboardRevenue = DashboardRevenue;
