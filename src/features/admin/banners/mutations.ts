import { axiosInstance } from "@/lib/api-client";
import type {
	IBanner,
	ICreateBannerPayload,
	IUpdateBannerPayload,
} from "./types";

function toRequestBody(
	payload: ICreateBannerPayload | IUpdateBannerPayload,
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

export const useCreateBanner = (onSuccess?: () => void) => ({
	mutationFn: async ({
		payload,
		image,
	}: {
		payload: ICreateBannerPayload;
		image?: File | null;
	}) => {
		const { body, headers } = toRequestBody(payload, image);
		const { data } = await axiosInstance.post<IBanner>("/admin/banners", body, {
			headers,
		});
		return data;
	},
	onSuccess,
});

export const useUpdateBanner = (onSuccess?: () => void) => ({
	mutationFn: async ({
		id,
		payload,
		image,
	}: {
		id: number;
		payload: IUpdateBannerPayload;
		image?: File | null;
	}) => {
		const { body, headers } = toRequestBody(payload, image);
		const { data } = await axiosInstance.patch<IBanner>(
			`/admin/banners/${id}`,
			body,
			{
				headers,
			},
		);
		return data;
	},
	onSuccess,
});

export const useDeleteBanner = (onSuccess?: () => void) => ({
	mutationFn: async (id: number) => {
		await axiosInstance.delete(`/admin/banners/${id}`);
	},
	onSuccess,
});
