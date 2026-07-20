import { useStore } from "@tanstack/react-form";
import { useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { AttachmentImageUpload } from "#/components/shared/attachment-image-upload";
import { Button } from "#/components/ui/button";
import { Checkbox } from "#/components/ui/checkbox";
import { FieldLabel } from "#/components/ui/field";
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

const AUDIENCE_OPTIONS = [
	{ value: EVERYONE_VALUE, label: "Everyone in this live class" },
	{ value: SPECIFIC_STUDENTS_VALUE, label: "Specific students" },
];

interface ModuleAssignmentFormProps {
	initialValues?: IModuleAssignment;
	onSubmit: (values: Omit<ICreateModuleAssignmentPayload, "moduleId">) => void;
	isPending: boolean;
	onCancel?: () => void;
	courseId: string;
}

export function ModuleAssignmentForm({
	initialValues,
	onSubmit,
	isPending,
	onCancel,
	courseId,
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

	return (
		<form
			className="flex flex-col gap-4"
			onSubmit={(e) => {
				e.preventDefault();
				form.handleSubmit();
			}}
		>
			<h2 className="text-lg font-bold">
				{isEdit ? "Edit assignment" : "Create assignment"}
			</h2>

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
						folder="linking-dreams/module-assignments"
					/>
				))}
				<AttachmentImageUpload
					key={files.length}
					value={undefined}
					onChange={(url) => setFiles([...files, url])}
					onRemove={() => {}}
					folder="linking-dreams/module-assignments"
					label="Add file"
				/>
			</div>

			<form.AppField name="scope">
				{(field) => (
					<field.RadioGroupField label="Audience" options={AUDIENCE_OPTIONS} />
				)}
			</form.AppField>

			{showStudentPicker && (
				<div className="flex flex-col gap-2">
					<FieldLabel>Target students</FieldLabel>
					<div className="flex max-h-40 flex-col gap-1.5 overflow-y-auto rounded-md border p-2">
						{students.map((student) => (
							<label
								key={student.id}
								htmlFor={`module-assignment-student-${student.id}`}
								className="flex items-center gap-2 text-sm"
							>
								<Checkbox
									id={`module-assignment-student-${student.id}`}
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
			)}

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
