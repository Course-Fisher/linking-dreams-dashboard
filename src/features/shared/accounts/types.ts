export type AccountAudience = "student" | "instructor" | "member";

export interface IAccountSession {
	id: string;
	createdAt: string;
	updatedAt: string;
	expiresAt: string;
	ipAddress?: string | null;
	userAgent?: string | null;
}

export interface IAccountStatus {
	banned?: boolean | null;
	banReason?: string | null;
	banExpires?: string | null;
}

export interface ISetPasswordPayload {
	userId: string;
	newPassword: string;
}

export interface ISetAccountBannedPayload {
	userId: string;
	banned: boolean;
	reason?: string;
	expiresInDays?: number;
}
