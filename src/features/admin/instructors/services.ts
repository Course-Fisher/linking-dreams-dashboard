import type { IPaginatedResponse, StatusPaginationParams } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type { IAdminInstructorProfile, IReviewPayload } from "./types";

export type TeacherSortField = "createdAt" | "verifiedAt" | "status";

export interface TeacherListParams extends StatusPaginationParams {
	search?: string;
	sortBy?: TeacherSortField;
	sortOrder?: "asc" | "desc";
}

export const fetchAdminInstructorProfile = async (id: number) => {
	const { data } = await axiosInstance.get<IAdminInstructorProfile>(
		`admin/instructor-profiles/${id}`,
	);
	return data;
};

export const fetchAdminOnboardingProfiles = async (
	params?: TeacherListParams,
	pageParam?: number,
) => {
	const { data } = await axiosInstance.get<
		IPaginatedResponse<IAdminInstructorProfile>
	>("admin/instructor-profiles", {
		params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
	});
	return data;
};

export const reviewProfile = async ({
	id,
	payload,
}: {
	id: number;
	payload: IReviewPayload;
}) => {
	const { data } = await axiosInstance.patch<IAdminInstructorProfile>(
		`admin/instructor-profiles/${id}/review`,
		payload,
	);
	return data;
};
