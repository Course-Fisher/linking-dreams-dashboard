import type {
	ICreateLessonPayload,
	IUpdateLessonPayload,
} from "#/features/shared/courses/schemas/lesson";
import type { ILesson } from "#/features/shared/courses/types/lesson";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";


export const lessonsKeys = {
	all: ["lessons"] as const,
	lists: (sectionId: string, params?: Record<string, unknown>) =>
		[...lessonsKeys.all, "list", sectionId, params] as const,
	detail: (id: string) => [...lessonsKeys.all, "detail", id] as const,
};

export const getLessonsOptions = (
	sectionId: string,
	params?: { cursor?: string; limit?: number; search?: string },
) => {
	return queryOptions({
		queryKey: lessonsKeys.lists(sectionId, params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<ILesson>>(
				`/sections/${sectionId}/lessons`,
				{ params },
			);
			return data;
		},
	});
};

export function useCreateLesson(sectionId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (data: ICreateLessonPayload) => {
			const response = await axiosInstance.post<ILesson>(
				`/sections/${sectionId}/lessons`,
				data,
			);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: lessonsKeys.lists(sectionId) });
		},
	});
}

export function useUpdateLesson(sectionId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({
			id,
			data,
		}: {
			id: string;
			data: IUpdateLessonPayload;
		}) => {
			const response = await axiosInstance.patch<ILesson>(
				`/lessons/${id}`,
				data,
			);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: lessonsKeys.lists(sectionId) });
		},
	});
}

export function useDeleteLesson(sectionId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (id: string) => {
			await axiosInstance.delete(`/lessons/${id}`);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: lessonsKeys.lists(sectionId) });
		},
	});
}
