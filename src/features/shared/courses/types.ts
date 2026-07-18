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
	type?: "online" | "offline" | "private";
	isPublished: boolean;
	status: "draft" | "pending" | "reviewed";
	splitPercentage: string | null;
	isFree: boolean;
	isFeatured?: boolean;
	teacherId: string;
	teacher?: { id: string; name: string; email: string };
	categoryId?: number;
	category?: { id: number; slug: string; title: string; description?: string };
	resources?: string[];
	promotionalVideo?: string;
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

export type ResourceType =
	| "text"
	| "image"
	| "video"
	| "pdf"
	| "link"
	| "assignment";

export interface IResourceFile {
	id: string;
	url: string;
	cloudinaryPublicId: string | null;
}

export interface IResourceSubmission {
	id: string;
	resourceId: string;
	studentId: string;
	status: "submitted" | "graded";
	score: string | null;
	gradedAt: string | null;
	gradedById: string | null;
	metadata?: Record<string, unknown>;
	submittedAt: string;
	files: IResourceFile[];
	student?: { id: string; name: string; email: string };
}

export interface IResource {
	id: string;
	courseId: string;
	sectionId?: string | number | null;
	lessonId?: string | number | null;
	scope?: "course" | "section" | "lesson" | "student";
	studentId?: string;
	/** The currently-targeted students for a student-scoped resource. Populated
	 * by staff reads — used to prefill the multi-student picker when editing. */
	recipientIds?: string[];
	type: ResourceType;
	title: string;
	url?: string;
	description?: string;
	metadata?: Record<string, unknown>;
	files: IResourceFile[];
	order: number;
	isFree: boolean;
	createdAt: string;
	updatedAt: string;
}

/**
 * A student on a course's roster, as returned by
 * `GET /courses/:courseId/students[?sectionId=]`. `status`/`enrolledAt` come
 * from the underlying enrollment.
 */
export interface ICourseStudent {
	id: string;
	name: string;
	email: string;
	image?: string | null;
	status: string;
	enrolledAt: string;
}

/** Page-based response of `GET /courses/:courseId/students`. */
export interface ICourseStudentsResponse {
	data: ICourseStudent[];
	page: number;
	limit: number;
	hasMore: boolean;
}
