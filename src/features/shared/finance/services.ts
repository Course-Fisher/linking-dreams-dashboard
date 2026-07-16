import { axiosInstance } from "#/lib/api-client";
import type { IInstructorBalance, IPagedResponse, ISettlement } from "./types";

export const fetchInstructorBalances = async () => {
	const { data } = await axiosInstance.get<IPagedResponse<IInstructorBalance>>(
		"finance/instructors",
		{ params: { limit: 100 } },
	);
	return data;
};

export const fetchInstructorOverview = async () => {
	const { data } =
		await axiosInstance.get<IInstructorBalance>("finance/overview");
	return data;
};

export const fetchSettlements = async (
	viewerRole: "admin" | "instructor",
	instructorId?: string,
) => {
	const url =
		viewerRole === "admin"
			? `finance/instructors/${instructorId}/settlements`
			: "finance/settlements";
	const { data } = await axiosInstance.get<IPagedResponse<ISettlement>>(url, {
		params: { limit: 20 },
	});
	return data;
};

export const releasePayment = async (instructorId: string) => {
	const { data } = await axiosInstance.post(
		`finance/instructors/${instructorId}/release`,
	);
	return data;
};
