export interface IAnnouncement {
	id: string;
	title: string;
	content: string;
	url?: string | null;
	isPublished: boolean;
	courseId?: string;
	lessonId?: string | number | null;
	scope?: "lesson" | "student";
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
