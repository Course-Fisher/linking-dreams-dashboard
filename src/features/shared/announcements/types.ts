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
	/** The currently-targeted students for a student-scoped announcement.
	 * Populated by staff reads — used to prefill the multi-student picker when
	 * editing. */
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
