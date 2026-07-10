export interface ICourse {
	id: string;
	title: string;
	slug: string;
	subtitle?: string | null;
	description?: string;
	whatYouWillLearn?: string;
	requirements?: string;
	thumbnail?: string;
	videoUrl?: string;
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
	language?: string;
	captions?: string[];
	discountEndsAt?: string;
	hasCertificate?: boolean;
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

export interface IWishlist {
	id: string;
	studentId: string;
	courseId: string;
	student?: { id: string; name: string; email: string };
	course?: { id: string; title: string; price: number };
	createdAt: string;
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

export interface IAnnouncement {
	id: string;
	title: string;
	content: string;
	isPublished: boolean;
	courseId?: string;
	sectionId?: string | number | null;
	lessonId?: string | number | null;
	scope?: "course" | "section" | "lesson" | "student";
	studentId?: string;
	instructorId: string;
	course?: { id: string; title: string };
	instructor?: { id: string; name: string };
	createdAt: string;
	updatedAt: string;
}
