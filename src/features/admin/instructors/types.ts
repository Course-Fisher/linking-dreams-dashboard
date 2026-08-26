export interface IAdminInstructorDocument {
	id: number;
	profileId: number;
	documentType: string;
	name: string;
	files: {
		id: string;
		url: string;
		downloadUrl?: string;
		name?: string | null;
		mimeType?: string | null;
		size?: number | null;
	}[];
	metadata: Record<string, unknown> | null;
	createdAt: string;
	updatedAt: string;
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
	location?: string | null;
	profileImage: string;
	documentGroups: IAdminInstructorDocument[];
	verificationStatus: "pending" | "approved" | "rejected";

	gender?: string | null;
	currentOccupation?: string | null;
	currentOrganization?: string | null;
	jobTitle?: string | null;
	yearsOfIndustryExperience?: number | null;
	linkedinUrl?: string | null;
	websiteUrl?: string | null;
	teachingCategoryIds?: number[] | null;
	customCategories?: string | null;
	subjects?: string | null;
	skills?: string | null;
	teachingLevels?: string[] | null;
	teachingLanguages?: string[] | null;
	certificationsSummary?: string | null;
	portfolioLinks?: string | null;
	hasTaughtBefore?: boolean | null;
	preferredTimeSlots?: string[] | null;
	timeCommitment?: string | null;
	hasComputer?: boolean | null;
	hasStableInternet?: boolean | null;
	revenueExpectation?: string | null;
	referenceNumber?: string | null;
	additionalComments?: string | null;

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
		banned?: boolean | null;
		banReason?: string | null;
		banExpires?: string | null;
	};
}

export interface IReviewPayload {
	action: "approve" | "reject";
	reason?: string;
}
