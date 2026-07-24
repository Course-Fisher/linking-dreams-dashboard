export type ReviewEventKind =
	| "message"
	| "submitted"
	| "approved"
	| "rejected"
	| "resubmitted";

export interface IInstructorReviewEvent {
	id: number;
	profileId: number;
	authorId: string | null;
	authorRole: "admin" | "instructor";
	kind: ReviewEventKind;
	scope: string;
	message: string | null;
	createdAt: string;
	author?: { id: string; name: string; image?: string | null } | null;
}
