export type ShowcaseRailKey =
	| "recommended"
	| "popular"
	| "top_rated"
	| "trending"
	| "featured"
	| "related";

export interface IShowcaseRailCourse {
	id: number;
	courseId: number;
	position: number;
	course: {
		id: number;
		title: string;
		thumbnail: string | null;
		isPublished?: boolean;
		isHiddenFromApp?: boolean;
	};
}

export interface IShowcaseRail {
	id: number;
	key: ShowcaseRailKey;
	categoryId: number | null;
	title: string;
	isActive: boolean;
	category: { id: number; title: string } | null;
	courses: IShowcaseRailCourse[];
}

export interface ISetShowcaseRailPayload {
	key: ShowcaseRailKey;
	categoryId: number | null;
	isActive?: boolean;
	courseIds: number[];
}
