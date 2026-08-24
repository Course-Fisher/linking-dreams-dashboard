import { axiosInstance } from "#/lib/api-client";
import type {
	IAdvertisement,
	ICreateAdvertisementPayload,
	IUpdateAdvertisementPayload,
} from "./types";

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

export const useCreateAdvertisement = (onSuccess?: () => void) => ({
	mutationFn: async ({
		payload,
		image,
	}: {
		payload: ICreateAdvertisementPayload;
		image?: File | null;
	}) => {
		const { body, headers } = toRequestBody(payload, image);
		const { data } = await axiosInstance.post<IAdvertisement>(
			"/admin/advertisements",
			body,
			{ headers },
		);
		return data;
	},
	onSuccess,
});

export const useUpdateAdvertisement = (onSuccess?: () => void) => ({
	mutationFn: async ({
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
	},
	onSuccess,
});

export const useDeleteAdvertisement = (onSuccess?: () => void) => ({
	mutationFn: async (id: number) => {
		await axiosInstance.delete(`/admin/advertisements/${id}`);
	},
	onSuccess,
});
