export interface IOrganization {
	id: string;
	name: string;
	slug: string;
	logo?: string;
	kind: "platform" | "instructor";
	metadata?: Record<string, unknown>;
	resources?: string[];
	permissions?: Record<string, string[]>;
	createdAt: string;
	updatedAt?: string;
}

export interface IResourceScope {
	categoryIds: number[];
	courseIds: number[];
	instructorIds: string[];
}

export interface IMember {
	id: string;
	organizationId: string;
	userId: string;
	role: string;
	createdAt: string;
	designation: string | null;
	department: string | null;
	lineManagerId: string | null;
	scopes: Record<string, IResourceScope>;
	user: {
		id: string;
		email: string;
		name: string;
		image?: string;
	};
}

export type IUpdateMemberProfilePayload = {
	designation?: string;
	department?: string;
	lineManagerId?: string | null;
	role?: string;
	scopes?: Record<string, IResourceScope>;
};

export interface IOrganizationRole {
	id: string;
	organizationId: string;
	role: string;
	permission: Record<string, string[]>;
	createdAt: string;
	updatedAt?: string;
}

export type IAddMemberPayload = { email: string; role?: string };
export type ICreateRolePayload = {
	name: string;
	permission: Record<string, string[]>;
};
export type IUpdateRolePayload = { permission: Record<string, string[]> };

export interface IInvitation {
	id: string;
	organizationId: string;
	email: string;
	role: string;
	status: string;
	expiresAt?: string;
	createdAt: string;
	inviterId: string;
}

export type IInviteMemberPayload = {
	email: string;
	role?: string;
	designation?: string;
	department?: string;
	lineManagerId?: string;
	scopes?: Record<string, IResourceScope>;
};
