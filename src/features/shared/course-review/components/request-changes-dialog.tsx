import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import { RequestChangesArt } from "#/features/shared/courses/components/stepper/illustrations";

const requestChangesSchema = z.object({
	message: z.string().trim().min(1).max(2000),
});
type RequestChangesValues = z.infer<typeof requestChangesSchema>;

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

	const steps: StepDef<RequestChangesValues>[] = [
		{
			key: "message",
			eyebrow: "Request changes",
			title: "What needs to change?",
			description:
				"This sends the course back to draft so the instructor can revise and resubmit.",
			art: RequestChangesArt,
			canAdvance: (v) => v.message.trim().length > 0,
			multiline: true,
			render: () => (
				<form.AppField name="message">
					{(field) => (
						<field.TextareaField
							label="What needs to change?"
							placeholder="e.g. Section 2 is missing lesson videos…"
						/>
					)}
				</form.AppField>
			),
		},
	];

	return (
		<FormDialog
			title="Request changes"
			description="Send this course back to draft with feedback for the instructor."
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) form.reset();
				onOpenChange(open);
			}}
		>
			<form.Subscribe selector={(s) => s.values}>
				{(values) => (
					<FormStepper<RequestChangesValues>
						steps={steps}
						values={values}
						eyebrow="Request changes"
						submitLabel="Send back for changes"
						pendingLabel="Sending…"
						isPending={isPending}
						onComplete={() => form.handleSubmit()}
						onCancel={() => onOpenChange(false)}
					/>
				)}
			</form.Subscribe>
		</FormDialog>
	);
}
