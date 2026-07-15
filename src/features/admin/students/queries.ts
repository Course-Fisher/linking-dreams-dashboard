import {
	infiniteQueryOptions,
	keepPreviousData,
	queryOptions,
} from "@tanstack/react-query";
import type {
	CursorSearchPaginationParams,
	SearchPaginationParams,
} from "#/types";
import { adminStudentsKeys } from "./constants";
import {
	fetchAdminDashboardStudents,
	fetchAdminStudent,
	fetchAdminStudents,
	type StudentListParams,
} from "./services";

export const getAdminDashboardStudentsOptions = (
	params?: CursorSearchPaginationParams,
) => {
	return queryOptions({
		queryKey: adminStudentsKeys.dashboardList(params),
		queryFn: () => fetchAdminDashboardStudents(params),
	});
};

export const getAdminStudentsOptions = (params?: SearchPaginationParams) => {
	return infiniteQueryOptions({
		queryKey: adminStudentsKeys.lists(params as Record<string, unknown>),
		queryFn: async ({ pageParam }) =>
			fetchAdminStudents(params, pageParam as number),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
};

export const getAdminStudentsPageOptions = (
	params: StudentListParams | undefined,
	page: number,
) => {
	return queryOptions({
		queryKey: adminStudentsKeys.lists({ ...params, page }),
		queryFn: () => fetchAdminStudents(params, page),
		placeholderData: keepPreviousData,
	});
};

export const getAdminStudentOptions = (id: string) => {
	return queryOptions({
		queryKey: adminStudentsKeys.detail(id),
		queryFn: () => fetchAdminStudent(id),
	});
};
