import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { settingsKeys } from "./constants";
import { updateSettings } from "./services";
import type { IUpdateSettingsPayload } from "./types";

export function useUpdateSettings(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (payload: IUpdateSettingsPayload) => updateSettings(payload),
		onSuccess: () => {
			toast.success("Settings saved");
			queryClient.invalidateQueries({ queryKey: settingsKeys.get() });
			options?.onSuccess?.();
		},
	});
}
