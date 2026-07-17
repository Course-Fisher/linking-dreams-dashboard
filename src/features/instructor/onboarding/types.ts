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
	documents: IDocument[];
	/** `draft` = onboarding wizard still in progress, not yet sent to review. */
	verificationStatus: IVerificationStatus;
	/** Furthest wizard step completed, so onboarding resumes where it stopped. */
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
	onboardingStep?: number;
}

export type IUpdateProfilePayload = Partial<ICreateProfilePayload>;
