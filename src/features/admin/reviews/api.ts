import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api-client";
import type { IUpdateReviewPayload } from "@/features/common/schemas/review";
import type { IReview } from "@/components/common/types";

export const adminReviewsKeys = {
  all: ["admin", "reviews"] as const,
  lists: () => [...adminReviewsKeys.all, "list"] as const,
};

export const getAdminReviewsOptions = () => {
  return queryOptions({
    queryKey: adminReviewsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<IReview[]>("/admin/reviews");
      return data;
    },
  });
};

export function useUpdateAdminReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: IUpdateReviewPayload }) => {
      const response = await axiosInstance.patch<IReview>(`/admin/reviews/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminReviewsKeys.lists() });
    },
  });
}

export function useDeleteAdminReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/admin/reviews/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminReviewsKeys.lists() });
    },
  });
}



