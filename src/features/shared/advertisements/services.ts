import { axiosInstance } from "#/lib/api-client";
import type {
	IAdvertisement,
	IAdvertisementsResponse,
	ICreateAdvertisementPayload,
	IUpdateAdvertisementPayload,
} from "./types";

export interface AdvertisementListParams {
	type?: string;
	placement?: string;
	screen?: string;
	courseId?: number;
	isPublished?: boolean;
	search?: string;
	page?: number;
}

export const fetchAdvertisements = async (params?: AdvertisementListParams) => {
	const { data } = await axiosInstance.get<IAdvertisementsResponse>(
		"/advertisements",
		{ params },
	);
	return data;
};

function toRequestBody(
	payload: ICreateAdvertisementPayload | IUpdateAdvertisementPayload,
	image?: File | null,
) {
	if (!image) {
		return { body: payload, headers: undefined };
	}
	const formData = new FormData();
	for (const [key, value] of Object.entries(payload)) {
		if (value !== undefined && value !== null && value !== "") {
			formData.append(key, String(value));
		}
	}
	formData.append("image", image);
	return {
		body: formData,
		headers: { "Content-Type": "multipart/form-data" } as const,
	};
}

export const createAdvertisement = async (
	payload: ICreateAdvertisementPayload,
	image?: File | null,
) => {
	const { body, headers } = toRequestBody(payload, image);
	const { data } = await axiosInstance.post<IAdvertisement>(
		"/admin/advertisements",
		body,
		{ headers },
	);
	return data;
};

export const updateAdvertisement = async ({
	id,
	payload,
	image,
}: {
	id: number;
	payload: IUpdateAdvertisementPayload;
	image?: File | null;
}) => {
	const { body, headers } = toRequestBody(payload, image);
	const { data } = await axiosInstance.patch<IAdvertisement>(
		`/admin/advertisements/${id}`,
		body,
		{ headers },
	);
	return data;
};

export const deleteAdvertisement = async (id: number) => {
	await axiosInstance.delete(`/admin/advertisements/${id}`);
};
