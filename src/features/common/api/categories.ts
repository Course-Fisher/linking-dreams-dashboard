import type { ICategory } from "#/features/common/types";
import { axiosInstance } from "@/lib/api-client";
import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

export const categoriesKeys = {
  all: ["categories"] as const,
  lists: () => [...categoriesKeys.all, "list"] as const,
  detail: (id: string) => [...categoriesKeys.all, "detail", id] as const,
};

export const getCategoriesOptions = () => {
  return queryOptions({
    queryKey: categoriesKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<ICategory[]>("/categories");
      return data;
    },
  });
};

export const getCategoryOptions = (id: string) => {
  return queryOptions({
    queryKey: categoriesKeys.detail(id),
    queryFn: async () => {
      const { data } = await axiosInstance.get<ICategory>(`/categories/${id}`);
      return data;
    },
  });
};

export function useCreateCategory(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const response = await axiosInstance.post<ICategory>("/categories", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoriesKeys.lists() });
      if (onSuccessCallback) onSuccessCallback();
    },
  });
}

export function useUpdateCategory(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await axiosInstance.patch<ICategory>(`/categories/${id}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: categoriesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: categoriesKeys.detail(data.id.toString()) });
      if (onSuccessCallback) onSuccessCallback();
    },
  });
}

export function useDeleteCategory(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoriesKeys.lists() });
      if (onSuccessCallback) onSuccessCallback();
    },
  });
}
