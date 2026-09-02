import type { ICourse } from "#/features/instructor/courses/types";
import type { ModuleStatus } from "#/features/shared/course-modules/types";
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

export interface IInstructorClass {
	id: string;
	courseId: string;
	courseTitle: string;
	title: string;
	status: ModuleStatus;
	isPublished: boolean;
	joinClassUrl?: string | null;
	recordedClassUrl?: string | null;
	liveStartedAt?: string | null;
	liveEndedAt?: string | null;
	cancellationReason?: string | null;
	attendanceMarked: number;
}

export interface ITeachingToday {
	live: IInstructorClass[];
	today: IInstructorClass[];
	upcoming: IInstructorClass[];
	serverTime: string;
}

export interface IInstructorActionItems {
	ungradedSubmissions: number;
	openQueries: number;
	unansweredQuestions: number;
	pendingTransactions: number;
	unpublishedCourses: number;
	classesMissingLink: number;
}

export interface IInstructorClassesParams extends Record<string, unknown> {
	status?: string;
	courseId?: string;
	page?: number;
	limit?: number;
}

export interface IInstructorClassesPage {
	data: IInstructorClass[];
	meta: {
		page: number;
		limit: number;
		total: number;
		totalPages: number;
	};
}

export interface IInstructorHome {
	overview: IInstructorDashboardOverview;
	revenue: IInstructorDashboardRevenue;
	enrollmentTrend: IEnrollmentTrend[];
	teaching: ITeachingToday;
	actionItems: IInstructorActionItems;
	courses: ICourse[];
}
