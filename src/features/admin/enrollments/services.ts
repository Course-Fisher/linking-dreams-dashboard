import { axiosInstance } from "#/lib/api-client";
import type { StatusPaginationParams } from "#/types";
import type {
	EnrollmentsListParams,
	IEnrollment,
	IEnrollmentTimeline,
	IPagedResponse,
	ITransactionsResponse,
} from "./types";

export type EnrollmentsPageParams = EnrollmentsListParams;

export async function getAdminDashboardEnrollments(
	params?: EnrollmentsPageParams,
): Promise<IPagedResponse<IEnrollment>> {
	const { data } = await axiosInstance.get<IPagedResponse<IEnrollment>>(
		"/admin/dashboard/enrollments",
		{ params },
	);
	return data;
}

export async function fetchEnrollment(id: string): Promise<IEnrollment | null> {
	const { data } = await axiosInstance.get<IPagedResponse<IEnrollment>>(
		"/admin/dashboard/enrollments",
		{ params: { id, limit: 1 } },
	);
	return data.data[0] ?? null;
}

export async function fetchEnrollmentTimeline(
	id: string,
): Promise<IEnrollmentTimeline> {
	const { data } = await axiosInstance.get<IEnrollmentTimeline>(
		`/admin/enrollments/${id}/timeline`,
	);
	return data;
}

export async function updateEnrollment({
	id,
	status,
}: {
	id: string;
	status: "active" | "completed" | "cancelled" | "refunded";
}) {
	const { data } = await axiosInstance.patch(`/admin/enrollments/${id}`, {
		status,
	});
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

export async function downloadEnrollmentsCsv(
	params?: Omit<EnrollmentsPageParams, "page" | "limit">,
) {
	const { data } = await axiosInstance.get<Blob>("/admin/enrollments/export", {
		params,
		responseType: "blob",
	});
	const url = URL.createObjectURL(data);
	const link = document.createElement("a");
	link.href = url;
	link.download = "enrollments.csv";
	link.click();
	URL.revokeObjectURL(url);
}
