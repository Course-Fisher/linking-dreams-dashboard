import { infiniteQueryOptions } from "@tanstack/react-query";
import { refundsKeys } from "./constants";
import { fetchRefunds } from "./services";
import type { IRefundStatus } from "./types";

export const getRefundsOptions = (
	viewerRole: "admin" | "instructor",
	filters?: { status?: IRefundStatus },
) =>
	infiniteQueryOptions({
		queryKey: refundsKeys.lists({ viewerRole, ...filters }),
		queryFn: ({ pageParam }) =>
			fetchRefunds(viewerRole, filters, pageParam as number),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
