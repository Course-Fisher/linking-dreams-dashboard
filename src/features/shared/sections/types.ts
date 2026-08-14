export interface ISection {
	id: string;
	title: string;
	slug: string;
	description?: string;
	order: number;
	isPublished: boolean;
	isFree: boolean;
	price?: number | null;
	courseId: string;
	createdAt: string;
	updatedAt: string;
	lessonsCount?: number;
	isAdminCreated?: boolean | null;
}
