import { queryOptions } from "@tanstack/react-query";
import { financeKeys } from "./constants";
import {
	fetchInstructorBalances,
	fetchInstructorOverview,
	fetchSettlements,
} from "./services";

export const getInstructorBalancesOptions = () =>
	queryOptions({
		queryKey: financeKeys.instructors(),
		queryFn: fetchInstructorBalances,
	});

export const getInstructorOverviewOptions = () =>
	queryOptions({
		queryKey: financeKeys.overview(),
		queryFn: fetchInstructorOverview,
	});

export const getSettlementsOptions = (
	viewerRole: "admin" | "instructor",
	instructorId?: string,
) =>
	queryOptions({
		queryKey: financeKeys.settlements(instructorId),
		queryFn: () => fetchSettlements(viewerRole, instructorId),
	});
