import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { IWishlist } from "#/features/common/types";

import type { IPaginatedResponse } from "#/types";

export const wishlistsKeys = {
  all: ["wishlists"] as const,
  lists: (params?: Record<string, any>) => [...wishlistsKeys.all, "list", params] as const,
  listsByCourse: (courseId: string, params?: Record<string, any>) => [...wishlistsKeys.all, "list", courseId, params] as const,
};

export const getCourseWishlistsOptions = (courseId: string, params?: { cursor?: string; limit?: number }) => {
  return queryOptions({
    queryKey: wishlistsKeys.listsByCourse(courseId, params),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IPaginatedResponse<IWishlist>>(`/courses/${courseId}/wishlists`, { params });
      return data;
    },
  });
};
