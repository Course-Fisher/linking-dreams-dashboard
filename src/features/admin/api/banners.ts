import type { IBanner, IBannersResponse, ICreateBannerPayload, IUpdateBannerPayload } from "#/features/common/types/banner";
import { axiosInstance } from "@/lib/api-client";
import { infiniteQueryOptions } from "@tanstack/react-query";

export const bannersKeys = {
  all: ["banners"] as const,
  lists: (filters?: Record<string, any>) => [...bannersKeys.all, "list", filters] as const,
  detail: (id: number) => [...bannersKeys.all, "detail", id] as const,
};

export const getBannersOptions = (filters?: { category?: string; isPublished?: boolean; search?: string }) => {
  return infiniteQueryOptions({
    queryKey: bannersKeys.lists(filters),
    queryFn: async ({ pageParam }) => {
      const { data } = await axiosInstance.get<IBannersResponse>("/banners", {
        params: { ...filters, cursor: pageParam, limit: 10 },
      });
      return data;
    },
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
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
    mutationFn: async ({ id, payload }: { id: number; payload: IUpdateBannerPayload }) => {
      const { data } = await axiosInstance.patch<IBanner>(`/banners/${id}`, payload);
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
