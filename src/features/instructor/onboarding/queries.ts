import { queryOptions } from "@tanstack/react-query";
import { onboardingKeys } from "./constants";
import { fetchProfile } from "./services";

export const getProfileOptions = () =>
	queryOptions({
		queryKey: onboardingKeys.profile(),
		queryFn: fetchProfile,
	});
