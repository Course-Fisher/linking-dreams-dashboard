import { queryOptions } from "@tanstack/react-query";
import { instructorReviewKeys } from "./constants";
import { fetchMyReviewThread, fetchReviewThread } from "./services";

export const getMyReviewThreadOptions = () =>
	queryOptions({
		queryKey: instructorReviewKeys.mine(),
		queryFn: fetchMyReviewThread,
	});

export const getReviewThreadOptions = (profileId: string) =>
	queryOptions({
		queryKey: instructorReviewKeys.thread(profileId),
		queryFn: () => fetchReviewThread(profileId),
		enabled: profileId.length > 0,
	});
