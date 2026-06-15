import type { IPaginatedResponse, StatusPaginationParams } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type {
	IAdminInstructorProfile,
	IReviewPayload,
} from "./types";

export const fetchAdminInstructorProfile = async (id: number) => {
	const { data } = await axiosInstance.get<IAdminInstructorProfile>(
		`admin/instructor/onboarding/profiles/${id}`,
	);
	return data;
};

export const fetchAdminOnboardingProfiles = async (
	params?: StatusPaginationParams,
	pageParam?: number,
) => {
	const { data } = await axiosInstance.get<IPaginatedResponse<IAdminInstructorProfile>>(
		"admin/instructor/onboarding/profiles",
		{
			params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
		},
	);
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
		`admin/instructor/onboarding/profiles/${id}/review`,
		payload,
	);
	return data;
};
