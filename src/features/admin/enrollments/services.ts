import { axiosInstance } from "#/lib/api-client";
import type {
	CursorStatusPaginationParams,
	IPaginatedResponse,
	StatusPaginationParams,
} from "#/types";
import type {
	IEnrollment,
	IPagedResponse,
	ITransactionsResponse,
} from "./types";

export interface EnrollmentsPageParams {
	status?: string;
	page?: number;
	limit?: number;
}

export async function getCourseEnrollments(
	courseId: string,
	params?: CursorStatusPaginationParams,
): Promise<IPaginatedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
		`/admin/courses/${courseId}/enrollments`,
		{ params },
	);
	return data;
}

export async function getAdminDashboardEnrollments(
	params?: EnrollmentsPageParams,
): Promise<IPagedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPagedResponse<IEnrollment>>(
		"/admin/dashboard/enrollments",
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
		"/admin/dashboard/transactions",
		{
			params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
		},
	);
	return data;
};

export const verifyAdminTransaction = async ({
	id,
	status,
	adminRemarks,
}: {
	id: number;
	status: "completed" | "failed";
	adminRemarks?: string;
}) => {
	const { data } = await axiosInstance.patch(
		`/admin/transactions/${id}/verify`,
		{
			status,
			adminRemarks,
		},
	);
	return data;
};
