import { queryOptions } from "@tanstack/react-query";
import { instructorDocumentsKeys, onboardingKeys } from "./constants";
import { fetchDocuments, fetchProfile } from "./services";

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
