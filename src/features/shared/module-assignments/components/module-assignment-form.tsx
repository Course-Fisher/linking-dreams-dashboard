import { useStore } from "@tanstack/react-form";
import { useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { MultiFileUpload } from "#/components/shared/multi-file-upload";
import { StudentPickerField } from "#/components/shared/student-picker-field";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	AudienceArt,
	LessonBasicsArt,
	ResourceArt,
	ScheduleArt,
} from "#/features/shared/courses/components/stepper/illustrations";
import {
	WHOLE_COURSE_VALUE as EVERYONE_VALUE,
	isSpecificStudentsScope,
	SPECIFIC_STUDENTS_VALUE,
} from "#/features/shared/sections/constants";
import { useTargetableStudents } from "#/features/shared/sections/hooks";
import type { ICreateModuleAssignmentPayload } from "../schema";
import type { IModuleAssignment } from "../types";

const moduleAssignmentFormSchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string(),
	dueAt: z.string(),
	maxScore: z.union([
		z.number().min(1, "Max score must be at least 1"),
		z.undefined(),
	]),
	scope: z.string(),
});

type ModuleAssignmentValues = z.infer<typeof moduleAssignmentFormSchema>;

const AUDIENCE_OPTIONS = [
	{
		value: EVERYONE_VALUE,
		label: "Everyone in this class",
		description: "All students who can access this live class",
	},
	{
		value: SPECIFIC_STUDENTS_VALUE,
		label: "Specific students",
		description: "Pick individual enrolled students",
	},
];

interface ModuleAssignmentFormProps {
	initialValues?: IModuleAssignment;
	onSubmit: (values: Omit<ICreateModuleAssignmentPayload, "moduleId">) => void;
	isPending: boolean;
	onCancel?: () => void;
	courseId: string;
	presetStudentId?: string;
}

export function ModuleAssignmentForm({
	initialValues,
	onSubmit,
	isPending,
	onCancel,
	courseId,
	presetStudentId,
}: ModuleAssignmentFormProps) {
	const isEdit = !!initialValues;
	const students = useTargetableStudents({ courseId });

	const [files, setFiles] = useState<string[]>(
		() => initialValues?.files?.map((f) => f.url) ?? [],
	);
	const [studentIds, setStudentIds] = useState<string[]>(
		() => initialValues?.recipientIds ?? [],
	);

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			description: initialValues?.description ?? "",
			dueAt: initialValues?.dueAt ?? "",
			maxScore: initialValues?.maxScore ?? undefined,
			scope: initialValues?.recipientIds?.length
				? SPECIFIC_STUDENTS_VALUE
				: EVERYONE_VALUE,
		},
		validators: { onSubmit: moduleAssignmentFormSchema },
		onSubmit: async ({ value }) => {
			const { dueAt, maxScore, scope, ...rest } = value;
			onSubmit({
				...rest,
				dueAt: dueAt || undefined,
				maxScore: maxScore && maxScore > 0 ? maxScore : undefined,
				files: files.length > 0 ? files.map((url) => ({ url })) : undefined,
				studentIds: presetStudentId
					? [presetStudentId]
					: isSpecificStudentsScope(scope)
						? studentIds
						: [],
			});
		},
	});

	const scopeValue = useStore(form.store, (s) => s.values.scope);
	const showStudentPicker =
		!presetStudentId && isSpecificStudentsScope(scopeValue);

	function toggleStudent(id: string, checked: boolean) {
		setStudentIds((prev) =>
			checked ? [...prev, id] : prev.filter((s) => s !== id),
		);
	}

	const steps: StepDef<ModuleAssignmentValues>[] = [
		{
			key: "details",
			eyebrow: "Assignment",
			title: "What are students doing?",
			description: "Give the assignment a title and describe the task.",
			art: LessonBasicsArt,
			canAdvance: (v) => v.title.trim().length > 0,
			render: () => (
				<>
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="Assignment title"
								autoFocus
							/>
						)}
					</form.AppField>
					<form.AppField name="description">
						{(field) => (
							<field.TextareaField
								label="Description"
								placeholder="What should students do?"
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
			title: "Due date & scoring",
			description: "Optional, set a deadline and a max score.",
			art: ScheduleArt,
			canAdvance: () => true,
			render: () => (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="dueAt">
						{(field) => <field.DateTimeField label="Due date" disablePast />}
					</form.AppField>
					<form.AppField name="maxScore">
						{(field) => (
							<field.NumberField label="Max score" placeholder="100" min={0} />
						)}
					</form.AppField>
				</div>
			),
		},
		{
			key: "files",
			eyebrow: "Files",
			title: "Attach files (optional)",
			description: "Add any reference material students need for this task.",
			art: ResourceArt,
			canAdvance: () => true,
			render: () => (
				<MultiFileUpload
					files={files}
					onChange={setFiles}
					folder="linking-dreams/module-assignments"
				/>
			),
		},
	];

	if (!presetStudentId) {
		steps.push({
			key: "audience-choice",
			eyebrow: "Audience",
			title: "Who is this for?",
			description:
				"Assign it to everyone in this live class, or target specific (enrolled) students.",
			art: AudienceArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="scope">
					{(field) => (
						<field.RadioGroupField
							label="Audience"
							options={AUDIENCE_OPTIONS}
						/>
					)}
				</form.AppField>
			),
		});
	}

	if (showStudentPicker) {
		steps.push({
			key: "audience",
			eyebrow: "Audience",
			title: "Which students?",
			description: "Pick the students who should get this assignment.",
			art: AudienceArt,
			canAdvance: () => studentIds.length > 0,
			render: () => (
				<StudentPickerField
					students={students}
					value={studentIds}
					onToggle={toggleStudent}
					onReplace={setStudentIds}
				/>
			),
		});
	}

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => (
				<FormStepper<ModuleAssignmentValues>
					steps={steps}
					values={values}
					eyebrow={isEdit ? "Edit" : "Create"}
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
