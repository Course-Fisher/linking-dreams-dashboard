export interface IOrganization {
	id: string;
	name: string;
	slug: string;
	logo?: string;
	kind: "platform" | "instructor";
	metadata?: Record<string, unknown>;
	resources?: string[];
	scopeAwareResources?: string[];
	resourceActions?: Record<string, string[]>;
	permissions?: Record<string, string[]>;
	scope?: IRoleScope | null;
	createdAt: string;
	updatedAt?: string;
}

export interface IRoleScope {
	categoryIds: number[];
	instructorIds: string[];
	courseIds: number[];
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
	username: string | null;
	user: {
		id: string;
		email: string;
		name: string;
		image?: string;
	};
}

export type IUpdateMemberProfilePayload = {
	username?: string;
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
	scope?: IRoleScope | null;
	createdAt: string;
	updatedAt?: string;
}

export type ICreateRolePayload = {
	name: string;
	permission: Record<string, string[]>;
	scope?: IRoleScope;
};
export type IUpdateRolePayload = {
	permission: Record<string, string[]>;
	scope?: IRoleScope;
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
	username: string;
	password: string;
	role?: string;
	designation?: string;
	department?: string;
	lineManagerId?: string;
};

export interface IScopeCategoryOption {
	id: number;
	title: string;
}

export interface IScopeInstructorOption {
	id: string;
	name: string;
	email: string;
}

export interface IScopeCourseOption {
	id: number;
	title: string;
	categoryId: number | null;
	teacherId: string;
}
