import { axiosInstance } from "#/lib/api-client";
import { type Persona, personaPath } from "#/lib/persona";
import type { IPagedResponse, IRefundRequest, IRefundStatus } from "./types";

export const fetchRefunds = async (
	viewerRole: Persona,
	filters: { status?: IRefundStatus; from?: string; to?: string } | undefined,
	pageParam: number,
) => {
	const { data } = await axiosInstance.get<IPagedResponse<IRefundRequest>>(
		personaPath(viewerRole, "/refunds"),
		{ params: { ...filters, page: pageParam, limit: 10 } },
	);
	return data;
};

export const fetchRefund = async (viewerRole: Persona, id: string) => {
	const { data } = await axiosInstance.get<IPagedResponse<IRefundRequest>>(
		personaPath(viewerRole, "/refunds"),
		{ params: { id, limit: 1 } },
	);
	return data.data[0] ?? null;
};

export const reviewRefund = async ({
	viewerRole,
	id,
	status,
	adminRemarks,
	proofImage,
}: {
	viewerRole: Persona;
	id: number;
	status: "approved" | "rejected";
	adminRemarks?: string;
	proofImage?: string;
}) => {
	const { data } = await axiosInstance.patch(
		personaPath(viewerRole, `/refunds/${id}/review`),
		{ status, adminRemarks, proofImage },
	);
	return data;
};

export const attachRefundProof = async ({
	viewerRole,
	id,
	proofImage,
}: {
	viewerRole: Persona;
	id: number;
	proofImage: string;
}) => {
	const { data } = await axiosInstance.patch(
		personaPath(viewerRole, `/refunds/${id}/proof`),
		{ proofImage },
	);
	return data;
};
