export interface IStudentProgress {
	enrollmentId: number;
	student: {
		id: string;
		name: string;
		email: string;
		image: string | null;
	};
	status: string;
	enrolledAt: string;
	completedAt: string | null;
	totalLessons: number;
	completedLessons: number;
	progressPercent: number;
	lastActivityAt: string | null;
}

export interface ICourseProgressOverview {
	courseId: number;
	totalLessons: number;
	totalStudents: number;
	students: IStudentProgress[];
}
