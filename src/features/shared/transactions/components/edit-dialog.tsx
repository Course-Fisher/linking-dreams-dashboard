import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAppForm } from "#/components/form";
import { EditDialog } from "#/components/shared/dialog/edit-dialog";
import { transactionsKeys } from "#/features/shared/transactions/constants";
import { useUpdateTransaction } from "#/features/shared/transactions/mutations";
import type { ITransaction } from "#/features/shared/transactions/types";

interface TransactionEditDialogProps {
	transaction: ITransaction;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

export function TransactionEditDialog({
	transaction,
	isOpen,
	onOpenChange,
}: TransactionEditDialogProps) {
	const queryClient = useQueryClient();

	const mutation = useMutation({
		...useUpdateTransaction(() => {
			queryClient.invalidateQueries({ queryKey: transactionsKeys.all });
			onOpenChange(false);
		}),
	});

	const form = useAppForm({
		defaultValues: {
			billImage: transaction.billImage ?? "",
			billImagePublicId: transaction.billImagePublicId ?? "",
			systemImage: transaction.systemImage ?? "",
			systemImagePublicId: transaction.systemImagePublicId ?? "",
		},
		onSubmit: async ({ value }) => {
			if (mutation.isPending) return;
			const payload: Record<string, string | undefined> = {};
			if (value.billImage !== (transaction.billImage ?? ""))
				payload.billImage = value.billImage || undefined;
			if (value.billImagePublicId !== (transaction.billImagePublicId ?? ""))
				payload.billImagePublicId = value.billImagePublicId || undefined;
			if (value.systemImage !== (transaction.systemImage ?? ""))
				payload.systemImage = value.systemImage || undefined;
			if (value.systemImagePublicId !== (transaction.systemImagePublicId ?? ""))
				payload.systemImagePublicId = value.systemImagePublicId || undefined;
			mutation.mutate({ id: transaction.id, ...payload });
		},
	});

	return (
		<EditDialog
			title="Edit Transaction"
			description={`Update bill image and system proof for transaction #${transaction.id}`}
			isOpen={isOpen}
			onOpenChange={onOpenChange}
		>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					form.handleSubmit();
				}}
				className="flex flex-col gap-6"
			>
				<form.AppField name="billImage">
					{(field) => (
						<field.AttachmentImageField
							label="Bill Image"
							description="Visible to both students and admins"
							folder="linking-dreams/transactions/bills"
						/>
					)}
				</form.AppField>

				<form.AppField name="systemImage">
					{(field) => (
						<field.AttachmentImageField
							label="System Image"
							description="Visible to admins only, proof that the system received payment"
							folder="linking-dreams/transactions/system"
						/>
					)}
				</form.AppField>

				<form.AppForm>
					<div className="flex justify-end gap-3">
						<form.SubmitButton isPending={mutation.isPending}>
							Save
						</form.SubmitButton>
					</div>
				</form.AppForm>
			</form>
		</EditDialog>
	);
}
