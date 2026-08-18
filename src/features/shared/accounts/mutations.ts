import { useMutation, useQueryClient } from "@tanstack/react-query";
import { accountsKeys } from "./constants";
import {
	deleteAccount,
	revokeAccountSessions,
	setAccountBanned,
	setAccountPassword,
} from "./services";
import type {
	AccountAudience,
	ISetAccountBannedPayload,
	ISetPasswordPayload,
} from "./types";

interface AccountMutationOptions {
	onSuccess?: () => void;
}

export const useSetAccountPassword = (
	audience: AccountAudience,
	options?: AccountMutationOptions,
) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (payload: ISetPasswordPayload) =>
			setAccountPassword(audience, payload),
		onSuccess: (_data, { userId }) => {
			queryClient.invalidateQueries({
				queryKey: accountsKeys.sessions(audience, userId),
			});
			options?.onSuccess?.();
		},
	});
};

export const useSetAccountBanned = (
	audience: AccountAudience,
	options?: AccountMutationOptions,
) =>
	useMutation({
		mutationFn: (payload: ISetAccountBannedPayload) =>
			setAccountBanned(audience, payload),
		onSuccess: () => options?.onSuccess?.(),
	});

export const useRevokeAccountSessions = (
	audience: AccountAudience,
	options?: AccountMutationOptions,
) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (userId: string) => revokeAccountSessions(audience, userId),
		onSuccess: (_data, userId) => {
			queryClient.invalidateQueries({
				queryKey: accountsKeys.sessions(audience, userId),
			});
			options?.onSuccess?.();
		},
	});
};

export const useDeleteAccount = (
	audience: AccountAudience,
	options?: AccountMutationOptions,
) =>
	useMutation({
		mutationFn: (userId: string) => deleteAccount(audience, userId),
		onSuccess: () => options?.onSuccess?.(),
	});
