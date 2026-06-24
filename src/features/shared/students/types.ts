export interface IStudent {
	id: string;
	name: string;
	email: string;
	bio?: string;
	avatar?: string;
	isBlocked?: boolean;
	createdAt?: string;
}

export interface IStudentDetailUser {
	id: string;
	name: string;
	email: string;
	image: string | null;
	createdAt: string;
}

export interface IStudentAnalytics {
	totalEnrollments: number;
	activeEnrollments: number;
	completedEnrollments: number;
	cancelledEnrollments: number;
	/** numeric string, e.g. "1234.00" */
	totalSpent: string;
	lessonsCompleted: number;
	totalWatchedSeconds: number;
	reviewsGiven: number;
	averageRatingGiven: number | null;
	lastActiveAt: string | null;
}

export interface IStudentCourseProgress {
	courseId: number;
	courseTitle: string;
	status: string;
	enrolledAt: string;
	completedAt: string | null;
	pricePaid: string | null;
	lessonsCompleted: number;
	totalLessons: number;
	progressPercent: number;
}

export interface IStudentDetail {
	student: IStudentDetailUser;
	analytics: IStudentAnalytics;
	courses: IStudentCourseProgress[];
}

export type StudentActivityType =
	| "enrollment"
	| "lesson_completed"
	| "lesson_watched"
	| "review"
	| "transaction";

export interface IStudentActivityItem {
	type: StudentActivityType;
	at: string;
	courseId: number;
	courseTitle: string;
	// enrollment / transaction
	status?: string;
	// progress
	lessonId?: number;
	lessonTitle?: string;
	watchedSeconds?: number;
	// review
	rating?: number;
	comment?: string | null;
	// transaction
	amount?: string;
}

export interface IStudentActivityResponse {
	data: IStudentActivityItem[];
}
