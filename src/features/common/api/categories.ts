import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import type { ICategory } from "#/features/common/types";
import { axiosInstance } from "@/lib/api-client";
import type { AxiosError } from "axios";
import { toast } from "sonner";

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
		staleTime: 10 * 60 * 1000,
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
		mutationFn: async (data: unknown) => {
			const response = await axiosInstance.post<ICategory>("/categories", data);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: categoriesKeys.lists() });
			if (onSuccessCallback) onSuccessCallback();
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to create category");
		},
	});
}

export function useUpdateCategory(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({ id, data }: { id: string; data: unknown }) => {
			const response = await axiosInstance.patch<ICategory>(
				`/categories/${id}`,
				data,
			);
			return response.data;
		},
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: categoriesKeys.lists() });
			queryClient.invalidateQueries({
				queryKey: categoriesKeys.detail(data.id.toString()),
			});
			if (onSuccessCallback) onSuccessCallback();
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to update category");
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
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to delete category");
		},
	});
}
