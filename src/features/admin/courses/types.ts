import type {
	CourseDurationUnit,
	CourseType,
} from "#/features/shared/courses/constants";

export type CourseLabelOverride =
	| "best_seller"
	| "hot_new"
	| "value_for_money"
	| "none";

export interface ICourse {
	id: string;
	title: string;
	slug: string;
	subtitle?: string;
	description?: string;
	whatYouWillLearn?: string;
	requirements?: string;
	thumbnail?: string;
	videoUrl?: string;
	price: number;
	discountedPrice: number;
	level?: "beginner" | "intermediate" | "advanced";
	type?: CourseType;
	isPublished: boolean;
	status: "draft" | "pending" | "reviewed" | "rejected";
	splitPercentage: string | null;
	isFree: boolean;
	isFeatured?: boolean;
	isValueForMoney?: boolean;
	labelOverride?: CourseLabelOverride | null;
	totalSeats?: number | null;
	isHiddenFromApp?: boolean;
	includes?: string[];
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
	defaultLocation?: string | null;
	defaultReportingTime?: string | null;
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
	isAdminCreated?: boolean | null;
}

export interface ILesson {
	id: string;
	title: string;
	slug: string;
	description?: string;
	type: "video" | "article";
	content?: string;
	videoUrl?: string;
	videoDuration?: number;
	order: number;
	isFreePreview: boolean;
	isPublished: boolean;
	sectionId: string;
	createdAt: string;
	updatedAt: string;
	isAdminCreated?: boolean | null;
}

export type { IAnnouncement } from "#/features/shared/announcements/types";
export type {
	IAssignment,
	IAssignmentSubmission,
} from "#/features/shared/assignments/types";
export type { ICourseStudent } from "#/features/shared/courses/types";
export type {
	IResource,
	IResourceFile,
	ResourceType,
} from "#/features/shared/resources/types";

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

export interface IWishlist {
	id: string;
	studentId: string;
	courseId: string;
	student?: { id: string; name: string; email: string };
	course?: { id: string; title: string; price: number };
	createdAt: string;
}
