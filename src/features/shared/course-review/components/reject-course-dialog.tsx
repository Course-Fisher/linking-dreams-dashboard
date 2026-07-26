import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import { RejectCourseArt } from "#/features/shared/courses/components/stepper/illustrations";

const rejectSchema = z.object({
	message: z.string().trim().min(1).max(2000),
});
type RejectValues = z.infer<typeof rejectSchema>;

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

	const steps: StepDef<RejectValues>[] = [
		{
			key: "message",
			eyebrow: "Reject",
			title: "Reject this course?",
			description:
				"Unlike requesting changes, this is a final verdict, the course is marked rejected instead of going back to draft. The instructor can still resubmit later. Explain why.",
			art: RejectCourseArt,
			canAdvance: (v) => v.message.trim().length > 0,
			multiline: true,
			render: () => (
				<form.AppField name="message">
					{(field) => (
						<field.TextareaField
							label="Reason for rejection"
							placeholder="e.g. Course content doesn't meet our quality guidelines…"
						/>
					)}
				</form.AppField>
			),
		},
	];

	return (
		<FormDialog
			title="Reject this course"
			description="Explain why so the instructor knows what went wrong."
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) form.reset();
				onOpenChange(open);
			}}
		>
			<form.Subscribe selector={(s) => s.values}>
				{(values) => (
					<FormStepper<RejectValues>
						steps={steps}
						values={values}
						eyebrow="Reject"
						submitLabel="Reject course"
						pendingLabel="Rejecting…"
						isPending={isPending}
						onComplete={() => form.handleSubmit()}
						onCancel={() => onOpenChange(false)}
					/>
				)}
			</form.Subscribe>
		</FormDialog>
	);
}
