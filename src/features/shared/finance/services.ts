import { axiosInstance } from "#/lib/api-client";
import type {
	ICreateAdjustmentPayload,
	IDaybookEntry,
	IDaybookParams,
	IDaybookSummary,
	IFinanceRangeParams,
	IInstructorBalance,
	ILedgerAccount,
	IPagedResponse,
	IPayoutPreview,
	ISettlement,
} from "./types";

type ViewerRole = "admin" | "instructor";

const PAGE_SIZE = 20;

export const fetchInstructorBalances = async (params?: {
	from?: string;
	to?: string;
}) => {
	const { data } = await axiosInstance.get<IPagedResponse<IInstructorBalance>>(
		"admin/finance/instructors",
		{ params: { ...params, limit: 100 } },
	);
	return data;
};

export const fetchInstructorOverview = async () => {
	const { data } = await axiosInstance.get<IInstructorBalance>(
		"instructor/finance/overview",
	);
	return data;
};

export const fetchPayoutPreview = async (
	viewerRole: ViewerRole,
	instructorId?: string,
) => {
	const url =
		viewerRole === "admin"
			? `admin/finance/instructors/${instructorId}/next-payout`
			: "instructor/finance/overview/next-payout";
	const { data } = await axiosInstance.get<IPayoutPreview>(url);
	return data;
};

export const fetchSettlements = async (
	viewerRole: ViewerRole,
	instructorId?: string,
	page = 1,
) => {
	const url =
		viewerRole === "admin"
			? `admin/finance/instructors/${instructorId}/settlements`
			: "instructor/finance/settlements";
	const { data } = await axiosInstance.get<IPagedResponse<ISettlement>>(url, {
		params: { page, limit: 20 },
	});
	return data;
};

export const fetchSettlementEntries = async (
	viewerRole: ViewerRole,
	settlementId: number,
	instructorId?: string,
	page = 1,
) => {
	const url =
		viewerRole === "admin"
			? `admin/finance/instructors/${instructorId}/settlements/${settlementId}/entries`
			: `instructor/finance/settlements/${settlementId}/entries`;
	const { data } = await axiosInstance.get<IPagedResponse<IDaybookEntry>>(url, {
		params: { page, limit: PAGE_SIZE },
	});
	return data;
};

export const fetchDaybook = async (
	params: IDaybookParams,
	viewerRole: ViewerRole = "admin",
) => {
	const { data } = await axiosInstance.get<IPagedResponse<IDaybookEntry>>(
		viewerRole === "admin"
			? "admin/finance/daybook"
			: "instructor/finance/statement",
		{ params: { ...params, limit: PAGE_SIZE } },
	);
	return data;
};

export const fetchDaybookSummary = async (
	params: IDaybookParams,
	viewerRole: ViewerRole = "admin",
) => {
	const { data } = await axiosInstance.get<IDaybookSummary>(
		viewerRole === "admin"
			? "admin/finance/daybook/summary"
			: "instructor/finance/statement/summary",
		{ params },
	);
	return data;
};

export const fetchLedger = async (params: IFinanceRangeParams) => {
	const { data } = await axiosInstance.get<IPagedResponse<ILedgerAccount>>(
		"admin/finance/ledger",
		{ params: { ...params, limit: PAGE_SIZE } },
	);
	return data;
};

export const downloadDaybookCsv = async (
	params: IDaybookParams,
	viewerRole: ViewerRole = "admin",
) => {
	const { data } = await axiosInstance.get<Blob>(
		viewerRole === "admin"
			? "admin/finance/daybook/export"
			: "instructor/finance/statement/export",
		{ params, responseType: "blob" },
	);

	const url = URL.createObjectURL(data);
	const link = document.createElement("a");
	link.href = url;
	link.download =
		viewerRole === "admin"
			? `daybook-${params.from ?? "all"}-${params.to ?? "now"}.csv`
			: `statement-${params.from ?? "all"}-${params.to ?? "now"}.csv`;
	link.click();
	URL.revokeObjectURL(url);
};

export const releasePayment = async ({
	instructorId,
	invoiceImage,
	invoiceImagePublicId,
}: {
	instructorId: string;
	invoiceImage?: string;
	invoiceImagePublicId?: string;
}) => {
	const { data } = await axiosInstance.post(
		`admin/finance/instructors/${instructorId}/release`,
		{ invoiceImage, invoiceImagePublicId },
	);
	return data;
};

export const createAdjustment = async (payload: ICreateAdjustmentPayload) => {
	const { data } = await axiosInstance.post(
		"admin/finance/adjustments",
		payload,
	);
	return data;
};
