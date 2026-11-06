import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { customerCareKeys } from "./constants";
import {
	createCustomerCareContact,
	deleteCustomerCareContact,
	reorderCustomerCareContacts,
	updateCustomerCareContact,
} from "./services";
import type {
	ICreateCustomerCareContactPayload,
	IUpdateCustomerCareContactPayload,
} from "./types";

export function useCreateCustomerCareContact(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (payload: ICreateCustomerCareContactPayload) =>
			createCustomerCareContact(payload),
		onSuccess: () => {
			toast.success("Contact added");
			queryClient.invalidateQueries({ queryKey: customerCareKeys.all });
			onSuccessCallback?.();
		},
	});
}

export function useUpdateCustomerCareContact(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			id,
			payload,
		}: {
			id: number;
			payload: IUpdateCustomerCareContactPayload;
		}) => updateCustomerCareContact(id, payload),
		onSuccess: () => {
			toast.success("Contact saved");
			queryClient.invalidateQueries({ queryKey: customerCareKeys.all });
			onSuccessCallback?.();
		},
	});
}

export function useDeleteCustomerCareContact(onSuccessCallback?: () => void) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: number) => deleteCustomerCareContact(id),
		onSuccess: () => {
			toast.success("Contact deleted");
			queryClient.invalidateQueries({ queryKey: customerCareKeys.all });
			onSuccessCallback?.();
		},
	});
}

export function useReorderCustomerCareContacts() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (orders: { id: number; order: number }[]) =>
			reorderCustomerCareContacts(orders),
		onError: () => toast.error("Couldn't save the new order"),
		onSettled: () =>
			queryClient.invalidateQueries({ queryKey: customerCareKeys.all }),
	});
}
