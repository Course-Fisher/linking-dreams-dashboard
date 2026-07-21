import { useAppForm } from "#/components/form";
import { moduleSchema } from "#/features/shared/course-modules/schema";
import type { ICreateModulePayload } from "#/features/shared/course-modules/services";
import type { ICourseModule } from "#/features/shared/course-modules/types";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	LessonBasicsArt,
	LinkArt,
	ScheduleArt,
	VisibilityArt,
} from "#/features/shared/courses/components/stepper/illustrations";

const STATUS_OPTIONS = [
	{ label: "Draft", value: "draft" },
	{ label: "Scheduled", value: "scheduled" },
	{ label: "Live", value: "live" },
	{ label: "Completed", value: "completed" },
	{ label: "Cancelled", value: "cancelled" },
];

interface ModuleFormProps {
	initialValues?: ICourseModule;
	onSubmit: (values: ICreateModulePayload) => void;
	isPending: boolean;
	onCancel?: () => void;
}

type ModuleValues = ICreateModulePayload;

export function ModuleForm({
	initialValues,
	onSubmit,
	isPending,
	onCancel,
}: ModuleFormProps) {
	const isEdit = !!initialValues;

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			description: initialValues?.description ?? "",
			joinClassUrl: initialValues?.joinClassUrl ?? "",
			recordedClassUrl: initialValues?.recordedClassUrl ?? "",
			startTime: initialValues?.startTime ?? "",
			endTime: initialValues?.endTime ?? "",
			isPublished: initialValues?.isPublished ?? false,
			status: initialValues?.status ?? "draft",
		},
		validators: { onSubmit: moduleSchema },
		onSubmit: async ({ value }) => onSubmit(value),
	});

	const steps: StepDef<ModuleValues>[] = [
		{
			key: "details",
			eyebrow: "Live class",
			title: "Name this live class",
			description:
				"Give it a clear title and, optionally, a short description.",
			art: LessonBasicsArt,
			canAdvance: (v) => v.title.trim().length > 0,
			render: () => (
				<>
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="Live class title"
								autoFocus
							/>
						)}
					</form.AppField>
					<form.AppField name="description">
						{(field) => (
							<field.TextareaField
								label="Description"
								placeholder="What will this session cover?"
								rows={3}
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "schedule",
			eyebrow: "Schedule",
			title: "When does it happen?",
			description: "Set the start and end time for this live class.",
			art: ScheduleArt,
			canAdvance: () => true,
			render: () => (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="startTime">
						{(field) => <field.DateTimeField label="Start time" />}
					</form.AppField>
					<form.AppField name="endTime">
						{(field) => <field.DateTimeField label="End time" />}
					</form.AppField>
				</div>
			),
		},
		{
			key: "links",
			eyebrow: "Links",
			title: "Where does it happen?",
			description:
				"Add the live join link and, once available, the recording link.",
			art: LinkArt,
			canAdvance: () => true,
			render: () => (
				<>
					<form.AppField name="joinClassUrl">
						{(field) => (
							<field.TextField
								label="Join class URL"
								placeholder="https://..."
							/>
						)}
					</form.AppField>
					<form.AppField name="recordedClassUrl">
						{(field) => (
							<field.TextField
								label="Recording URL"
								placeholder="https://..."
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "visibility",
			eyebrow: "Visibility",
			title: "Status & visibility",
			description:
				"Track this live class's status and control if students can see it.",
			art: VisibilityArt,
			canAdvance: () => true,
			render: () => (
				<>
					<form.AppField name="status">
						{(field) => (
							<field.SelectField
								label="Status"
								placeholder="Select status"
								options={STATUS_OPTIONS}
							/>
						)}
					</form.AppField>
					<form.AppField name="isPublished">
						{(field) => (
							<field.SwitchField
								title="Published"
								description="Visible to enrolled students"
							/>
						)}
					</form.AppField>
				</>
			),
		},
	];

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => (
				<FormStepper<ModuleValues>
					steps={steps}
					values={values}
					eyebrow={isEdit ? "Edit" : "Schedule"}
					submitLabel={isEdit ? "Save" : "Create"}
					pendingLabel={isEdit ? "Saving…" : "Creating…"}
					isPending={isPending}
					onComplete={() => form.handleSubmit()}
					onCancel={() => onCancel?.()}
				/>
			)}
		</form.Subscribe>
	);
}
