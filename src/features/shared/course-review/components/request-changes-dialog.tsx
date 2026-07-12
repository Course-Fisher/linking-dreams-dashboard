import { z } from "zod";
import { useAppForm } from "#/components/form";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { FieldGroup } from "#/components/ui/field";

const requestChangesSchema = z.object({
	message: z.string().trim().min(1).max(2000),
});

export function RequestChangesDialog({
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
		validators: { onSubmit: requestChangesSchema },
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
			title="Request changes"
			description="This sends the course back to draft so the instructor can revise and resubmit. Explain what needs to change."
			confirmLabel="Send back for changes"
			confirmVariant="destructive"
			onConfirm={() => form.handleSubmit()}
		>
			<FieldGroup>
				<form.AppField name="message">
					{(field) => (
						<field.TextareaField
							label="What needs to change?"
							placeholder="e.g. Section 2 is missing lesson videos…"
						/>
					)}
				</form.AppField>
			</FieldGroup>
		</DeleteDialog>
	);
}
