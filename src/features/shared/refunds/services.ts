import { axiosInstance } from "#/lib/api-client";
import type { IPagedResponse, IRefundRequest, IRefundStatus } from "./types";

export const fetchRefunds = async (
	filters: { status?: IRefundStatus } | undefined,
	pageParam: number,
) => {
	const { data } = await axiosInstance.get<IPagedResponse<IRefundRequest>>(
		"/refunds",
		{ params: { ...filters, page: pageParam, limit: 10 } },
	);
	return data;
};

export const reviewRefund = async ({
	id,
	status,
	adminRemarks,
}: {
	viewerRole: "admin" | "instructor";
	id: number;
	status: "approved" | "rejected";
	adminRemarks?: string;
}) => {
	const { data } = await axiosInstance.patch(`/refunds/${id}/review`, {
		status,
		adminRemarks,
	});
	return data;
};
