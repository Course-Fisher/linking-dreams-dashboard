export interface IDocumentFile {
	id: number;
	groupId: number;
	url: string;
	cloudinaryPublicId: string | null;
	downloadUrl: string;
	createdAt: string;
	updatedAt: string;
}

export interface IDocument {
	id: number;
	profileId: number;
	name: string;
	files: IDocumentFile[];
	createdAt: string;
	updatedAt: string;
}

export interface IInstructorProfile {
	id: number;
	userId: string;
	organizationId: string | null;
	bio: string | null;
	qualifications: string | null;
	expertiseAreas: string | null;
	yearsOfExperience: number | null;
	socialLinks: string | null;
	phoneNumber: string | null;
	profileImage: string | null;
	documents: IDocument[];
	verificationStatus: "pending" | "approved" | "rejected";
	rejectionReason: string | null;
	verifiedAt: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface ICreateProfilePayload {
	bio?: string;
	qualifications?: string;
	expertiseAreas?: string;
	yearsOfExperience?: number;
	socialLinks?: string;
	phoneNumber?: string;
	profileImage?: string;
}

export type IUpdateProfilePayload = Partial<ICreateProfilePayload>;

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
