import type {
	CursorSearchPaginationParams,
	IPaginatedResponse,
	SearchPaginationParams,
} from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type { IStudent } from "./types";

export type StudentSortField = "name" | "email" | "createdAt";

export interface StudentListParams extends SearchPaginationParams {
	sortBy?: StudentSortField;
	sortOrder?: "asc" | "desc";
}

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
	params?: StudentListParams,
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
