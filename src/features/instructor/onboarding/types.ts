import type { IDocument } from "#/features/instructor/documents/types";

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
