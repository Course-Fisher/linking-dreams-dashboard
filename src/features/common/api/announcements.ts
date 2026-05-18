import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import type {
	ICreateAnnouncementPayload,
	IUpdateAnnouncementPayload,
} from "#/features/common/schemas/announcement";
import type { IAnnouncement } from "#/features/common/types";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import type { AxiosError } from "axios";
import { toast } from "sonner";

export const announcementsKeys = {
	all: ["announcements"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...announcementsKeys.all, "list", params] as const,
	listsByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...announcementsKeys.all, "list", courseId, params] as const,
	detail: (id: string) => [...announcementsKeys.all, "detail", id] as const,
};

export const getAnnouncementsOptions = (params?: {
	cursor?: string;
	limit?: number;
	courseId?: number;
}) => {
	return queryOptions({
		queryKey: announcementsKeys.lists(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<
				IPaginatedResponse<IAnnouncement>
			>("/announcements", { params });
			return data;
		},
	});
};

export const getCourseAnnouncementsOptions = (
	courseId: string,
	params?: { cursor?: string; limit?: number },
) => {
	return queryOptions({
		queryKey: announcementsKeys.listsByCourse(courseId, params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<
				IPaginatedResponse<IAnnouncement>
			>(`/courses/${courseId}/announcements`, { params });
			return data;
		},
	});
};

export function useCreateAnnouncement(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: ICreateAnnouncementPayload) => {
			const response = await axiosInstance.post<IAnnouncement>(
				`/courses/${courseId}/announcements`,
				data,
			);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.listsByCourse(courseId),
			});
			if (onSuccessCallback) onSuccessCallback();
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to create announcement");
		},
	});
}

export function useUpdateAnnouncement(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({
			id,
			data,
		}: {
			id: string;
			data: IUpdateAnnouncementPayload;
		}) => {
			const response = await axiosInstance.patch<IAnnouncement>(
				`/courses/${courseId}/announcements/${id}`,
				data,
			);
			return response.data;
		},
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.detail(data.id),
			});
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.listsByCourse(courseId),
			});
			if (onSuccessCallback) onSuccessCallback();
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to update announcement");
		},
	});
}

export function useDeleteAnnouncement(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (id: string) => {
			await axiosInstance.delete(`/courses/${courseId}/announcements/${id}`);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.listsByCourse(courseId),
			});
			if (onSuccessCallback) onSuccessCallback();
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to delete announcement");
		},
	});
}
