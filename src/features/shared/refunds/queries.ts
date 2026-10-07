import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { Persona } from "#/lib/persona";
import { refundsKeys } from "./constants";
import { fetchRefund, fetchRefunds } from "./services";
import type { IRefundStatus } from "./types";

export const getRefundsPageOptions = (
	viewerRole: Persona,
	params: { status?: IRefundStatus; page?: number; from?: string; to?: string },
) =>
	queryOptions({
		queryKey: refundsKeys.lists({ viewerRole, ...params }),
		queryFn: () =>
			fetchRefunds(
				viewerRole,
				{ status: params.status, from: params.from, to: params.to },
				params.page ?? 1,
			),
		placeholderData: keepPreviousData,
	});

export const getRefundOptions = (viewerRole: Persona, id: string) =>
	queryOptions({
		queryKey: refundsKeys.detail(Number(id)),
		queryFn: () => fetchRefund(viewerRole, id),
	});
