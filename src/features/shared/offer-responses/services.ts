import { axiosInstance } from "#/lib/api-client";
import type { IOfferResponsesPage, IOfferResponsesParams } from "./types";

export const fetchOfferResponses = async (
	viewerRole: "admin" | "instructor",
	params: IOfferResponsesParams,
) => {
	const { data } = await axiosInstance.get<IOfferResponsesPage>(
		`${viewerRole}/offer-responses`,
		{ params: { ...params, limit: 20 } },
	);
	return data;
};
