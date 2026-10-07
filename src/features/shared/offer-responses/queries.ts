import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { offerResponsesKeys } from "./constants";
import { fetchOfferResponses } from "./services";
import type { IOfferResponsesParams } from "./types";

export const getOfferResponsesOptions = (
	viewerRole: "admin" | "instructor",
	params: IOfferResponsesParams,
) =>
	queryOptions({
		queryKey: offerResponsesKeys.list(viewerRole, { ...params }),
		queryFn: () => fetchOfferResponses(viewerRole, params),
		placeholderData: keepPreviousData,
	});
