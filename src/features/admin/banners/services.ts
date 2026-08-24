import { axiosInstance } from "@/lib/api-client";
import type {
	IBanner,
	IBannersResponse,
	ICreateBannerPayload,
	IUpdateBannerPayload,
} from "./types";

export const fetchBanners = async (
	filters?: {
		category?: string;
		isPublished?: boolean;
		search?: string;
	},
	pageParam?: number,
) => {
	const { data } = await axiosInstance.get<IBannersResponse>("/admin/banners", {
		params: { ...filters, page: pageParam, limit: 10 },
	});
	return data;
};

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

export const createBanner = async (
	payload: ICreateBannerPayload,
	image?: File | null,
) => {
	const { body, headers } = toRequestBody(payload, image);
	const { data } = await axiosInstance.post<IBanner>("/admin/banners", body, {
		headers,
	});
	return data;
};

export const updateBanner = async ({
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
};

export const deleteBanner = async (id: number) => {
	await axiosInstance.delete(`/admin/banners/${id}`);
};
