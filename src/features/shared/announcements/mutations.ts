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
	isAdmin: boolean,
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateAnnouncementPayload) =>
			createAnnouncement(isAdmin, courseId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.listsByCourse(courseId),
			});
			if (onSuccessCallback) onSuccessCallback();
		},
	});
}

export function useUpdateAnnouncement(
	isAdmin: boolean,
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
		}) => updateAnnouncement(isAdmin, courseId, id, data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.detail(data.id),
			});
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.listsByCourse(courseId),
			});
			if (onSuccessCallback) onSuccessCallback();
		},
	});
}

export function useDeleteAnnouncement(
	isAdmin: boolean,
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteAnnouncement(isAdmin, courseId, id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.listsByCourse(courseId),
			});
			if (onSuccessCallback) onSuccessCallback();
		},
	});
}
