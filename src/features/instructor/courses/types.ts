export interface ICourse {
	id: string;
	title: string;
	slug: string;
	description?: string;
	thumbnail?: string;
	videoUrl?: string;
	price: number;
	discountedPrice: number;
	level?: "beginner" | "intermediate" | "advanced";
	isPublished: boolean;
	isFree: boolean;
	isFeatured?: boolean;
	instructorId: string;
	categoryId?: number;
	category?: { id: number; slug: string; title: string; description?: string };
	resources?: string[];
	promotionalVideo?: string;
	createdAt: string;
	updatedAt: string;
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

export interface IResource {
	id: string;
	courseId: string;
	title: string;
	url: string;
	description?: string;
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

export interface ICategory {
	id: number;
	slug: string;
	title: string;
	description?: string;
	thumbnail?: string;
	createdAt: string;
	updatedAt: string;
}

export interface IAnnouncement {
	id: string;
	title: string;
	content: string;
	isPublished: boolean;
	courseId?: string;
	instructorId: string;
	course?: { id: string; title: string };
	instructor?: { id: string; name: string };
	createdAt: string;
	updatedAt: string;
}
