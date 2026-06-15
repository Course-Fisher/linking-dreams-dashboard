export interface IAdminDashboardOverview {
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

export interface IAdminDashboardRevenue {
	total: string;
	byMonth: { month: string; amount: string }[];
	byCourse: { courseId: number; courseTitle: string; amount: string }[];
}
