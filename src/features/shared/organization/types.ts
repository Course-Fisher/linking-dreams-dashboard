export interface IOrganization {
	id: string;
	name: string;
	slug: string;
	logo?: string;
	kind: "platform" | "instructor";
	metadata?: Record<string, unknown>;
	resources?: string[];
	createdAt: string;
	updatedAt?: string;
}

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

export const ACTIONS = ["create", "read", "update", "delete"] as const;

export type IAddMemberPayload = { email: string; role?: string };
export type ICreateRolePayload = {
	name: string;
	permission: Record<string, string[]>;
};
export type IUpdateRolePayload = { permission: Record<string, string[]> };
