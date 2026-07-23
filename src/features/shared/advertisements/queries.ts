import { infiniteQueryOptions } from "@tanstack/react-query";
import { advertisementsKeys } from "./constants";
import { fetchAdvertisements } from "./services";

export const getAdvertisementsOptions = (filters?: {
	type?: string;
	placement?: string;
	screen?: string;
	courseId?: number;
	isPublished?: boolean;
	search?: string;
}) => {
	return infiniteQueryOptions({
		queryKey: advertisementsKeys.lists(filters),
		queryFn: async ({ pageParam }) =>
			fetchAdvertisements(filters, pageParam as number),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
};
