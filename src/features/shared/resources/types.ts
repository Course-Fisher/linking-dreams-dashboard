export type ResourceType = "text" | "image" | "video" | "pdf" | "link";

export interface IResourceFile {
	id: string;
	name?: string | null;
	url: string;
	cloudinaryPublicId: string | null;
}

export interface IResource {
	id: string;
	courseId: string;
	lessonId: string | number;
	scope?: "lesson" | "student";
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
