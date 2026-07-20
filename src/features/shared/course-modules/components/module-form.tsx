import { useAppForm } from "#/components/form";
import { Button } from "#/components/ui/button";
import { moduleSchema } from "#/features/shared/course-modules/schema";
import type { ICreateModulePayload } from "#/features/shared/course-modules/services";
import type { ICourseModule } from "#/features/shared/course-modules/types";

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

	return (
		<form
			className="flex flex-col gap-4"
			onSubmit={(e) => {
				e.preventDefault();
				form.handleSubmit();
			}}
		>
			<h2 className="text-lg font-bold">
				{isEdit ? "Edit live class" : "Schedule a live class"}
			</h2>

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

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<form.AppField name="startTime">
					{(field) => <field.DateTimeField label="Start time" />}
				</form.AppField>
				<form.AppField name="endTime">
					{(field) => <field.DateTimeField label="End time" />}
				</form.AppField>
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<form.AppField name="joinClassUrl">
					{(field) => (
						<field.TextField label="Join class URL" placeholder="https://..." />
					)}
				</form.AppField>
				<form.AppField name="recordedClassUrl">
					{(field) => (
						<field.TextField label="Recording URL" placeholder="https://..." />
					)}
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

			<form.AppField name="isPublished">
				{(field) => (
					<field.SwitchField
						title="Published"
						description="Visible to enrolled students"
					/>
				)}
			</form.AppField>

			<div className="flex justify-end gap-2 pt-2">
				{onCancel && (
					<Button
						type="button"
						variant="ghost"
						onClick={onCancel}
						disabled={isPending}
					>
						Cancel
					</Button>
				)}
				<form.AppForm>
					<form.SubmitButton isPending={isPending}>
						{isEdit ? "Save" : "Create"}
					</form.SubmitButton>
				</form.AppForm>
			</div>
		</form>
	);
}
