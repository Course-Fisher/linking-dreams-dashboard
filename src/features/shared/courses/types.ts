import type {
	CourseDurationUnit,
	CourseType,
} from "#/features/shared/courses/constants";

export interface ICourse {
	id: string;
	title: string;
	slug: string;
	subtitle?: string;
	description?: string;
	thumbnail?: string;
	videoUrl?: string;
	whatYouWillLearn?: string;
	requirements?: string;
	price: number;
	discountedPrice: number;
	level?: "beginner" | "intermediate" | "advanced";
	type?: CourseType;
	isPublished: boolean;
	status: "draft" | "pending" | "reviewed" | "rejected";
	splitPercentage: string | null;
	isFree: boolean;
	isFeatured?: boolean;
	teacherId: string;
	teacher?: { id: string; name: string; email: string };
	categoryId?: number;
	category?: { id: number; slug: string; title: string; description?: string };
	resources?: string[];
	promotionalVideo?: string;
	language?: string;
	captions?: string[];
	discountStartsAt?: string | null;
	discountEndsAt?: string | null;
	hasCertificate?: boolean;
	enrollmentOpen?: boolean;
	startTime?: string;
	endTime?: string;
	startHour?: string;
	endHour?: string;
	durationValue?: number | null;
	durationUnit?: CourseDurationUnit | null;
	createdAt: string;
	updatedAt?: string;
	sectionsCount?: number;
}

export interface ISection {
	id: string;
	title: string;
	slug: string;
	description?: string;
	order: number;
	isPublished: boolean;
	isFree: boolean;
	courseId: string;
	createdAt: string;
	updatedAt: string;
	lessonsCount?: number;
}

export interface IReview {
	id: string;
	rating: number;
	comment: string;
	studentId: string;
	courseId: string;
	isPublished: boolean;
	student?: { id: string; name: string };
	course?: { id: string; title: string };
	createdAt: string;
	updatedAt: string;
}

export interface ICourseStudent {
	id: string;
	name: string;
	email: string;
	image?: string | null;
	status: string;
	enrolledAt: string;
}

export interface ICourseStudentsResponse {
	data: ICourseStudent[];
	page: number;
	limit: number;
	hasMore: boolean;
}

export interface ICourseReviewsResponse {
	data: IReview[];
	page: number;
	limit: number;
	hasMore: boolean;
}
