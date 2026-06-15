import type { IStudent } from "#/features/shared/students/types.ts";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";

export const fetchAdminDashboardStudents = async (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/admin/dashboard/students",
		{ params },
	);
	return data;
};

export const fetchAdminStudents = async (
	params?: {
		limit?: number;
		search?: string;
	},
	pageParam?: number,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/students",
		{
			params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
		},
	);
	return data;
};

export const fetchAdminStudent = async (id: string) => {
	const { data } = await axiosInstance.get<IStudent>(`/students/${id}`);
	return data;
};
