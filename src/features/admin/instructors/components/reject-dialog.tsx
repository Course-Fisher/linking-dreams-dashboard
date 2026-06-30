import { z } from "zod";
import { useAppForm } from "#/components/form";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FieldGroup } from "#/components/ui/field";

const rejectSchema = z.object({
	reason: z.string().min(1, "Reason is required"),
});

interface RejectInstructorDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	isPending: boolean;
	onConfirm: (reason: string) => void;
}

export function RejectInstructorDialog({
	isOpen,
	onOpenChange,
	isPending,
	onConfirm,
}: RejectInstructorDialogProps) {
	const form = useAppForm({
		defaultValues: { reason: "" },
		validators: { onSubmit: rejectSchema },
		onSubmit: ({ value }) => onConfirm(value.reason),
	});

	return (
		<DeleteDialog
			isOpen={isOpen}
			onOpenChange={(open) => {
				if (!open) form.reset();
				onOpenChange(open);
			}}
			isPending={isPending}
			title="Reject this application?"
			description="The instructor's onboarding application will be marked as rejected. They'll see this reason and can re-apply."
			confirmLabel="Reject"
			confirmVariant="destructive"
			onConfirm={() => form.handleSubmit()}
		>
			<FieldGroup>
				<form.AppField name="reason">
					{(field) => (
						<field.TextareaField
							label="Reason"
							placeholder="Explain why this application is being rejected…"
						/>
					)}
				</form.AppField>
			</FieldGroup>
		</DeleteDialog>
	);
}
