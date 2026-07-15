import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
	coursesKeys,
	lessonsKeys,
	reviewsKeys,
	sectionsKeys,
} from "./constants";
import type {
	ICreateCoursePayload,
	ICreateLessonPayload,
	ICreateSectionPayload,
	IUpdateCoursePayload,
	IUpdateLessonPayload,
	IUpdateSectionPayload,
} from "./schema";
import {
	createCourse,
	createLesson,
	createSection,
	deleteCourse,
	deleteLesson,
	deleteReview,
	deleteSection,
	reorderLessons,
	reorderSections,
	updateCourse,
	updateLesson,
	updateReview,
	updateSection,
} from "./services";
import type { ICourse } from "./types";

export function useCreateCourse(onSuccessCallback?: (course: ICourse) => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateCoursePayload) => createCourse(data),
		onSuccess: (course) => {
			queryClient.invalidateQueries({ queryKey: coursesKeys.lists() });
			queryClient.invalidateQueries({
				queryKey: [...coursesKeys.all, "dashboard"],
			});
			onSuccessCallback?.(course);
		},
	});
}

export function useUpdateCourse(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: IUpdateCoursePayload }) =>
			updateCourse(id, data),
		onMutate: async ({ id, data }) => {
			await queryClient.cancelQueries({ queryKey: coursesKeys.detail(id) });
			const previous = queryClient.getQueryData<ICourse>(
				coursesKeys.detail(id),
			);
			if (previous) {
				queryClient.setQueryData<ICourse>(coursesKeys.detail(id), {
					...previous,
					...data,
				} as ICourse);
			}
			return { previous };
		},
		onError: (_error, { id }, context) => {
			if (context?.previous) {
				queryClient.setQueryData(coursesKeys.detail(id), context.previous);
			}
		},
		onSuccess: ({ message }, { id }) => {
			queryClient.invalidateQueries({ queryKey: coursesKeys.lists() });
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(id) });
			queryClient.invalidateQueries({
				queryKey: [...coursesKeys.all, "dashboard"],
			});
			onSuccessCallback?.();
			toast.success(message);
		},
	});
}

export function useDeleteCourse(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteCourse(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: coursesKeys.lists() });
			queryClient.invalidateQueries({
				queryKey: [...coursesKeys.all, "dashboard"],
			});
			onSuccessCallback?.();
		},
	});
}

export function useCreateSection(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateSectionPayload) => createSection(courseId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
			onSuccessCallback?.();
		},
	});
}

export function useUpdateSection(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: IUpdateSectionPayload }) =>
			updateSection(courseId, id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
			onSuccessCallback?.();
		},
	});
}

export function useDeleteSection(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteSection(courseId, id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
			onSuccessCallback?.();
		},
	});
}

export function useReorderSections(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (orders: { id: number; order: number }[]) =>
			reorderSections(courseId, orders),
		onMutate: async () => {
			await queryClient.cancelQueries({
				queryKey: sectionsKeys.lists(courseId),
			});
			const previousData = queryClient.getQueryData(
				sectionsKeys.lists(courseId),
			);
			return { previousData };
		},
		onError: (_err, _orders, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					sectionsKeys.lists(courseId),
					context.previousData,
				);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: coursesKeys.detail(courseId) });
			onSuccessCallback?.();
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: sectionsKeys.lists(courseId) });
		},
	});
}

export function useCreateLesson(sectionId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateLessonPayload) => createLesson(sectionId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: lessonsKeys.lists(sectionId) });
		},
	});
}

export function useUpdateLesson(sectionId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: IUpdateLessonPayload }) =>
			updateLesson(sectionId, id, data),
		onSuccess: (_result, { id }) => {
			queryClient.invalidateQueries({ queryKey: lessonsKeys.lists(sectionId) });
			queryClient.invalidateQueries({ queryKey: lessonsKeys.detail(id) });
		},
	});
}

export function useDeleteLesson(sectionId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteLesson(sectionId, id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: lessonsKeys.lists(sectionId) });
		},
	});
}

export function useReorderLessons(
	sectionId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (orders: { id: number; order: number }[]) =>
			reorderLessons(sectionId, orders),
		onMutate: async () => {
			await queryClient.cancelQueries({
				queryKey: lessonsKeys.lists(sectionId),
			});
			const previousData = queryClient.getQueryData(
				lessonsKeys.lists(sectionId),
			);
			return { previousData };
		},
		onError: (_err, _orders, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					lessonsKeys.lists(sectionId),
					context.previousData,
				);
			}
		},
		onSuccess: () => {
			onSuccessCallback?.();
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: lessonsKeys.lists(sectionId) });
		},
	});
}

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
			onSuccessCallback?.();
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
			onSuccessCallback?.();
		},
	});
}
