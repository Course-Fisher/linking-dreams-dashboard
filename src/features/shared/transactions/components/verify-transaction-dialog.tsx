"use client";

import * as z from "zod";
import { useAppForm } from "#/components/form";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { FieldGroup } from "#/components/ui/field";
import { Spinner } from "#/components/ui/spinner";
import type { ITransaction } from "#/features/shared/transactions/types";
import { transactionStatusBadge } from "#/features/shared/transactions/utils/transaction";

const verifySchema = z.object({
	adminRemarks: z.string().max(500, "Remarks must be under 500 characters."),
});

const VERIFY_FORM_ID = "verify-transaction-form";

interface VerifyTransactionDialogProps {
	transaction: ITransaction;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	/** Verify the transaction with the chosen outcome. */
	onVerify: (input: {
		status: "completed" | "failed";
		adminRemarks?: string;
	}) => void;
	isPending?: boolean;
	/** Label for the remarks field (e.g. "Admin Remarks"). */
	remarksLabel?: string;
}

export function VerifyTransactionDialog({
	transaction,
	isOpen,
	onOpenChange,
	onVerify,
	isPending,
	remarksLabel = "Admin Remarks",
}: VerifyTransactionDialogProps) {
	const badge = transactionStatusBadge[transaction.status];

	const form = useAppForm({
		defaultValues: {
			adminRemarks: "",
		},
		validators: {
			onSubmit: verifySchema,
		},
		onSubmit: async ({ value }) => {
			onVerify({
				status: "completed",
				adminRemarks: value.adminRemarks || undefined,
			});
		},
	});

	const handleDecline = () => {
		onVerify({
			status: "failed",
			adminRemarks: form.state.values.adminRemarks || undefined,
		});
	};

	return (
		<Dialog
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) onOpenChange(false);
			}}
		>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>Transaction Details</DialogTitle>
					<DialogDescription>
						Review and verify the enrollment transaction
					</DialogDescription>
				</DialogHeader>

				<div className="flex flex-col gap-4">
					<div className="grid grid-cols-2 gap-4 text-sm">
						<div>
							<span className="text-muted-foreground">Student</span>
							<p className="font-medium">{transaction.student.name}</p>
							<p className="text-xs text-muted-foreground">
								{transaction.student.email}
							</p>
						</div>
						<div>
							<span className="text-muted-foreground">Course</span>
							<p className="font-medium">{transaction.course.title}</p>
						</div>
						<div>
							<span className="text-muted-foreground">Amount</span>
							<p className="font-medium">
								${Number(transaction.amount).toLocaleString()}
							</p>
						</div>
						<div>
							<span className="text-muted-foreground">Status</span>
							<div className="mt-1">
								<Badge className={badge.className}>{badge.label}</Badge>
							</div>
						</div>
					</div>

					{transaction.image && (
						<div>
							<span className="text-sm text-muted-foreground">
								Payment Screenshot
							</span>
							<img
								src={transaction.image}
								alt="Payment screenshot"
								className="mt-1 rounded border max-h-48 object-contain"
							/>
						</div>
					)}

					{transaction.remarks && (
						<div>
							<span className="text-sm text-muted-foreground">
								Student Remarks
							</span>
							<p className="mt-1 text-sm p-2 rounded bg-muted">
								{transaction.remarks}
							</p>
						</div>
					)}

					{transaction.adminRemarks && (
						<div>
							<span className="text-sm text-muted-foreground">
								{remarksLabel}
							</span>
							<p className="mt-1 text-sm p-2 rounded bg-muted">
								{transaction.adminRemarks}
							</p>
						</div>
					)}

					{transaction.status === "pending" && (
						<form
							id={VERIFY_FORM_ID}
							onSubmit={(e) => {
								e.preventDefault();
								e.stopPropagation();
								form.handleSubmit();
							}}
						>
							<FieldGroup>
								<form.AppField name="adminRemarks">
									{(field) => (
										<field.TextareaField
											label={remarksLabel}
											placeholder="Optional note about this decision..."
											rows={3}
											description={`${(field.state.value ?? "").length}/500 characters`}
										/>
									)}
								</form.AppField>
							</FieldGroup>
						</form>
					)}
				</div>

				{transaction.status === "pending" && (
					<form.AppForm>
						<div className="flex justify-end gap-2">
							<Button
								type="button"
								variant="destructive"
								onClick={handleDecline}
								disabled={isPending}
							>
								{isPending && <Spinner className="mr-2" />}
								Decline
							</Button>
							<form.SubmitButton formId={VERIFY_FORM_ID} isPending={isPending}>
								Approve
							</form.SubmitButton>
						</div>
					</form.AppForm>
				)}
			</DialogContent>
		</Dialog>
	);
}
