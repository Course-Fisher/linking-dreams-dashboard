import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
	announcementsKeys,
	coursesKeys,
	lessonsKeys,
	resourcesKeys,
	reviewsKeys,
	sectionsKeys,
} from "./constants";
import type {
	ICreateAnnouncementPayload,
	ICreateCoursePayload,
	ICreateLessonPayload,
	ICreateResourcePayload,
	ICreateSectionPayload,
	IUpdateAnnouncementPayload,
	IUpdateCoursePayload,
	IUpdateLessonPayload,
	IUpdateResourcePayload,
	IUpdateSectionPayload,
} from "./schema";
import {
	createAnnouncement,
	createCourse,
	createLesson,
	createResource,
	createSection,
	createSectionAnnouncement,
	createSectionResource,
	createStudentResource,
	deleteAnnouncement,
	deleteCourse,
	deleteLesson,
	deleteResource,
	deleteReview,
	deleteSection,
	reorderLessons,
	reorderResources,
	reorderSections,
	updateAnnouncement,
	updateCourse,
	updateLesson,
	updateResource,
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
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: lessonsKeys.lists(sectionId) });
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

export function useCreateResource(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateResourcePayload) =>
			createResource(courseId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.lists(courseId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useCreateSectionResource(
	sectionId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateResourcePayload) =>
			createSectionResource(sectionId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.sectionLists(sectionId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useCreateStudentResource(
	studentId: string,
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateResourcePayload) =>
			createStudentResource(studentId, courseId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.studentLists(studentId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useUpdateResource(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: IUpdateResourcePayload }) =>
			updateResource(id, data),
		onSuccess: (result) => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.detail(result.id),
			});
			queryClient.invalidateQueries({ queryKey: resourcesKeys.all });
			onSuccessCallback?.();
		},
	});
}

export function useDeleteResource(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteResource(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: resourcesKeys.all });
			onSuccessCallback?.();
		},
	});
}

export function useReorderResources(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (orders: { id: number; order: number }[]) =>
			reorderResources(courseId, orders),
		onMutate: async () => {
			await queryClient.cancelQueries({
				queryKey: resourcesKeys.lists(courseId),
			});
			const previousData = queryClient.getQueryData(
				resourcesKeys.lists(courseId),
			);
			return { previousData };
		},
		onError: (_err, _orders, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					resourcesKeys.lists(courseId),
					context.previousData,
				);
			}
		},
		onSuccess: () => {
			onSuccessCallback?.();
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.lists(courseId),
			});
		},
	});
}

export function useReorderSectionResources(
	sectionId: string,
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (orders: { id: number; order: number }[]) =>
			reorderResources(courseId, orders),
		onMutate: async () => {
			await queryClient.cancelQueries({
				queryKey: resourcesKeys.sectionLists(sectionId),
			});
			const previousData = queryClient.getQueryData(
				resourcesKeys.sectionLists(sectionId),
			);
			return { previousData };
		},
		onError: (_err, _orders, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					resourcesKeys.sectionLists(sectionId),
					context.previousData,
				);
			}
		},
		onSuccess: () => {
			onSuccessCallback?.();
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: resourcesKeys.sectionLists(sectionId),
			});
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

export function useCreateSectionAnnouncement(
	sectionId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateAnnouncementPayload) =>
			createSectionAnnouncement(sectionId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: announcementsKeys.sectionLists(sectionId),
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
