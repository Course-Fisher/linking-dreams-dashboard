import { axiosInstance } from "#/lib/api-client";
import type { StatusPaginationParams } from "#/types";
import type {
	EnrollmentsListParams,
	IEnrollment,
	IPagedResponse,
	ITransactionsResponse,
} from "./types";

export type EnrollmentsPageParams = EnrollmentsListParams;

export async function getAdminDashboardEnrollments(
	params?: EnrollmentsPageParams,
): Promise<IPagedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPagedResponse<IEnrollment>>(
		"/dashboard/enrollments",
		{ params },
	);
	return data;
}

export const fetchAdminTransactions = async ({
	pageParam,
	params,
}: {
	pageParam: number;
	params?: StatusPaginationParams;
}) => {
	const { data } = await axiosInstance.get<ITransactionsResponse>(
		"/dashboard/transactions",
		{
			params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
		},
	);
	return data;
};
