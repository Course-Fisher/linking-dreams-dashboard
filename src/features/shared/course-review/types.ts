export type ReviewAuthorRole = "admin" | "instructor";

export type SplitOfferStatus =
	| "pending"
	| "accepted"
	| "countered"
	| "rejected";

export interface IReviewEvent {
	id: number;
	courseId: number;
	authorId: string;
	authorRole: ReviewAuthorRole;
	message: string | null;
	percentage: string | null;
	status: SplitOfferStatus | null;
	respondedById: string | null;
	respondedAt: string | null;
	createdAt: string;
	author?: { name: string; image?: string | null };
}

export interface IProposeSplitPayload {
	percentage: number;
}

export interface IRespondSplitPayload {
	action: "accept" | "reject";
}

export interface IPostFeedbackPayload {
	message: string;
}
