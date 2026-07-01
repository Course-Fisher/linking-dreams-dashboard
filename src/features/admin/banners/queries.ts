import { infiniteQueryOptions } from "@tanstack/react-query";
import { bannersKeys } from "./constants";
import { fetchBanners } from "./services";

export const getBannersOptions = (filters?: {
	category?: string;
	isPublished?: boolean;
	search?: string;
}) => {
	return infiniteQueryOptions({
		queryKey: bannersKeys.lists(filters),
		queryFn: async ({ pageParam }) =>
			fetchBanners(filters, pageParam as number),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
};
