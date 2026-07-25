import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { refundsKeys } from "./constants";
import { fetchRefund, fetchRefunds } from "./services";
import type { IRefundStatus } from "./types";

export const getRefundsPageOptions = (
	viewerRole: "admin" | "instructor",
	params: { status?: IRefundStatus; page?: number },
) =>
	queryOptions({
		queryKey: refundsKeys.lists({ viewerRole, ...params }),
		queryFn: () => fetchRefunds({ status: params.status }, params.page ?? 1),
		placeholderData: keepPreviousData,
	});

export const getRefundOptions = (id: string) =>
	queryOptions({
		queryKey: refundsKeys.detail(Number(id)),
		queryFn: () => fetchRefund(id),
	});
