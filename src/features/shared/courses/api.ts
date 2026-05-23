import type {
	ICreateCoursePayload,
	IUpdateCoursePayload,
} from "#/features/shared/courses/schemas/course";
import type { ICourse } from "#/features/shared/courses/types/course";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import {
	infiniteQueryOptions,
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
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
				{ params: { ...params, page: pageParam, limit: params?.limit ?? 10 } },
			);
			return data;
		},
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) => lastPage.hasMore ? allPages.length + 1 : undefined,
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
	});
};



