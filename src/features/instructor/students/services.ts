import type { IStudent } from "#/features/shared/students/types.ts";
import type { IWishlist } from "#/features/shared/wishlists/types.ts";
import type {
	CursorSearchPaginationParams,
	IPaginatedResponse,
	LimitPaginationParams,
	SearchPaginationParams,
} from "#/types";
import { axiosInstance } from "@/lib/api-client";

export const fetchInstructorDashboardStudents = async (
	params?: CursorSearchPaginationParams,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/instructor/dashboard/students",
		{ params },
	);
	return data;
};

export const fetchInstructorStudents = async (
	params?: SearchPaginationParams,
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
		"/students/-/wishlists",
		{
			params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
		},
	);
	return data;
};
