import { axiosInstance } from "#/lib/api-client";
import type { StatusPaginationParams } from "#/types";
import type {
	EnrollmentSortBy,
	IEnrollment,
	IPagedResponse,
	ITransactionsResponse,
} from "./types";

export interface EnrollmentsPageParams {
	id?: string;
	status?: string;
	courseId?: string;
	sortBy?: EnrollmentSortBy;
	sortOrder?: "asc" | "desc";
	page?: number;
	limit?: number;
}

export async function getInstructorDashboardEnrollments(
	params?: EnrollmentsPageParams,
): Promise<IPagedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPagedResponse<IEnrollment>>(
		"/instructor/dashboard/enrollments",
		{ params },
	);
	return data;
}

export async function fetchInstructorEnrollment(
	id: string,
): Promise<IEnrollment | null> {
	const { data } = await axiosInstance.get<IPagedResponse<IEnrollment>>(
		"/instructor/dashboard/enrollments",
		{ params: { id, limit: 1 } },
	);
	return data.data[0] ?? null;
}

export async function updateEnrollment({
	id,
	status,
}: {
	id: string;
	status: "active" | "completed" | "cancelled" | "refunded";
}) {
	const { data } = await axiosInstance.patch(`/instructor/enrollments/${id}`, {
		status,
	});
	return data;
}

export const fetchInstructorTransactions = async ({
	pageParam,
	params,
}: {
	pageParam: number;
	params?: StatusPaginationParams;
}) => {
	const { data } = await axiosInstance.get<ITransactionsResponse>(
		"/instructor/dashboard/transactions",
		{
			params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
		},
	);
	return data;
};
