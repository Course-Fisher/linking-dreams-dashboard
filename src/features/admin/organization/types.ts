// dashboard/src/features/admin/organization/types.ts
export interface IMember {
	id: string;
	organizationId: string;
	userId: string;
	role: string;
	createdAt: string;
	user: {
		id: string;
		email: string;
		name: string;
		image?: string;
	};
}

export interface IOrganizationRole {
	id: string;
	organizationId: string;
	role: string;
	permission: Record<string, string[]>;
	createdAt: string;
	updatedAt?: string;
}

export const RESOURCES = [
	"courses",
	"categories",
	"banners",
	"announcements",
	"transactions",
	"instructors",
	"students",
	"reviews",
] as const;

export const ACTIONS = ["create", "read", "update", "delete"] as const;

export type IAddMemberPayload = { email: string; role?: string };
export type ICreateRolePayload = { name: string; permission: Record<string, string[]> };
export type IUpdateRolePayload = { permission: Record<string, string[]> };
