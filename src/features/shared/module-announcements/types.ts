export interface IModuleAnnouncement {
	id: string;
	title: string;
	content: string;
	url?: string | null;
	isPublished: boolean;
	courseId?: string;
	moduleId?: string;
	scope?: "module" | "student";
	recipientIds?: string[];
	instructorId: string;
	course?: {
		id: string;
		title: string;
	};
	instructor?: {
		id: string;
		name: string;
	};
	createdAt: string;
	updatedAt: string;
}
