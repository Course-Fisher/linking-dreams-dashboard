import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { advertisementsKeys } from "./constants";
import { type AdvertisementListParams, fetchAdvertisements } from "./services";

export const getAdvertisementsOptions = (params?: AdvertisementListParams) => {
	return queryOptions({
		queryKey: advertisementsKeys.lists(params as Record<string, unknown>),
		queryFn: () => fetchAdvertisements(params),
		placeholderData: keepPreviousData,
	});
};
