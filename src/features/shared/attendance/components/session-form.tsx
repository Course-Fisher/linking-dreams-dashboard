import { useAppForm } from "#/components/form";
import { sessionSchema } from "#/features/shared/attendance/schema";
import type { IClassSession } from "#/features/shared/attendance/types";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	LessonBasicsArt,
	LinkArt,
	ScheduleArt,
} from "#/features/shared/courses/components/stepper/illustrations";

interface SessionFormProps {
	initialValues?: IClassSession;
	onSubmit: (values: {
		title: string;
		scheduledAt: string;
		durationMinutes?: number;
		meetingUrl?: string;
	}) => void;
	isPending: boolean;
	/** Dismiss the surrounding dialog from the first step's Cancel. */
	onCancel?: () => void;
}

function toLocalInputValue(iso?: string) {
	if (!iso) return "";
	const date = new Date(iso);
	const pad = (n: number) => n.toString().padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

type SessionValues = {
	title: string;
	scheduledAt: string;
	durationMinutes: number;
	meetingUrl: string;
};

export function SessionForm({
	initialValues,
	onSubmit,
	isPending,
	onCancel,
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

	const steps: StepDef<SessionValues>[] = [
		{
			key: "details",
			eyebrow: "Details",
			title: "Name this session",
			description:
				"Give your live class a clear title so students know what to expect when it lands on their schedule.",
			art: LessonBasicsArt,
			canAdvance: (v) => v.title.trim().length > 0,
			render: () => (
				<form.AppField name="title">
					{(field) => (
						<field.TextField
							label="Title"
							placeholder="Live Q&A session"
							autoFocus
						/>
					)}
				</form.AppField>
			),
		},
		{
			key: "schedule",
			eyebrow: "Schedule",
			title: "When does it happen?",
			description:
				"Pick the date and time for the session, and optionally how long it runs so students can plan around it.",
			art: ScheduleArt,
			canAdvance: (v) => v.scheduledAt !== "",
			render: () => (
				<>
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
				</>
			),
		},
		{
			key: "link",
			eyebrow: "Link",
			title: "Add a meeting link",
			description:
				"Drop in the Google Meet, Zoom, or other link students will use to join. You can always add it later.",
			art: LinkArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="meetingUrl">
					{(field) => (
						<field.TextField
							label="Meeting link (Google Meet, Zoom, etc.)"
							placeholder="https://meet.google.com/..."
							type="url"
						/>
					)}
				</form.AppField>
			),
		},
	];

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => (
				<FormStepper<SessionValues>
					steps={steps}
					values={values}
					eyebrow={isEdit ? "Edit session" : "New session"}
					submitLabel={isEdit ? "Save changes" : "Create session"}
					pendingLabel={isEdit ? "Saving…" : "Creating…"}
					isPending={isPending}
					onComplete={() => form.handleSubmit()}
					onCancel={() => onCancel?.()}
				/>
			)}
		</form.Subscribe>
	);
}
