export interface IPaginatedResponse<T> {
	data: T[];
	nextCursor: string | null;
	hasMore: boolean;
}

export interface CursorPaginationParams extends Record<string, unknown> {
	cursor?: string;
	limit?: number;
}

export interface CursorSearchPaginationParams extends CursorPaginationParams {
	search?: string;
}

export interface CursorStatusPaginationParams extends CursorPaginationParams {
	status?: string;
}

export interface SearchPaginationParams extends Record<string, unknown> {
	search?: string;
	limit?: number;
}

export interface StatusPaginationParams extends Record<string, unknown> {
	status?: string;
	limit?: number;
}

export interface DateRangeParams extends Record<string, unknown> {
	range?: string;
	from?: string;
	to?: string;
}

export interface LimitPaginationParams extends Record<string, unknown> {
	limit?: number;
}
