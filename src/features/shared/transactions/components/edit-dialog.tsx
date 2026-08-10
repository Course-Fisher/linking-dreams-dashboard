import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import { transactionsKeys } from "#/features/shared/transactions/constants";
import { useUpdateTransaction } from "#/features/shared/transactions/mutations";
import type { ITransaction } from "#/features/shared/transactions/types";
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

const transactionImagesSchema = z.object({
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
		validators: { onSubmit: transactionImagesSchema },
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

	type FormValues = typeof form.state.values;

	const steps: StepDef<FormValues>[] = [
		{
			key: "bill",
			eyebrow: "Images",
			title: "Bill Image",
			description:
				"Upload a bill image that is visible to both students and admins.",
			art: BillImageArt,
			canAdvance: () => true,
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
		},
		{
			key: "system",
			eyebrow: "Images",
			title: "System Proof",
			description: "Upload a system payment proof visible only to admins.",
			art: SystemImageArt,
			canAdvance: () => true,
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
		},
	];

	return (
		<FormDialog
			title="Edit Transaction"
			description={`Update bill image and system proof for transaction #${transaction.id}`}
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			<form.Subscribe selector={(s) => s.values}>
				{(values) => (
					<FormStepper<FormValues>
						steps={steps}
						values={values}
						eyebrow="Edit"
						submitLabel="Save"
						pendingLabel="Saving…"
						isPending={mutation.isPending}
						onComplete={() => form.handleSubmit()}
						onCancel={() => onOpenChange(false)}
					/>
				)}
			</form.Subscribe>
		</FormDialog>
	);
}
