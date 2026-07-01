import { queryOptions } from "@tanstack/react-query";
import { instructorDocumentsKeys, onboardingKeys } from "./constants";
import { fetchDocuments, fetchProfile, fetchSplitOffers } from "./services";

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

export const getSplitOffersOptions = () => {
	return queryOptions({
		queryKey: onboardingKeys.splitOffers(),
		queryFn: fetchSplitOffers,
	});
};
