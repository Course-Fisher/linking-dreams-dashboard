export interface IOrganization {
	id: string;
	name: string;
	slug: string;
	logo?: string;
	kind: "platform";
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
	name?: string;
	username?: string;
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
	username: string;
	password: string;
	role?: string;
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

export interface IRoleScopeDiagnostic {
	role: string;
	permissions: Record<string, string[]>;
	isScoped: boolean;
	scopeRows: {
		scopeType: string;
		targetId: string | number | null;
		targetLabel: string | null;
		isOrphaned: boolean;
	}[];
	totals: {
		courses: number;
		inCategories: number | null;
		byInstructors: number | null;
		inCourseList: number | null;
		visibleToRole: number;
	};
	sampleVisibleCourses: { id: number; title: string }[];
	members: { userId: string; name: string; otherRoles: string[] }[];
	findings: string[];
}
