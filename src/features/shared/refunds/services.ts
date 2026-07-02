import { axiosInstance } from "#/lib/api-client";
import type { IPagedResponse, IRefundRequest, IRefundStatus } from "./types";

export const fetchRefunds = async (
	viewerRole: "admin" | "instructor",
	filters: { status?: IRefundStatus } | undefined,
	pageParam: number,
) => {
	const { data } = await axiosInstance.get<IPagedResponse<IRefundRequest>>(
		`/${viewerRole}/refunds`,
		{ params: { ...filters, page: pageParam, limit: 10 } },
	);
	return data;
};

export const reviewRefund = async ({
	viewerRole,
	id,
	status,
	adminRemarks,
}: {
	viewerRole: "admin" | "instructor";
	id: number;
	status: "approved" | "rejected";
	adminRemarks?: string;
}) => {
	const { data } = await axiosInstance.patch(
		`/${viewerRole}/refunds/${id}/review`,
		{
			status,
			adminRemarks,
		},
	);
	return data;
};
