import { infiniteQueryOptions } from "@tanstack/react-query";
import type {
	IBanner,
	IBannersResponse,
	ICreateBannerPayload,
	IUpdateBannerPayload,
} from "#/features/admin/banners/types";
import { axiosInstance } from "@/lib/api-client";

export const bannersKeys = {
	all: ["banners"] as const,
	lists: (filters?: Record<string, unknown>) =>
		[...bannersKeys.all, "list", filters] as const,
	detail: (id: number) => [...bannersKeys.all, "detail", id] as const,
};

export const getBannersOptions = (filters?: {
	category?: string;
	isPublished?: boolean;
	search?: string;
}) => {
	return infiniteQueryOptions({
		queryKey: bannersKeys.lists(filters),
		queryFn: async ({ pageParam }) => {
			const { data } = await axiosInstance.get<IBannersResponse>("/banners", {
				params: { ...filters, page: pageParam, limit: 10 },
			});
			return data;
		},
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) =>
			lastPage.hasMore ? allPages.length + 1 : undefined,
	});
};

export const useCreateBanner = (onSuccess?: () => void) => {
	return {
		mutationFn: async (payload: ICreateBannerPayload) => {
			const { data } = await axiosInstance.post<IBanner>("/banners", payload);
			return data;
		},
		onSuccess,
	};
};

export const useUpdateBanner = (onSuccess?: () => void) => {
	return {
		mutationFn: async ({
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
		},
		onSuccess,
	};
};

export const useDeleteBanner = (onSuccess?: () => void) => {
	return {
		mutationFn: async (id: number) => {
			await axiosInstance.delete(`/banners/${id}`);
		},
		onSuccess,
	};
};
