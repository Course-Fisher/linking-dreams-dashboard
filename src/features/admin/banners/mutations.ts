import { axiosInstance } from "@/lib/api-client";
import type {
	IBanner,
	ICreateBannerPayload,
	IUpdateBannerPayload,
} from "./types";

// These return config objects for useMutation() — call as: useMutation(useCreateBanner(onSuccess))
export const useCreateBanner = (onSuccess?: () => void) => ({
	mutationFn: async (payload: ICreateBannerPayload) => {
		const { data } = await axiosInstance.post<IBanner>(
			"/admin/banners",
			payload,
		);
		return data;
	},
	onSuccess,
});

export const useUpdateBanner = (onSuccess?: () => void) => ({
	mutationFn: async ({
		id,
		payload,
	}: {
		id: number;
		payload: IUpdateBannerPayload;
	}) => {
		const { data } = await axiosInstance.patch<IBanner>(
			`/admin/banners/${id}`,
			payload,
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
