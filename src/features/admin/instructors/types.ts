export interface IAdminInstructorDocument {
	id: number;
	profileId: number;
	name: string;
	url: string;
	type: string;
	cloudinaryPublicId: string | null;
	createdAt: string;
	updatedAt: string;
	downloadUrl: string;
}

export interface IAdminInstructorProfile {
	id: number;
	userId: string;
	bio: string | null;
	qualifications: string | null;
	expertiseAreas: string | null;
	yearsOfExperience: number | null;
	socialLinks: string | null;
	phoneNumber: string | null;
	profileImage: string;
	documents: IAdminInstructorDocument[];
	verificationStatus: "pending" | "approved" | "rejected";
	rejectionReason: string | null;
	verifiedAt: string | null;
	createdAt: string;
	updatedAt: string;
	user: {
		name: string;
		email: string;
	};
}

export interface IReviewPayload {
	action: "approve" | "reject";
	reason?: string;
}

export interface ISplitOffer {
	id: number;
	profileId: number;
	proposedBy: "admin" | "instructor";
	percentage: string;
	status: "pending" | "accepted" | "countered" | "rejected";
	respondedById: string | null;
	respondedAt: string | null;
	createdAt: string;
}

export interface IProposeSplitPayload {
	percentage: number;
}

export interface IRespondSplitPayload {
	action: "accept" | "reject";
}
