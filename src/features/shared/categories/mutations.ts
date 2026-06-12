import { useMutation, useQueryClient } from "@tanstack/react-query";
import { categoriesKeys } from "./constants";
import { createCategory, updateCategory, deleteCategory } from "./services";

export function useCreateCategory(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: unknown) => createCategory(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: categoriesKeys.lists() });
			if (onSuccessCallback) onSuccessCallback();
		},
	});
}

export function useUpdateCategory(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: unknown }) =>
			updateCategory(id, data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: categoriesKeys.lists() });
			queryClient.invalidateQueries({
				queryKey: categoriesKeys.detail(data.id.toString()),
			});
			if (onSuccessCallback) onSuccessCallback();
		},
	});
}

export function useDeleteCategory(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteCategory(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: categoriesKeys.lists() });
			if (onSuccessCallback) onSuccessCallback();
		},
	});
}
