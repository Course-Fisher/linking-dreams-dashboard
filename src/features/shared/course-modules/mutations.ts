import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { courseModulesKeys } from "./constants";
import {
	createCourseModule,
	createOfferModule,
	deleteCourseModule,
	type IBundleGroupPayload,
	type ICreateModulePayload,
	type IUpdateModulePayload,
	reorderCourseModules,
	setModuleBundles,
	updateCourseModule,
	updateModuleOffer,
} from "./services";

export function useCreateCourseModule(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateModulePayload) =>
			createCourseModule(courseId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.lists(courseId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useUpdateCourseModule(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: IUpdateModulePayload }) =>
			updateCourseModule(courseId, id, data),
		onSuccess: (_module, { id }) => {
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.lists(courseId),
			});
			queryClient.invalidateQueries({ queryKey: courseModulesKeys.detail(id) });
			onSuccessCallback?.();
		},
	});
}

export function useDeleteCourseModule(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteCourseModule(courseId, id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.lists(courseId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useReorderCourseModules(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (orders: { id: number; order: number }[]) =>
			reorderCourseModules(courseId, orders),
		onMutate: async () => {
			await queryClient.cancelQueries({
				queryKey: courseModulesKeys.lists(courseId),
			});
			const previousData = queryClient.getQueryData(
				courseModulesKeys.lists(courseId),
			);
			return { previousData };
		},
		onError: (_err, _orders, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					courseModulesKeys.lists(courseId),
					context.previousData,
				);
			}
		},
		onSuccess: () => onSuccessCallback?.(),
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.lists(courseId),
			});
		},
	});
}

export function useSetModuleBundles(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (bundles: IBundleGroupPayload[]) =>
			setModuleBundles(courseId, bundles),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.bundles(courseId),
			});
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.lists(courseId),
			});
			toast.success("Price splits saved");
			onSuccessCallback?.();
		},
	});
}

export function useCreateOfferModule(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ICreateModulePayload) =>
			createOfferModule(courseId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.lists(courseId),
			});
			onSuccessCallback?.();
		},
	});
}

export function useUpdateModuleOffer(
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
			data: { offerData?: ICreateModulePayload["offerData"] };
		}) => updateModuleOffer(courseId, id, data),
		onSuccess: (_module, { id }) => {
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.lists(courseId),
			});
			queryClient.invalidateQueries({ queryKey: courseModulesKeys.detail(id) });
			onSuccessCallback?.();
		},
	});
}
