import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import type { IStudent } from "#/features/common/types";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";

export const adminStudentsKeys = {
	all: ["admin", "students"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...adminStudentsKeys.all, "list", params] as const,
	dashboard: () => [...adminStudentsKeys.all, "dashboard"] as const,
	dashboardList: (params?: Record<string, unknown>) =>
		[...adminStudentsKeys.dashboard(), "list", params] as const,
	detail: (id: string) => [...adminStudentsKeys.all, "detail", id] as const,
};

export const getAdminDashboardStudentsOptions = (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	return queryOptions({
		queryKey: adminStudentsKeys.dashboardList(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
				"/admin/dashboard/students",
				{ params },
			);
			return data;
		},
	});
};

export const getAdminStudentsOptions = (params?: {
	limit?: number;
	search?: string;
}) => {
	return infiniteQueryOptions({
		queryKey: adminStudentsKeys.lists(params as Record<string, unknown>),
		queryFn: async ({ pageParam }) => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
				"/students",
				{
					params: { ...params, cursor: pageParam, limit: params?.limit ?? 10 },
				},
			);
			return data;
		},
		initialPageParam: undefined as string | undefined,
		getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
	});
};

export const getAdminStudentOptions = (id: string) => {
	return queryOptions({
		queryKey: adminStudentsKeys.detail(id),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IStudent>(`/students/${id}`);
			return data;
		},
	});
};
