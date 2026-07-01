import { queryOptions } from "@tanstack/react-query";
import { settingsKeys } from "./constants";
import { fetchSettings } from "./services";

export const getSettingsOptions = () =>
	queryOptions({
		queryKey: settingsKeys.get(),
		queryFn: fetchSettings,
	});
