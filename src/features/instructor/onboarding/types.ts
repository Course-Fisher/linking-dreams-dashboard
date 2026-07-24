export type DocumentType =
	| "personal"
	| "academics"
	| "experience"
	| "certificates"
	| "awards"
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
	yearsOfExperience: number | null;
	socialLinks: string | null;
	phoneNumber: string | null;
	profileImage: string | null;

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

	documents: IDocument[];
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
	profileImage?: string;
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
