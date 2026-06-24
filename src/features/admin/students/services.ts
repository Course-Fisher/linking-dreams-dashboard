import type { IStudent } from "#/features/shared/students/types.ts";
import type {
	CursorSearchPaginationParams,
	IPaginatedResponse,
	SearchPaginationParams,
} from "#/types";
import { axiosInstance } from "@/lib/api-client";

export const fetchAdminDashboardStudents = async (
	params?: CursorSearchPaginationParams,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/admin/dashboard/students",
		{ params },
	);
	return data;
};

export const fetchAdminStudents = async (
	params?: SearchPaginationParams,
	pageParam?: number,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/admin/students",
		{
			params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
		},
	);
	return data;
};

export const fetchAdminStudent = async (id: string) => {
	const { data } = await axiosInstance.get<IStudent>(`/admin/students/${id}`);
	return data;
};
