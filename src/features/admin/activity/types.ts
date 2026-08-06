export interface IActivityLog {
	id: number;
	organizationId: string;
	actorId: string | null;
	actorName: string | null;
	actorEmail: string | null;
	actorRole: string | null;
	resource: string;
	action: string;
	entityId: string | null;
	courseId: number | null;
	isSecurityEvent: boolean;
	method: string;
	path: string;
	statusCode: number | null;
	ipAddress: string | null;
	userAgent: string | null;
	before: Record<string, unknown> | null;
	after: Record<string, unknown> | null;
	changedFields: string[] | null;
	metadata: Record<string, unknown> | null;
	createdAt: string;
}

export interface IActivityActor {
	actorId: string | null;
	actorName: string | null;
	actorEmail: string | null;
}

export interface IActivityFilterOptions {
	actors: IActivityActor[];
	resources: string[];
	actions: string[];
}

export interface IActivityPage {
	data: IActivityLog[];
	page: number;
	limit: number;
	total: number;
	hasMore: boolean;
}

export interface IActivityParams extends Record<string, unknown> {
	page?: number;
	limit?: number;
	actorId?: string;
	resource?: string;
	action?: string;
	from?: string;
	to?: string;
	excludeSelf?: boolean;
	securityOnly?: boolean;
	sortBy?: "createdAt" | "action" | "resource";
	sortOrder?: "asc" | "desc";
}
