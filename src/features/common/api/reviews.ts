import type { IReview } from "#/features/common/types";
import type { IPaginatedResponse } from "#/types";
import { axiosInstance } from "@/lib/api-client";
import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { toast } from "sonner";

export const reviewsKeys = {
	all: ["reviews"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...reviewsKeys.all, "list", params] as const,
	listsByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...reviewsKeys.all, "list", courseId, params] as const,
};

export const getCourseReviewsOptions = (
	courseId: string,
	params?: {
		cursor?: string;
		limit?: number;
		rating?: number;
		isPublished?: boolean;
	},
) => {
	return queryOptions({
		queryKey: reviewsKeys.listsByCourse(courseId, params),
		queryFn: async () => {
			const { data } = await axiosInstance.get<IPaginatedResponse<IReview>>(
				`/courses/${courseId}/reviews`,
				{ params },
			);
			return data;
		},
	});
};

export function useUpdateReview(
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
			data: { isPublished: boolean };
		}) => {
			const response = await axiosInstance.patch<{ message: string }>(
				`/courses/${courseId}/reviews/${id}`,
				data,
			);
			return response.data;
		},
		onSuccess: ({ message }) => {
			toast.success(message);
			queryClient.invalidateQueries({
				queryKey: reviewsKeys.listsByCourse(courseId),
			});
			if (onSuccessCallback) onSuccessCallback();
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to update review");
		},
	});
}

export function useDeleteReview(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (id: string) => {
			const res = await axiosInstance.delete<{ message: string }>(
				`/courses/${courseId}/reviews/${id}`
			);
			return res.data;
		},
		onSuccess: ({ message }) => {
			toast.success(message);
			queryClient.invalidateQueries({
				queryKey: reviewsKeys.listsByCourse(courseId),
			});
			if (onSuccessCallback) onSuccessCallback();
		},
		onError: (error: AxiosError<{ message: string }>) => {
			toast.error(error.response?.data.message || "Failed to delete review");
		},
	});
}
