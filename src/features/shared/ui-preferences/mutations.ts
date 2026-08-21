import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UI_PREFERENCE_DEFAULTS, uiPreferencesKeys } from "./constants";
import type { IUpdateUiPreferencesPayload } from "./schema";
import { resetUiPreferences, updateUiPreferences } from "./services";
import type { IUiPreferences } from "./types";

export function useUpdateUiPreferences() {
	const queryClient = useQueryClient();
	const key = uiPreferencesKeys.detail();

	return useMutation({
		mutationFn: (payload: IUpdateUiPreferencesPayload) =>
			updateUiPreferences(payload),
		onMutate: async (payload) => {
			await queryClient.cancelQueries({ queryKey: key });
			const previous = queryClient.getQueryData<IUiPreferences>(key);

			queryClient.setQueryData<IUiPreferences>(key, (current) => ({
				...UI_PREFERENCE_DEFAULTS,
				...current,
				...payload,
			}));

			return { previous };
		},
		onError: (_error, _payload, context) => {
			if (context?.previous) queryClient.setQueryData(key, context.previous);
		},
		onSuccess: (saved) => {
			queryClient.setQueryData<IUiPreferences>(key, saved);
		},
	});
}

export function useResetUiPreferences() {
	const queryClient = useQueryClient();
	const key = uiPreferencesKeys.detail();

	return useMutation({
		mutationFn: resetUiPreferences,
		onMutate: async () => {
			await queryClient.cancelQueries({ queryKey: key });
			const previous = queryClient.getQueryData<IUiPreferences>(key);
			queryClient.setQueryData<IUiPreferences>(key, UI_PREFERENCE_DEFAULTS);
			return { previous };
		},
		onError: (_error, _variables, context) => {
			if (context?.previous) queryClient.setQueryData(key, context.previous);
		},
		onSuccess: (saved) => {
			queryClient.setQueryData<IUiPreferences>(key, saved);
		},
	});
}
