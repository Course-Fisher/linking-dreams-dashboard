export interface IModuleNote {
	id: string;
	moduleId: string;
	courseId?: string;
	scope?: "module" | "student";
	recipientIds?: string[];
	title: string;
	content: string;
	isPublished: boolean;
	createdAt: string;
	updatedAt: string;
}
