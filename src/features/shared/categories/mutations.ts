import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { categoriesKeys } from "./constants";
import { createCategory, deleteCategory, updateCategory } from "./services";
import type { ICreateCategoryPayload, IUpdateCategoryPayload } from "./types";

export function useCreateCategory(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (data: ICreateCategoryPayload) => createCategory(persona, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: categoriesKeys.lists() });
			onSuccessCallback?.();
		},
	});
}

export function useUpdateCategory(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: IUpdateCategoryPayload }) =>
			updateCategory(id, data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: categoriesKeys.lists() });
			queryClient.invalidateQueries({
				queryKey: categoriesKeys.detail(data.id.toString()),
			});
			onSuccessCallback?.();
		},
	});
}

export function useDeleteCategory(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteCategory(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: categoriesKeys.lists() });
			onSuccessCallback?.();
		},
	});
}
