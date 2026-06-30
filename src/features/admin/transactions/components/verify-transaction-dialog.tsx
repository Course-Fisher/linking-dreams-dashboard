"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { VerifyTransactionDialog as SharedVerifyTransactionDialog } from "#/features/shared/transactions/components/verify-transaction-dialog";
import { transactionsKeys } from "../constants";
import { verifyAdminTransaction } from "../services";
import type { ITransaction } from "../types";

interface VerifyTransactionDialogProps {
	transaction: ITransaction;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

export function VerifyTransactionDialog({
	transaction,
	isOpen,
	onOpenChange,
}: VerifyTransactionDialogProps) {
	const queryClient = useQueryClient();

	const verifyMutation = useMutation({
		mutationFn: verifyAdminTransaction,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: transactionsKeys.all });
			onOpenChange(false);
		},
	});

	return (
		<SharedVerifyTransactionDialog
			transaction={transaction}
			isOpen={isOpen}
			onOpenChange={onOpenChange}
			isPending={verifyMutation.isPending}
			remarksLabel="Admin Remarks"
			onVerify={({ status, adminRemarks }) =>
				verifyMutation.mutate({ id: transaction.id, status, adminRemarks })
			}
		/>
	);
}
