import type {
	ICreateCoursePayload,
	IUpdateCoursePayload,
} from "#/features/common/schemas/course";
import type {
	ICreateLessonPayload,
	IUpdateLessonPayload,
} from "#/features/common/schemas/lesson";
import type {
	ICreateSectionPayload,
	IUpdateSectionPayload,
} from "#/features/common/schemas/section";
import type { ICourse, ILesson, ISection } from "#/features/common/types";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import {
	infiniteQueryOptions,
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { toast } from "sonner";

export const coursesKeys = {
	all: ["courses"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...coursesKeys.all, "list", params] as const,
	dashboardAdmin: (params?: Record<string, unknown>) =>
		[...coursesKeys.all, "dashboard", "admin", params] as const,
	dashboardInstructor: (params?: Record<string, unknown>) =>
		[...coursesKeys.all, "dashboard", "instructor", params] as const,
	detail: (id: string) => [...coursesKeys.all, "detail", id] as const,
};

export const getCoursesOptions = (params?: {
	limit?: number;
	search?: string;
	isPublished?: boolean;
}) => {
	return infiniteQueryOptions({
		queryKey: coursesKeys.lists(params as Record<string, unknown>),
		queryFn: async ({ pageParam }) => {
			const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
				"/courses",
				{ params: { ...params, cursor: pageParam, limit: params?.limit ?? 10 } },
			);
			return data;
		},
		initialPageParam: undefined as string | undefined,
		getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
		staleTime: 5 * 60 * 1000,
	});
};

export const getCourseOptions = (id: string) => {
	return queryOptions({
		queryKey: coursesKeys.detail(id),
		queryFn: async () => {
			const { data } = await axiosInstance.get<ICourse>(`/courses/${id}`);
			return data;
		},
		staleTime: 5 * 60 * 1000,
	});
};

export const getAdminDashboardCoursesOptions = (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
	isPublished?: boolean;
}) => {
	return queryOptions({
		queryKey: coursesKeys.dashboardAdmin(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
				"/admin/dashboard/courses",
				{ params },
			);
			return data;
		},
		staleTime: 5 * 60 * 1000,
	});
};

export const getInstructorDashboardCoursesOptions = (params?: {
	cursor?: string;
	limit?: number;
	search?: string;
	isPublished?: boolean;
}) => {
	return queryOptions({
		queryKey: coursesKeys.dashboardInstructor(params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<ICourse>>(
				"/instructor/dashboard/courses",
				{ params },
			);
			return data;
		},
		staleTime: 5 * 60 * 1000,
	});
};

export function useCreateCourse(onSuccessCallback?: (course: ICourse) => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (data: ICreateCoursePayload) => {
			const response = await axiosInstance.post<ICourse>("/courses", data);
			return response.data;
		},
		onSuccess: (course) => {
			queryClient.invalidateQueries({ queryKey: coursesKeys.lists() });
			if (onSuccessCallback) onSuccessCallback(course);
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to create course");
		},
	});
}

export function useUpdateCourse(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({
			id,
			data,
		}: {
			id: string;
			data: IUpdateCoursePayload;
		}) => {
			const response = await axiosInstance.patch<{ id: string, message: string }>(
				`/courses/${id}`,
				data,
			);
			return response.data;
		},
		onSuccess: ({ id, message }) => {
			queryClient.invalidateQueries({ queryKey: coursesKeys.lists() });
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(id) });
			if (onSuccessCallback) onSuccessCallback();
			toast.success(message)
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to update course");
		},
	});
}

export function useDeleteCourse(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (id: string) => {
			await axiosInstance.delete(`/courses/${id}`);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: coursesKeys.lists() });
			if (onSuccessCallback) onSuccessCallback();
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to delete course");
		},
	});
};


export const sectionsKeys = {
	all: ["sections"] as const,
	lists: (courseId: string, params?: Record<string, unknown>) =>
		[...sectionsKeys.all, "list", courseId, params] as const,
};


export const getSectionsOptions = (
	courseId: string,
	params?: { cursor?: string; limit?: number; search?: string },
) => {
	return queryOptions({
		queryKey: sectionsKeys.lists(courseId, params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<ISection>>(
				`/courses/${courseId}/sections`,
				{ params },
			);
			return data;
		},
	});
};

export function useCreateSection(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (data: ICreateSectionPayload) => {
			const response = await axiosInstance.post<ISection>(
				`/courses/${courseId}/sections`,
				data,
			);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
			if (onSuccessCallback) onSuccessCallback();
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to create section");
		},
	});
}

export function useUpdateSection(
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
			data: IUpdateSectionPayload;
		}) => {
			const response = await axiosInstance.patch<ISection>(
				`/courses/${courseId}/sections/${id}`,
				data,
			);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
			if (onSuccessCallback) onSuccessCallback();
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to update section");
		},
	});
}

export function useDeleteSection(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (id: string) => {
			await axiosInstance.delete(`/courses/${courseId}/sections/${id}`);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
			if (onSuccessCallback) onSuccessCallback();
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to delete section");
		},
	});
}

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
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to create lesson");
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
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to update lesson");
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
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to delete lesson");
		},
	});
}
