export type DocumentType =
	| "personal"
	| "academics"
	| "experience"
	| "teaching"
	| "certificates"
	| "awards"
	| "resume"
	| "portfolio"
	| "other";

export interface IDocumentFile {
	id: string;
	url: string;
	cloudinaryPublicId: string | null;
	downloadUrl: string;
}

export interface IDocument {
	id: number;
	profileId: number;
	documentType: DocumentType;
	name: string;
	files: IDocumentFile[];
	metadata: Record<string, unknown> | null;
	createdAt: string;
	updatedAt: string;
}

export type IKycStatus = "unsubmitted" | "pending" | "approved" | "rejected";

export interface IInstructorProfile {
	id: number;
	userId: string;
	organizationId: string | null;
	headline: string | null;
	bio: string | null;
	qualifications: string | null;
	expertiseAreas: string | null;
	socialLinks: string | null;
	phoneNumber: string | null;
	location: string | null;
	profileImage: string | null;
	gender: string | null;

	currentOccupation: string | null;
	currentOrganization: string | null;
	jobTitle: string | null;
	yearsOfExperience: number | null;
	yearsOfIndustryExperience: number | null;
	linkedinUrl: string | null;
	websiteUrl: string | null;

	teachingCategoryIds: number[] | null;
	customCategories: string | null;
	subjects: string | null;
	skills: string | null;
	teachingLevels: string[] | null;
	teachingLanguages: string[] | null;

	certificationsSummary: string | null;
	portfolioLinks: string | null;
	hasTaughtBefore: boolean | null;

	preferredTimeSlots: string[] | null;
	timeCommitment: string | null;
	hasComputer: boolean | null;
	hasStableInternet: boolean | null;
	revenueExpectation: string | null;
	referenceNumber: string | null;
	additionalComments: string | null;

	legalName: string | null;
	dateOfBirth: string | null;
	addressLine: string | null;
	city: string | null;
	state: string | null;
	postalCode: string | null;
	country: string | null;
	kycStatus: IKycStatus;
	kycRejectionReason: string | null;
	kycVerifiedAt: string | null;

	documentGroups: IDocument[];
	verificationStatus: IVerificationStatus;
	onboardingStep: number;
	rejectionReason: string | null;
	verifiedAt: string | null;
	createdAt: string;
	updatedAt: string;
}

export type IVerificationStatus = "draft" | "pending" | "approved" | "rejected";

export interface ICreateProfilePayload {
	headline?: string;
	bio?: string;
	qualifications?: string;
	expertiseAreas?: string;
	yearsOfExperience?: number;
	socialLinks?: string;
	phoneNumber?: string;
	location?: string;
	profileImage?: string;
	gender?: string;
	currentOccupation?: string;
	currentOrganization?: string;
	jobTitle?: string;
	yearsOfIndustryExperience?: number;
	linkedinUrl?: string;
	websiteUrl?: string;
	teachingCategoryIds?: number[];
	customCategories?: string;
	subjects?: string;
	skills?: string;
	teachingLevels?: string[];
	teachingLanguages?: string[];
	certificationsSummary?: string;
	portfolioLinks?: string;
	hasTaughtBefore?: boolean;
	preferredTimeSlots?: string[];
	timeCommitment?: string;
	hasComputer?: boolean;
	hasStableInternet?: boolean;
	revenueExpectation?: string;
	referenceNumber?: string;
	additionalComments?: string;
	legalName?: string;
	dateOfBirth?: string;
	addressLine?: string;
	city?: string;
	state?: string;
	postalCode?: string;
	country?: string;
	onboardingStep?: number;
}

export type IUpdateProfilePayload = Partial<ICreateProfilePayload>;
