import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { financeKeys } from "./constants";
import {
	fetchDaybook,
	fetchInstructorBalances,
	fetchInstructorOverview,
	fetchLedger,
	fetchSettlements,
} from "./services";
import type { IDaybookParams, IFinanceRangeParams } from "./types";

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

export const getDaybookOptions = (params: IDaybookParams) =>
	queryOptions({
		queryKey: financeKeys.daybook(params),
		queryFn: () => fetchDaybook(params),
		placeholderData: keepPreviousData,
	});

export const getLedgerOptions = (params: IFinanceRangeParams) =>
	queryOptions({
		queryKey: financeKeys.ledger(params),
		queryFn: () => fetchLedger(params),
		placeholderData: keepPreviousData,
	});

export const getSettlementsOptions = (
	viewerRole: "admin" | "instructor",
	instructorId?: string,
) =>
	queryOptions({
		queryKey: financeKeys.settlements(instructorId),
		queryFn: () => fetchSettlements(viewerRole, instructorId),
	});
