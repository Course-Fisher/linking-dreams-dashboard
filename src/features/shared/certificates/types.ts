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
