import { queryOptions } from "@tanstack/react-query";
import { uiPreferencesKeys } from "./constants";
import { getUiPreferences } from "./services";

export const getUiPreferencesOptions = () =>
	queryOptions({
		queryKey: uiPreferencesKeys.detail(),
		queryFn: getUiPreferences,
		staleTime: 10 * 60 * 1000,
		refetchOnWindowFocus: false,
	});
