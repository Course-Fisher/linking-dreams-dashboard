export interface ICertificate {
	id: number;
	uid: string;
	studentId: string;
	courseId: number;
	issuedAt: string;
	student?: {
		id: string;
		name: string;
		email: string;
		image?: string | null;
	};
	course?: {
		id: number;
		title: string;
		slug: string;
	};
}

export interface ICertificateVerification {
	uid: string;
	issuedAt: string;
	studentName: string;
	courseTitle: string;
	valid: boolean;
}

export interface ICertificateTemplate {
	id: number;
	courseId: number;
	title: string;
	body: string;
	signatureName?: string | null;
	signatureTitle?: string | null;
	signatureImageUrl?: string | null;
	logoImageUrl?: string | null;
	accentColor: string;
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface IEligibleStudent {
	studentId: string;
	completedAt: string | null;
	alreadyIssued: boolean;
	student: {
		id: string;
		name: string;
		email: string;
		image?: string | null;
	};
}

export interface IPagedResponse<T> {
	data: T[];
	page: number;
	limit: number;
	hasMore: boolean;
}

export type CertificateSortBy = "issuedAt" | "studentName";

export const CERTIFICATE_FORMATS = ["pdf", "png", "svg", "docx"] as const;
export type CertificateFormat = (typeof CERTIFICATE_FORMATS)[number];
