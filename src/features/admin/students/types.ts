export interface IStudent {
	id: string;
	name: string;
	email: string;
	bio?: string;
	avatar?: string;
	banned?: boolean | null;
	banReason?: string | null;
	banExpires?: string | null;
	createdAt?: string;
}

export interface IStudentDetailUser {
	id: string;
	name: string;
	email: string;
	image: string | null;
	createdAt: string;
	banned?: boolean | null;
	banReason?: string | null;
	banExpires?: string | null;
}

export interface IStudentAnalytics {
	totalEnrollments: number;
	activeEnrollments: number;
	completedEnrollments: number;
	cancelledEnrollments: number;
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
	status?: string;
	lessonId?: number;
	lessonTitle?: string;
	watchedSeconds?: number;
	rating?: number;
	comment?: string | null;
	amount?: string;
}

export interface IStudentActivityResponse {
	data: IStudentActivityItem[];
}
