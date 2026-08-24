import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { moduleAnnouncementsKeys } from "./constants";
import type {
	ICreateModuleAnnouncementPayload,
	IUpdateModuleAnnouncementPayload,
} from "./schema";
import {
	createModuleAnnouncement,
	deleteModuleAnnouncement,
	updateModuleAnnouncement,
} from "./services";

export function useCreateModuleAnnouncement(
	moduleId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (data: ICreateModuleAnnouncementPayload) =>
			createModuleAnnouncement(persona, moduleId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: moduleAnnouncementsKeys.moduleLists(moduleId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useUpdateModuleAnnouncement(
	moduleId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: IUpdateModuleAnnouncementPayload;
		}) => updateModuleAnnouncement(persona, id, data),
		onSuccess: (result) => {
			queryClient.invalidateQueries({
				queryKey: moduleAnnouncementsKeys.detail(result.id),
			});
			queryClient.invalidateQueries({
				queryKey: moduleAnnouncementsKeys.moduleLists(moduleId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useDeleteModuleAnnouncement(
	moduleId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (id: string) => deleteModuleAnnouncement(persona, id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: moduleAnnouncementsKeys.moduleLists(moduleId),
			});
			onSuccessCallback?.();
		},
	});
}
