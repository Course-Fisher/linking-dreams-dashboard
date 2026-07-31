import { useAppForm } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import {
	REPORT_REASON_LABELS,
	REPORT_REASONS,
	type ReportReason,
} from "../constants";
import { useReportContent } from "../mutations";
import { reportSchema } from "../schema";

export function ReportDialog({
	open,
	onOpenChange,
	targetType,
	targetId,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	targetType: "thread" | "post";
	targetId: number;
}) {
	const report = useReportContent(() => onOpenChange(false));

	const form = useAppForm({
		defaultValues: { reason: "spam" as ReportReason, details: "" },
		validators: { onSubmit: reportSchema },
		onSubmit: ({ value }) =>
			report.mutateAsync({ ...value, targetType, targetId }),
	});

	return (
		<FormDialog
			title="Report content"
			description="Send this to a moderator for review"
			open={open}
			onOpenChange={onOpenChange}
			contentClassName="sm:max-w-lg"
		>
			<form
				className="flex flex-col gap-4"
				onSubmit={(e) => {
					e.preventDefault();
					form.handleSubmit();
				}}
			>
				<div>
					<h2 className="font-bold text-base">Report this {targetType}</h2>
					<p className="text-muted-foreground text-sm">
						Reporting queues it for a moderator. It stays visible until someone
						acts on it.
					</p>
				</div>

				<form.AppField name="reason">
					{(field) => (
						<field.SelectField
							label="Reason"
							options={REPORT_REASONS.map((value) => ({
								value,
								label: REPORT_REASON_LABELS[value],
							}))}
						/>
					)}
				</form.AppField>

				<form.AppField name="details">
					{(field) => (
						<field.TextareaField
							label="Details"
							placeholder="What's wrong with it? (optional)"
							rows={4}
						/>
					)}
				</form.AppField>

				<form.AppForm>
					<form.SubmitButton>Submit report</form.SubmitButton>
				</form.AppForm>
			</form>
		</FormDialog>
	);
}
