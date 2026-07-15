import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import type {
	ICreateAnnouncementPayload,
	IUpdateAnnouncementPayload,
} from "#/features/shared/announcements/schema";
import type { IAnnouncement } from "#/features/shared/announcements/types";
import { axiosInstance } from "#/lib/api-client";
import type { CursorPaginationParams, IPaginatedResponse } from "#/types";

export const announcementsKeys = {
	all: ["instructor", "lessons", "announcements"] as const,
	lists: (lessonId: string, params?: Record<string, unknown>) =>
		[...announcementsKeys.all, "list", lessonId, params] as const,
	detail: (id: string) => [...announcementsKeys.all, "detail", id] as const,
};

const lessonAnnouncementsPath = (lessonId: string) =>
	`/lessons/${lessonId}/announcements`;

export async function fetchLessonAnnouncements(
	lessonId: string,
	params?: CursorPaginationParams,
): Promise<IPaginatedResponse<IAnnouncement>> {
	const { data } = await axiosInstance.get<IPaginatedResponse<IAnnouncement>>(
		lessonAnnouncementsPath(lessonId),
		{ params },
	);
	return data;
}

export async function createAnnouncement(
	lessonId: string,
	payload: ICreateAnnouncementPayload,
): Promise<IAnnouncement> {
	const { data } = await axiosInstance.post<IAnnouncement>(
		lessonAnnouncementsPath(lessonId),
		payload,
	);
	return data;
}

export async function updateAnnouncement(
	id: string,
	payload: IUpdateAnnouncementPayload,
): Promise<IAnnouncement> {
	const { data } = await axiosInstance.patch<IAnnouncement>(
		`/announcements/${id}`,
		payload,
	);
	return data;
}

export async function deleteAnnouncement(id: string): Promise<void> {
	await axiosInstance.delete(`/announcements/${id}`);
}

export const getLessonAnnouncementsOptions = (
	lessonId: string,
	params?: CursorPaginationParams,
) =>
	queryOptions({
		queryKey: announcementsKeys.lists(lessonId, params),
		queryFn: () => fetchLessonAnnouncements(lessonId, params),
		enabled: !!lessonId,
	});

export function useCreateAnnouncement(
	lessonId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateAnnouncementPayload) =>
			createAnnouncement(lessonId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.lists(lessonId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useUpdateAnnouncement(
	lessonId: string,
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
		}) => updateAnnouncement(id, data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.detail(data.id),
			});
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.lists(lessonId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useDeleteAnnouncement(
	lessonId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteAnnouncement(id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.lists(lessonId),
			});
			onSuccessCallback?.();
		},
	});
}
