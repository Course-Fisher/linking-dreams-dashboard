export interface IOrganization {
	id: string;
	name: string;
	slug: string;
	logo?: string;
	kind: "platform" | "instructor";
	metadata?: Record<string, unknown>;
	resources?: string[];
	scopedResources?: string[];
	resourceActions?: Record<string, string[]>;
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
	suspended: boolean;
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
};

export interface IOrganizationRole {
	id: string;
	organizationId: string;
	role: string;
	permission: Record<string, string[]>;
	scopes?: Record<string, IResourceScope>;
	createdAt: string;
	updatedAt?: string;
}

export type ICreateRolePayload = {
	name: string;
	permission: Record<string, string[]>;
	scopes?: Record<string, IResourceScope>;
};
export type IUpdateRolePayload = {
	permission: Record<string, string[]>;
	scopes?: Record<string, IResourceScope>;
};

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

export type ICreateMemberPayload = {
	name: string;
	email: string;
	password: string;
	role?: string;
	designation?: string;
	department?: string;
	lineManagerId?: string;
};
