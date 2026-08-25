import { queryOptions } from "@tanstack/react-query";
import { instructorDocumentsKeys, onboardingKeys } from "./constants";
import {
	fetchDocuments,
	fetchOnboardingOptions,
	fetchProfile,
} from "./services";

export const getProfileOptions = () =>
	queryOptions({
		queryKey: onboardingKeys.profile(),
		queryFn: fetchProfile,
	});

export const getDocumentsOptions = () => {
	return queryOptions({
		queryKey: instructorDocumentsKeys.list(),
		queryFn: fetchDocuments,
	});
};

export const getOnboardingOptionsOptions = () =>
	queryOptions({
		queryKey: ["instructor-onboarding", "options"] as const,
		queryFn: fetchOnboardingOptions,
		staleTime: 60 * 60 * 1000,
	});
