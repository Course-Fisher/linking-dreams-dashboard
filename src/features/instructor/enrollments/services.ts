import { axiosInstance } from "#/lib/api-client";
import type {
	CursorStatusPaginationParams,
	IPaginatedResponse,
	StatusPaginationParams,
} from "#/types";
import type {
	EnrollmentSortBy,
	IEnrollment,
	IPagedResponse,
	ITransactionsResponse,
} from "./types";

export interface EnrollmentsPageParams {
	status?: string;
	courseId?: string;
	sortBy?: EnrollmentSortBy;
	sortOrder?: "asc" | "desc";
	page?: number;
	limit?: number;
}

export async function getCourseEnrollments(
	courseId: string,
	params?: CursorStatusPaginationParams,
): Promise<IPaginatedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IEnrollment>>(
		`/courses/${courseId}/enrollments`,
		{ params },
	);
	return data;
}

export async function getInstructorDashboardEnrollments(
	params?: EnrollmentsPageParams,
): Promise<IPagedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPagedResponse<IEnrollment>>(
		"/dashboard/enrollments",
		{ params },
	);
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
		"/dashboard/transactions",
		{
			params: { ...params, page: pageParam, limit: params?.limit ?? 10 },
		},
	);
	return data;
};
