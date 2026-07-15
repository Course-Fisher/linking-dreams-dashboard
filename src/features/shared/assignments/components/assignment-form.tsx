import { useStore } from "@tanstack/react-form";
import { useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { AttachmentImageUpload } from "#/components/shared/attachment-image-upload";
import { Checkbox } from "#/components/ui/checkbox";
import { FieldLabel } from "#/components/ui/field";
import {
	WHOLE_COURSE_VALUE as EVERYONE_VALUE,
	isSpecificStudentsScope,
	SPECIFIC_STUDENTS_VALUE,
} from "#/features/shared/sections/constants";
import { useTargetableStudents } from "#/features/shared/sections/hooks";
import {
	FormStepper,
	type StepDef,
} from "../../courses/components/stepper/form-stepper";
import {
	AudienceArt,
	LessonContentArt,
	ResourceArt,
	VisibilityArt,
} from "../../courses/components/stepper/illustrations";
import type { ICreateAssignmentPayload } from "../schema";
import type { IAssignment } from "../types";

const assignmentFormSchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string(),
	dueAt: z.string(),
	maxScore: z.number(),
	isFree: z.boolean(),
	scope: z.string(),
});

type AssignmentValues = z.infer<typeof assignmentFormSchema>;

const AUDIENCE_OPTIONS = [
	{ value: EVERYONE_VALUE, label: "Everyone in this lesson" },
	{ value: SPECIFIC_STUDENTS_VALUE, label: "Specific students" },
];

interface AssignmentFormProps {
	initialValues?: IAssignment;
	onSubmit: (values: Omit<ICreateAssignmentPayload, "lessonId">) => void;
	isPending: boolean;
	onCancel?: () => void;
	courseId: string;
	sectionId: string;
}

export function AssignmentForm({
	initialValues,
	onSubmit,
	isPending,
	onCancel,
	courseId,
	sectionId,
}: AssignmentFormProps) {
	const isEdit = !!initialValues;
	const students = useTargetableStudents({ courseId, sectionId });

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
			maxScore: initialValues?.maxScore ?? 0,
			isFree: initialValues?.isFree ?? false,
			scope: initialValues?.recipientIds?.length
				? SPECIFIC_STUDENTS_VALUE
				: EVERYONE_VALUE,
		},
		validators: { onSubmit: assignmentFormSchema },
		onSubmit: async ({ value }) => {
			const { dueAt, maxScore, scope, ...rest } = value;
			onSubmit({
				...rest,
				dueAt: dueAt || undefined,
				maxScore: maxScore > 0 ? maxScore : undefined,
				files: files.length > 0 ? files.map((url) => ({ url })) : undefined,
				studentIds: isSpecificStudentsScope(scope) ? studentIds : [],
			});
		},
	});

	const scopeValue = useStore(form.store, (s) => s.values.scope);
	const showStudentPicker = isSpecificStudentsScope(scopeValue);

	function toggleStudent(id: string, checked: boolean) {
		setStudentIds((prev) =>
			checked ? [...prev, id] : prev.filter((s) => s !== id),
		);
	}

	const steps: StepDef<AssignmentValues>[] = [
		{
			key: "details",
			eyebrow: "Details",
			title: "What's the assignment?",
			description: "Give it a title students will recognize.",
			art: ResourceArt,
			canAdvance: (v) => v.title.trim().length > 0,
			render: () => (
				<form.AppField name="title">
					{(field) => (
						<field.TextField
							label="Title"
							placeholder="Assignment title"
							autoFocus
						/>
					)}
				</form.AppField>
			),
		},
		{
			key: "instructions",
			eyebrow: "Instructions",
			title: "Describe the work",
			description: "Shown to students alongside the assignment.",
			art: LessonContentArt,
			canAdvance: () => true,
			multiline: true,
			fullWidth: true,
			render: () => (
				<form.AppField name="description">
					{(field) => <field.RichTextField />}
				</form.AppField>
			),
		},
		{
			key: "grading",
			eyebrow: "Grading",
			title: "Due date & scoring",
			description: "Optional, leave blank for no due date or max score.",
			art: LessonContentArt,
			canAdvance: () => true,
			render: () => (
				<>
					<form.AppField name="dueAt">
						{(field) => <field.DateTimeField label="Due date" />}
					</form.AppField>
					<form.AppField name="maxScore">
						{(field) => (
							<field.NumberField label="Max score" placeholder="100" min={0} />
						)}
					</form.AppField>
					<FieldLabel>Attachment (optional)</FieldLabel>
					<div className="flex flex-col gap-3">
						{files.map((url, index) => (
							<AttachmentImageUpload
								// biome-ignore lint/suspicious/noArrayIndexKey: files are appended/removed by index, url can repeat
								key={index}
								value={url}
								onChange={(newUrl) => {
									const next = [...files];
									next[index] = newUrl;
									setFiles(next);
								}}
								onRemove={() => setFiles(files.filter((_, i) => i !== index))}
								folder="linking-dreams/assignments"
							/>
						))}
						<AttachmentImageUpload
							key={files.length}
							value={undefined}
							onChange={(url) => setFiles([...files, url])}
							onRemove={() => {}}
							folder="linking-dreams/assignments"
							label="Add file"
						/>
					</div>
				</>
			),
		},
		{
			key: "access",
			eyebrow: "Access",
			title: "Who can see this?",
			description:
				"Free assignments are visible to everyone; otherwise students must be enrolled.",
			art: VisibilityArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="isFree">
					{(field) => (
						<field.SwitchField
							title="Free Assignment"
							description="Visible to students without enrollment"
						/>
					)}
				</form.AppField>
			),
		},
		{
			key: "audience-choice",
			eyebrow: "Audience",
			title: "Who is this for?",
			description:
				"Share it with everyone in this lesson, or target specific (enrolled) students.",
			art: AudienceArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="scope">
					{(field) => (
						<field.SelectField label="Audience" options={AUDIENCE_OPTIONS} />
					)}
				</form.AppField>
			),
		},
	];

	if (showStudentPicker) {
		steps.push({
			key: "audience",
			eyebrow: "Audience",
			title: "Which students?",
			description: "Pick the students who should get this assignment.",
			art: AudienceArt,
			canAdvance: (_v) => studentIds.length > 0,
			render: () => (
				<div className="flex flex-col gap-2">
					<FieldLabel>Target students</FieldLabel>
					<div className="flex max-h-40 flex-col gap-1.5 overflow-y-auto rounded-md border p-2">
						{students.map((student) => (
							<label
								key={student.id}
								htmlFor={`assignment-student-${student.id}`}
								className="flex items-center gap-2 text-sm"
							>
								<Checkbox
									id={`assignment-student-${student.id}`}
									checked={studentIds.includes(student.id)}
									onCheckedChange={(checked) =>
										toggleStudent(student.id, checked === true)
									}
								/>
								{student.name}
							</label>
						))}
					</div>
				</div>
			),
		});
	}

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => (
				<FormStepper<AssignmentValues>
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
