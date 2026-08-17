import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import { transactionsKeys } from "#/features/shared/transactions/constants";
import {
	useReviewTransaction,
	useUpdateTransaction,
} from "#/features/shared/transactions/mutations";
import type {
	ITransaction,
	ITransactionStatus,
} from "#/features/shared/transactions/types";
import { cn } from "#/lib/utils";

type ArtProps = { className?: string };
const artBase = "h-auto w-full max-w-[260px] text-primary";

function BillImageArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 240 190"
			fill="none"
			aria-hidden="true"
			className={cn(artBase, className)}
		>
			<title>Bill image</title>
			<rect
				x="60"
				y="30"
				width="120"
				height="130"
				rx="10"
				className="fill-card stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<rect
				x="60"
				y="44"
				width="120"
				height="10"
				rx="2"
				className="fill-muted/60"
			/>
			<rect
				x="76"
				y="66"
				width="56"
				height="56"
				rx="8"
				className="fill-muted/30 stroke-primary/40"
				strokeWidth="2"
			/>
			<circle cx="104" cy="94" r="8" className="fill-primary/40" />
			<rect
				x="76"
				y="130"
				width="88"
				height="4"
				rx="2"
				className="fill-muted/40"
			/>
			<rect
				x="76"
				y="140"
				width="60"
				height="4"
				rx="2"
				className="fill-muted/30"
			/>
			<circle cx="160" cy="34" r="14" className="fill-primary" />
			<path
				d="M160 25v18M165 29c0-2.5-2-4-5-4s-6 1.7-6 4.5c0 6 11.5 2.5 11.5 8.3 0 2.8-3 4.5-6 4.5s-5.5-1.5-5.5-4"
				stroke="currentColor"
				className="text-primary-foreground"
				strokeWidth="2"
				strokeLinecap="round"
				fill="none"
			/>
		</svg>
	);
}

function SystemImageArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 240 190"
			fill="none"
			aria-hidden="true"
			className={cn(artBase, className)}
		>
			<title>System proof</title>
			<rect
				x="50"
				y="30"
				width="140"
				height="100"
				rx="10"
				className="fill-card stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<rect
				x="50"
				y="40"
				width="140"
				height="6"
				rx="2"
				className="fill-muted/60"
			/>
			<path
				d="M120 56l-20 10v18c0 14 20 22 20 22s20-8 20-22V66l-20-10z"
				className="fill-primary/15 stroke-primary/50"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<path
				d="M112 78l6 6 10-12"
				stroke="currentColor"
				className="text-primary"
				strokeWidth="2.5"
				strokeLinecap="round"
				strokeLinejoin="round"
				fill="none"
			/>
			<rect
				x="112"
				y="130"
				width="16"
				height="10"
				className="fill-muted-foreground/30"
				rx="2"
			/>
			<rect
				x="100"
				y="140"
				width="40"
				height="6"
				className="fill-muted-foreground/30"
				rx="3"
			/>
		</svg>
	);
}

function StatusArt({ className }: ArtProps) {
	return (
		<svg
			viewBox="0 0 240 190"
			fill="none"
			aria-hidden="true"
			className={cn(artBase, className)}
		>
			<title>Status</title>
			<rect
				x="70"
				y="30"
				width="100"
				height="130"
				rx="10"
				className="fill-card stroke-muted-foreground/25"
				strokeWidth="2"
			/>
			<rect x="90" y="48" width="60" height="6" rx="3" className="fill-muted/60" />
			<rect x="90" y="62" width="40" height="6" rx="3" className="fill-muted/40" />
			<rect
				x="90"
				y="80"
				width="56"
				height="24"
				rx="12"
				className="fill-primary/15 stroke-primary/40"
				strokeWidth="2"
			/>
			<circle cx="100" cy="92" r="4" className="fill-primary" />
			<rect x="108" y="88" width="28" height="8" rx="4" className="fill-primary/50" />
			<rect x="90" y="114" width="48" height="5" rx="2.5" className="fill-muted/40" />
			<rect x="90" y="125" width="36" height="5" rx="2.5" className="fill-muted/30" />
		</svg>
	);
}

const REQUIRE_REVIEW_CHANGE = (
	old: ITransactionStatus,
	value: ITransactionStatus,
) => old === "pending" && (value === "completed" || value === "failed");

const transactionEditSchema = z.object({
	status: z.enum(["pending", "completed", "failed", "refunded"]),
	adminRemarks: z.string(),
	invoiceImage: z.string(),
	invoiceImagePublicId: z.string(),
	billImage: z.string(),
	billImagePublicId: z.string(),
	systemImage: z.string(),
	systemImagePublicId: z.string(),
});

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

	const onSuccess = () => {
		queryClient.invalidateQueries({ queryKey: transactionsKeys.all });
		onOpenChange(false);
	};

	const updateMutation = useMutation({
		...useUpdateTransaction(onSuccess),
	});

	const reviewMutation = useMutation({
		...useReviewTransaction(onSuccess),
	});

	const form = useAppForm({
		defaultValues: {
			status: transaction.status,
			adminRemarks: transaction.adminRemarks ?? "",
			invoiceImage: transaction.invoiceImage ?? "",
			invoiceImagePublicId: transaction.invoiceImagePublicId ?? "",
			billImage: transaction.billImage ?? "",
			billImagePublicId: transaction.billImagePublicId ?? "",
			systemImage: transaction.systemImage ?? "",
			systemImagePublicId: transaction.systemImagePublicId ?? "",
		},
		validators: { onSubmit: transactionEditSchema },
		onSubmit: async ({ value }) => {
			if (updateMutation.isPending || reviewMutation.isPending) return;

			const reviewAction =
				value.status === "completed" ? "approve" : "reject";

			if (
				REQUIRE_REVIEW_CHANGE(transaction.status, value.status)
			) {
				reviewMutation.mutate({
					id: transaction.id,
					action: reviewAction,
					reason: value.adminRemarks || undefined,
					invoiceImage: value.invoiceImage || undefined,
					invoiceImagePublicId: value.invoiceImagePublicId || undefined,
				});
			} else {
				const payload: Record<string, string | undefined> = {};
				if (value.status !== transaction.status) payload.status = value.status;
				if (value.billImage !== (transaction.billImage ?? ""))
					payload.billImage = value.billImage || undefined;
				if (value.billImagePublicId !== (transaction.billImagePublicId ?? ""))
					payload.billImagePublicId = value.billImagePublicId || undefined;
				if (value.systemImage !== (transaction.systemImage ?? ""))
					payload.systemImage = value.systemImage || undefined;
				if (value.systemImagePublicId !== (transaction.systemImagePublicId ?? ""))
					payload.systemImagePublicId = value.systemImagePublicId || undefined;
				updateMutation.mutate({ id: transaction.id, ...payload });
			}
		},
	});

	type FormValues = typeof form.state.values;

	const isPending = updateMutation.isPending || reviewMutation.isPending;

	const statusOptions: { label: string; value: ITransactionStatus }[] = [
		{ label: "Pending", value: "pending" },
		{ label: "Completed", value: "completed" },
		{ label: "Failed", value: "failed" },
		{ label: "Refunded", value: "refunded" },
	];

	const requiresReview = (
		values: FormValues,
	) => REQUIRE_REVIEW_CHANGE(transaction.status, values.status);

	const steps: StepDef<FormValues>[] = [
		{
			key: "status",
			eyebrow: "Details",
			title: "Transaction Status",
			description:
				"Update the status of this transaction.",
			art: StatusArt,
			render: () => {
				const review = requiresReview(form.state.values);
				return (
					<div className="flex flex-col gap-4">
						<form.AppField name="status">
							{(field) => (
								<field.SelectField
									label="Status"
									options={statusOptions}
								/>
							)}
						</form.AppField>
						{review && (
							<form.AppField name="adminRemarks">
								{(field) => (
									<field.TextareaField
										label="Remarks"
										description="Required when approving or rejecting a pending transaction"
									/>
								)}
							</form.AppField>
						)}
					</div>
				);
			},
			canAdvance: (values) =>
				!requiresReview(values) || values.adminRemarks.trim().length > 0,
		},
		{
			key: "invoice",
			eyebrow: "Review",
			title: "Invoice",
			description:
				"Optionally attach an invoice for this transaction.",
			art: BillImageArt,
			render: () => (
				<form.AppField name="invoiceImage">
					{(field) => (
						<field.AttachmentImageField
							label="Invoice"
							description="Optional, attach an invoice for this transaction"
							folder="linking-dreams/transactions/invoices"
						/>
					)}
				</form.AppField>
			),
			canAdvance: () => true,
		},
		{
			key: "bill",
			eyebrow: "Images",
			title: "Bill Image",
			description:
				"Upload a bill image that is visible to both students and admins.",
			art: BillImageArt,
			render: () => (
				<form.AppField name="billImage">
					{(field) => (
						<field.AttachmentImageField
							label="Bill Image"
							description="Visible to both students and admins"
							folder="linking-dreams/transactions/bills"
						/>
					)}
				</form.AppField>
			),
			canAdvance: () => true,
		},
		{
			key: "system",
			eyebrow: "Images",
			title: "System Proof",
			description: "Upload a system payment proof visible only to admins.",
			art: SystemImageArt,
			render: () => (
				<form.AppField name="systemImage">
					{(field) => (
						<field.AttachmentImageField
							label="System Image"
							description="Visible to admins only, proof that the system received payment"
							folder="linking-dreams/transactions/system"
						/>
					)}
				</form.AppField>
			),
			canAdvance: () => true,
		},
	];

	return (
		<FormDialog
			title="Edit Transaction"
			description={`Update details for transaction #${transaction.id}`}
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			<form.Subscribe selector={(s) => s.values}>
				{(values) => {
					const review = requiresReview(values);
					const filteredSteps = review
						? steps
						: steps.filter((s) => s.key !== "invoice");

					return (
						<FormStepper<FormValues>
							steps={filteredSteps}
							values={values}
							eyebrow="Edit"
							submitLabel="Save"
							pendingLabel="Saving…"
							isPending={isPending}
							onComplete={() => form.handleSubmit()}
							onCancel={() => onOpenChange(false)}
						/>
					);
				}}
			</form.Subscribe>
		</FormDialog>
	);
}
