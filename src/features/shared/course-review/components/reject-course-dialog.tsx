import { z } from "zod";
import { useAppForm } from "#/components/form";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FieldGroup } from "#/components/ui/field";

const rejectSchema = z.object({
	message: z.string().trim().min(1).max(2000),
});

export function RejectCourseDialog({
	isOpen,
	onOpenChange,
	isPending,
	onConfirm,
}: {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	isPending: boolean;
	onConfirm: (message: string) => void;
}) {
	const form = useAppForm({
		defaultValues: { message: "" },
		validators: { onSubmit: rejectSchema },
		onSubmit: ({ value }) => onConfirm(value.message.trim()),
	});

	return (
		<DeleteDialog
			isOpen={isOpen}
			onOpenChange={(open) => {
				if (!open) form.reset();
				onOpenChange(open);
			}}
			isPending={isPending}
			title="Reject this course?"
			description="Unlike requesting changes, this is a final verdict, the course is marked rejected instead of going back to draft. The instructor can still resubmit later. Explain why."
			confirmLabel="Reject course"
			confirmVariant="destructive"
			onConfirm={() => form.handleSubmit()}
		>
			<FieldGroup>
				<form.AppField name="message">
					{(field) => (
						<field.TextareaField
							label="Reason for rejection"
							placeholder="e.g. Course content doesn't meet our quality guidelines…"
						/>
					)}
				</form.AppField>
			</FieldGroup>
		</DeleteDialog>
	);
}
