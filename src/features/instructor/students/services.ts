import type { IWishlist } from "#/features/instructor/courses/types";
import type {
	CursorSearchPaginationParams,
	IPaginatedResponse,
	LimitPaginationParams,
	SearchPaginationParams,
} from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type { IStudent } from "./types";

export const fetchInstructorDashboardStudents = async (
	params?: CursorSearchPaginationParams,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/instructor/dashboard/students",
		{ params },
	);
	return data;
};

export type StudentSortField = "name" | "email" | "createdAt";

export interface InstructorStudentListParams extends SearchPaginationParams {
	sortBy?: StudentSortField;
	sortOrder?: "asc" | "desc";
}

export const fetchInstructorStudents = async (
	params?: InstructorStudentListParams,
	pageParam?: number,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/instructor/students",
		{
			params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
		},
	);
	return data;
};

export const fetchInstructorWishlists = async (
	params?: LimitPaginationParams,
	pageParam?: number,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IWishlist>>(
		"/instructor/students/-/wishlists",
		{
			params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
		},
	);
	return data;
};
