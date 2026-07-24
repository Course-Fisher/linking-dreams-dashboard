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
	documentType?: string;
	files?: { url: string; downloadUrl?: string }[];
	metadata?: Record<string, unknown> | null;
}

export interface IAdminInstructorProfile {
	id: number;
	userId: string;
	headline: string | null;
	bio: string | null;
	qualifications: string | null;
	expertiseAreas: string | null;
	yearsOfExperience: number | null;
	socialLinks: string | null;
	phoneNumber: string | null;
	profileImage: string;
	documents: IAdminInstructorDocument[];
	verificationStatus: "pending" | "approved" | "rejected";

	legalName?: string | null;
	dateOfBirth?: string | null;
	addressLine?: string | null;
	city?: string | null;
	state?: string | null;
	postalCode?: string | null;
	country?: string | null;
	kycStatus?: "unsubmitted" | "pending" | "approved" | "rejected";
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
