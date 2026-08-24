import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usePersona } from "#/features/shared/organization/current-access-context";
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
	const persona = usePersona();
	return useMutation({
		mutationFn: (data: ICreateModulePayload) =>
			createCourseModule(persona, courseId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.lists(persona, courseId),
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
	const persona = usePersona();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: IUpdateModulePayload }) =>
			updateCourseModule(persona, courseId, id, data),
		onSuccess: (_module, { id }) => {
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.lists(persona, courseId),
			});
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.detail(persona, id),
			});
			onSuccessCallback?.();
		},
	});
}

export function useDeleteCourseModule(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (id: string) => deleteCourseModule(persona, courseId, id),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.lists(persona, courseId),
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
	const persona = usePersona();
	return useMutation({
		mutationFn: (orders: { id: number; order: number }[]) =>
			reorderCourseModules(persona, courseId, orders),
		onMutate: async () => {
			await queryClient.cancelQueries({
				queryKey: courseModulesKeys.lists(persona, courseId),
			});
			const previousData = queryClient.getQueryData(
				courseModulesKeys.lists(persona, courseId),
			);
			return { previousData };
		},
		onError: (_err, _orders, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(
					courseModulesKeys.lists(persona, courseId),
					context.previousData,
				);
			}
		},
		onSuccess: () => onSuccessCallback?.(),
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.lists(persona, courseId),
			});
		},
	});
}

export function useSetModuleBundles(
	courseId: string,
	onSuccessCallback?: () => void,
) {
	const queryClient = useQueryClient();
	const persona = usePersona();
	return useMutation({
		mutationFn: (bundles: IBundleGroupPayload[]) =>
			setModuleBundles(persona, courseId, bundles),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.bundles(persona, courseId),
			});
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.lists(persona, courseId),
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
	const persona = usePersona();
	return useMutation({
		mutationFn: (data: ICreateModulePayload) =>
			createOfferModule(persona, courseId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.lists(persona, courseId),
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
	const persona = usePersona();
	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: { offerData?: ICreateModulePayload["offerData"] };
		}) => updateModuleOffer(persona, courseId, id, data),
		onSuccess: (_module, { id }) => {
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.lists(persona, courseId),
			});
			queryClient.invalidateQueries({
				queryKey: courseModulesKeys.detail(persona, id),
			});
			onSuccessCallback?.();
		},
	});
}
