import type { IStudent } from "#/features/shared/students/types.ts";
import type { IWishlist } from "#/features/shared/wishlists/types.ts";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";

export const fetchInstructorDashboardStudents = async (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
}) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IStudent>>(
		"/instructor/dashboard/students",
		{ params },
	);
	return data;
};

export const fetchInstructorStudents = async (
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

export const fetchInstructorWishlists = async (
	params?: { limit?: number },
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
