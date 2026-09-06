import type { IResourceFile } from "#/features/shared/resources/types";

export interface IModuleNote {
	id: string;
	moduleId: string;
	courseId?: string;
	scope?: "module" | "student";
	recipientIds?: string[];
	title: string;
	content: string;
	files: IResourceFile[];
	order: number;
	isPublished: boolean;
	createdAt: string;
	updatedAt: string;
	isAdminCreated?: boolean;
}
