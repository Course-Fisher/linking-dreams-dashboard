import { useAppForm } from "#/components/form";
import { stripHtml } from "#/components/tiptap";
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
			description: "Give it a title, schedule, and status.",
			art: LessonBasicsArt,
			canAdvance: (v) =>
				v.title.trim().length > 0 &&
				!!v.startTime?.trim() &&
				!!v.endTime?.trim() &&
				!!v.status?.trim(),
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
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<form.AppField name="startTime">
							{(field) => <field.DateTimeField label="Start time" />}
						</form.AppField>
						<form.AppField name="endTime">
							{(field) => <field.DateTimeField label="End time" />}
						</form.AppField>
					</div>
					<form.AppField name="status">
						{(field) => (
							<field.SelectField
								label="Status"
								placeholder="Select status"
								options={STATUS_OPTIONS}
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "description",
			eyebrow: "Description",
			title: "What will this session cover?",
			description: "Add details for enrolled students.",
			art: ScheduleArt,
			fullWidth: true,
			multiline: true,
			canAdvance: (v) => stripHtml(v.description).trim().length > 0,
			render: () => (
				<form.AppField name="description">
					{(field) => (
						<field.RichTextField
							label="Description"
							minHeightClassName="min-h-[160px]"
						/>
					)}
				</form.AppField>
			),
		},
		{
			key: "links",
			eyebrow: "Links",
			title: "Where does it happen?",
			description:
				"Add the live join link and, once available, the recording link, both optional.",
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
