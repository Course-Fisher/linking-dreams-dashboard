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
}

/** A row from `GET /sections/:sectionId/students` (staff-only). */
export interface ISectionStudent {
	id: string;
	name: string;
	email: string;
	image: string | null;
	status: string;
	enrolledAt: string;
}

/** Page-based response of `GET /sections/:sectionId/students`. */
export interface ISectionStudentsResponse {
	data: ISectionStudent[];
	page: number;
	limit: number;
	hasMore: boolean;
}

export interface SectionStudentsParams extends Record<string, unknown> {
	search?: string;
	page?: number;
	limit?: number;
}
