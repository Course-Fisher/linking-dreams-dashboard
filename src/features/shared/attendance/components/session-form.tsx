import { useAppForm } from "#/components/form";
import { FieldGroup } from "#/components/ui/field";
import { sessionSchema } from "#/features/shared/attendance/schema";
import type { IClassSession } from "#/features/shared/attendance/types";

interface SessionFormProps {
	initialValues?: IClassSession;
	onSubmit: (values: {
		title: string;
		scheduledAt: string;
		durationMinutes?: number;
		meetingUrl?: string;
	}) => void;
	isPending: boolean;
}

const FORM_ID = "session-form";

function toLocalInputValue(iso?: string) {
	if (!iso) return "";
	const date = new Date(iso);
	const pad = (n: number) => n.toString().padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function SessionForm({
	initialValues,
	onSubmit,
	isPending,
}: SessionFormProps) {
	const isEdit = !!initialValues;

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			scheduledAt: toLocalInputValue(initialValues?.scheduledAt),
			durationMinutes: initialValues?.durationMinutes ?? 0,
			meetingUrl: initialValues?.meetingUrl ?? "",
		},
		validators: { onSubmit: sessionSchema },
		onSubmit: async ({ value }) =>
			onSubmit({
				title: value.title,
				scheduledAt: new Date(value.scheduledAt).toISOString(),
				durationMinutes:
					value.durationMinutes > 0 ? value.durationMinutes : undefined,
				meetingUrl: value.meetingUrl || undefined,
			}),
	});

	return (
		<div className="flex flex-col gap-6">
			<form
				id={FORM_ID}
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.AppField name="title">
						{(field) => (
							<field.TextField label="Title" placeholder="Live Q&A session" />
						)}
					</form.AppField>

					<form.AppField name="scheduledAt">
						{(field) => (
							<field.TextField label="Date & time" type="datetime-local" />
						)}
					</form.AppField>

					<form.AppField name="durationMinutes">
						{(field) => (
							<field.NumberField
								label="Duration (minutes)"
								placeholder="60"
								min={0}
							/>
						)}
					</form.AppField>

					<form.AppField name="meetingUrl">
						{(field) => (
							<field.TextField
								label="Meeting link (Google Meet, Zoom, etc.)"
								placeholder="https://meet.google.com/..."
								type="url"
							/>
						)}
					</form.AppField>
				</FieldGroup>
			</form>

			<div className="flex justify-end gap-3">
				<form.AppForm>
					<form.SubmitButton formId={FORM_ID} isPending={isPending}>
						{isEdit ? "Save" : "Create"}
					</form.SubmitButton>
				</form.AppForm>
			</div>
		</div>
	);
}
