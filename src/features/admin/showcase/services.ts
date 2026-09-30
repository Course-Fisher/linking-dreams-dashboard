import { axiosInstance } from "@/lib/api-client";
import type { ISetShowcaseRailPayload, IShowcaseRail } from "./types";

export async function fetchShowcaseRails() {
	const { data } = await axiosInstance.get<IShowcaseRail[]>(
		"/admin/showcase/rails",
	);
	return data;
}

export async function setShowcaseRail(payload: ISetShowcaseRailPayload) {
	const { data } = await axiosInstance.put<IShowcaseRail>(
		"/admin/showcase/rails",
		payload,
	);
	return data;
}

export async function deleteShowcaseRail(id: number) {
	await axiosInstance.delete(`/admin/showcase/rails/${id}`);
}
