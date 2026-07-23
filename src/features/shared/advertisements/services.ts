import { axiosInstance } from "#/lib/api-client";
import type {
	IAdvertisement,
	IAdvertisementsResponse,
	ICreateAdvertisementPayload,
	IUpdateAdvertisementPayload,
} from "./types";

export const fetchAdvertisements = async (
	filters?: {
		type?: string;
		placement?: string;
		screen?: string;
		courseId?: number;
		isPublished?: boolean;
		search?: string;
	},
	pageParam?: number,
) => {
	const { data } = await axiosInstance.get<IAdvertisementsResponse>(
		"/advertisements",
		{ params: { ...filters, page: pageParam, limit: 10 } },
	);
	return data;
};

export const createAdvertisement = async (
	payload: ICreateAdvertisementPayload,
) => {
	const { data } = await axiosInstance.post<IAdvertisement>(
		"/advertisements",
		payload,
	);
	return data;
};

export const updateAdvertisement = async ({
	id,
	payload,
}: {
	id: number;
	payload: IUpdateAdvertisementPayload;
}) => {
	const { data } = await axiosInstance.patch<IAdvertisement>(
		`/advertisements/${id}`,
		payload,
	);
	return data;
};

export const deleteAdvertisement = async (id: number) => {
	await axiosInstance.delete(`/advertisements/${id}`);
};
