import { useMutation, useQueryClient } from "@tanstack/react-query";
import { announcementsKeys } from "./constants";
import type {
	ICreateAnnouncementPayload,
	IUpdateAnnouncementPayload,
} from "./schema";
import {
	createAnnouncement,
	deleteAnnouncement,
	updateAnnouncement,
} from "./services";

export function useCreateAnnouncement(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateAnnouncementPayload) =>
			createAnnouncement(courseId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.listsByCourse(courseId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useUpdateAnnouncement(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: IUpdateAnnouncementPayload;
		}) => updateAnnouncement(courseId, id, data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.detail(data.id),
			});
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.listsByCourse(courseId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useDeleteAnnouncement(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteAnnouncement(courseId, id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.listsByCourse(courseId),
			});
			onSuccessCallback?.();
		},
	});
}
