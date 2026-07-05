import {
	infiniteQueryOptions,
	keepPreviousData,
	queryOptions,
} from "@tanstack/react-query";
import type { StatusPaginationParams } from "#/types";
import { adminOnboardingKeys } from "./constants";
import {
	fetchAdminInstructorProfile,
	fetchAdminOnboardingProfiles,
	fetchSplitOffers,
} from "./services";

export const getAdminInstructorProfileOptions = (id: number) => {
	return queryOptions({
		queryKey: adminOnboardingKeys.profile(id),
		queryFn: () => fetchAdminInstructorProfile(id),
	});
};

export const getAdminOnboardingProfilesOptions = (
	params?: StatusPaginationParams,
) => {
	return infiniteQueryOptions({
		queryKey: adminOnboardingKeys.profiles(params as Record<string, unknown>),
		queryFn: async ({ pageParam }) =>
			fetchAdminOnboardingProfiles(params, pageParam as number),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
};

export const getAdminOnboardingProfilesPageOptions = (
	params: StatusPaginationParams | undefined,
	page: number,
) => {
	return queryOptions({
		queryKey: adminOnboardingKeys.profiles({ ...params, page }),
		queryFn: () => fetchAdminOnboardingProfiles(params, page),
		placeholderData: keepPreviousData,
	});
};

export const getSplitOffersOptions = (profileId: number) => {
	return queryOptions({
		queryKey: adminOnboardingKeys.splitOffers(profileId),
		queryFn: () => fetchSplitOffers(profileId),
	});
};
