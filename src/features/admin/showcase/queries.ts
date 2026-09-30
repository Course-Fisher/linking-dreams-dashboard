import { queryOptions } from "@tanstack/react-query";
import { showcaseKeys } from "./constants";
import { fetchShowcaseRails } from "./services";

export const getShowcaseRailsOptions = () =>
	queryOptions({
		queryKey: showcaseKeys.rails(),
		queryFn: fetchShowcaseRails,
	});
