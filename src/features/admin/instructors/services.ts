import type { IPaginatedResponse, StatusPaginationParams } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type {
	IAdminInstructorProfile,
	IProposeSplitPayload,
	IRespondSplitPayload,
	IReviewPayload,
	ISplitOffer,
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
	const { data } = await axiosInstance.get<
		IPaginatedResponse<IAdminInstructorProfile>
	>("admin/instructor/onboarding/profiles", {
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
		`admin/instructor/onboarding/profiles/${id}/review`,
		payload,
	);
	return data;
};

export const fetchSplitOffers = async (profileId: number) => {
	const { data } = await axiosInstance.get<ISplitOffer[]>(
		`admin/instructor/onboarding/profiles/${profileId}/split-offers`,
	);
	return data;
};

export const proposeSplitOffer = async ({
	profileId,
	payload,
}: {
	profileId: number;
	payload: IProposeSplitPayload;
}) => {
	const { data } = await axiosInstance.post<ISplitOffer>(
		`admin/instructor/onboarding/profiles/${profileId}/split-offers`,
		payload,
	);
	return data;
};

export const respondSplitOffer = async ({
	profileId,
	offerId,
	payload,
}: {
	profileId: number;
	offerId: number;
	payload: IRespondSplitPayload;
}) => {
	const { data } = await axiosInstance.patch<ISplitOffer>(
		`admin/instructor/onboarding/profiles/${profileId}/split-offers/${offerId}`,
		payload,
	);
	return data;
};
