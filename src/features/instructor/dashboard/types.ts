export interface IInstructorDashboardOverview {
	totalCourses: number;
	totalStudents: number;
	totalEnrollments: number;
	totalRevenue: string;
	publishedCourses: number;
	draftCourses: number;
	activeEnrollments: number;
	completedEnrollments: number;
	averageRating: string;
	pendingTransactions: number;
}

export interface IInstructorDashboardRevenue {
	total: string;
	byMonth: { month: string; amount: string }[];
	byCourse: { courseId: number; courseTitle: string; amount: string }[];
}

export interface IEnrollmentTrend {
	month: string;
	count: number;
}
