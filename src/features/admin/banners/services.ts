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
	const { data } = await axiosInstance.get<IBannersResponse>("/banners", {
		params: { ...filters, page: pageParam, limit: 10 },
	});
	return data;
};

export const createBanner = async (payload: ICreateBannerPayload) => {
	const { data } = await axiosInstance.post<IBanner>("/banners", payload);
	return data;
};

export const updateBanner = async ({
	id,
	payload,
}: {
	id: number;
	payload: IUpdateBannerPayload;
}) => {
	const { data } = await axiosInstance.patch<IBanner>(
		`/banners/${id}`,
		payload,
	);
	return data;
};

export const deleteBanner = async (id: number) => {
	await axiosInstance.delete(`/banners/${id}`);
};
