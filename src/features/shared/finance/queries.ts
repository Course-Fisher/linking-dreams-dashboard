import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { financeKeys } from "./constants";
import {
	fetchBalanceHistory,
	fetchDaybook,
	fetchDaybookSummary,
	fetchInstructorBalances,
	fetchInstructorEarnings,
	fetchInstructorOverview,
	fetchLedger,
	fetchPayoutPreview,
	fetchSettlementEntries,
	fetchSettlements,
} from "./services";
import type { IDaybookParams, IFinanceRangeParams } from "./types";

export const getInstructorBalancesOptions = (params?: {
	from?: string;
	to?: string;
}) =>
	queryOptions({
		queryKey: financeKeys.instructors(params),
		queryFn: () => fetchInstructorBalances(params),
	});

export const getInstructorOverviewOptions = () =>
	queryOptions({
		queryKey: financeKeys.overview(),
		queryFn: fetchInstructorOverview,
	});

export const getPayoutPreviewOptions = (
	viewerRole: "admin" | "instructor",
	instructorId?: string,
) =>
	queryOptions({
		queryKey: financeKeys.payoutPreview(instructorId),
		queryFn: () => fetchPayoutPreview(viewerRole, instructorId),
		enabled: viewerRole === "instructor" || Boolean(instructorId),
	});

export const getDaybookOptions = (
	params: IDaybookParams,
	viewerRole: "admin" | "instructor" = "admin",
) =>
	queryOptions({
		queryKey:
			viewerRole === "admin"
				? financeKeys.daybook(params)
				: financeKeys.statement(params),
		queryFn: () => fetchDaybook(params, viewerRole),
		placeholderData: keepPreviousData,
	});

export const getDaybookSummaryOptions = (
	params: IDaybookParams,
	viewerRole: "admin" | "instructor" = "admin",
) =>
	queryOptions({
		queryKey:
			viewerRole === "admin"
				? financeKeys.daybookSummary(params)
				: financeKeys.statementSummary(params),
		queryFn: () => fetchDaybookSummary(params, viewerRole),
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
	page = 1,
	range?: { from?: string; to?: string },
) =>
	queryOptions({
		queryKey: [...financeKeys.settlements(instructorId, page), range ?? {}],
		queryFn: () => fetchSettlements(viewerRole, instructorId, page, range),
	});

export const getSettlementEntriesOptions = (
	viewerRole: "admin" | "instructor",
	settlementId: number,
	instructorId?: string,
	page = 1,
) =>
	queryOptions({
		queryKey: financeKeys.settlementEntries(settlementId, page),
		queryFn: () =>
			fetchSettlementEntries(viewerRole, settlementId, instructorId, page),
	});

interface InstructorRangeParams {
	instructorId?: string;
	from?: string;
	to?: string;
}

export const getInstructorEarningsOptions = (
	viewerRole: "admin" | "instructor",
	params: InstructorRangeParams,
) =>
	queryOptions({
		queryKey: financeKeys.earnings({ viewerRole, ...params }),
		queryFn: () => fetchInstructorEarnings(viewerRole, params),
		enabled: viewerRole === "instructor" || Boolean(params.instructorId),
		placeholderData: keepPreviousData,
	});

export const getBalanceHistoryOptions = (
	viewerRole: "admin" | "instructor",
	params: InstructorRangeParams,
) =>
	queryOptions({
		queryKey: financeKeys.balanceHistory({ viewerRole, ...params }),
		queryFn: () => fetchBalanceHistory(viewerRole, params),
		enabled: viewerRole === "instructor" || Boolean(params.instructorId),
		placeholderData: keepPreviousData,
	});
