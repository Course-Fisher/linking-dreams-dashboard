export interface IModuleAnnouncementFile {
	id?: string;
	url: string;
	name?: string | null;
}

export interface IModuleAnnouncement {
	id: string;
	title: string;
	content: string;
	url?: string | null;
	files?: IModuleAnnouncementFile[];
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
	isAdminCreated?: boolean;
}
