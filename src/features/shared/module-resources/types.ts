import type {
	IResourceFile,
	ResourceType,
} from "#/features/shared/resources/types";

export interface IModuleResource {
	id: string;
	moduleId: string;
	courseId: string;
	scope?: "module" | "student";
	recipientIds?: string[];
	type: ResourceType;
	title: string;
	url?: string;
	description?: string;
	metadata?: Record<string, unknown>;
	files: IResourceFile[];
	order: number;
	createdAt: string;
	updatedAt: string;
	isAdminCreated?: boolean;
}
