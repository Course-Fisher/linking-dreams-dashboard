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
