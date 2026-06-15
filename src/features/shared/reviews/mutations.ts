import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { reviewsKeys } from "#/features/shared/reviews/constants";
import { deleteReview, updateReview } from "#/features/shared/reviews/services";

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
		}) => updateReview(courseId, id, data),
		onSuccess: ({ message }) => {
			toast.success(message);
			queryClient.invalidateQueries({
				queryKey: reviewsKeys.listsByCourse(courseId),
			});
			if (onSuccessCallback) onSuccessCallback();
		},
	});
}

export function useDeleteReview(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (id: string) => deleteReview(courseId, id),
		onSuccess: ({ message }) => {
			toast.success(message);
			queryClient.invalidateQueries({
				queryKey: reviewsKeys.listsByCourse(courseId),
			});
			if (onSuccessCallback) onSuccessCallback();
		},
	});
}
