export interface IAnnouncement {
	id: string;
	title: string;
	content: string;
	isPublished: boolean;
	courseId?: string;
	sectionId?: string | number | null;
	lessonId?: string | number | null;
	scope?: "course" | "section" | "lesson" | "student";
	studentId?: string;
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
