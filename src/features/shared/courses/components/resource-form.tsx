import { useStore } from "@tanstack/react-form";
import { useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { AttachmentImageUpload } from "#/components/shared/attachment-image-upload";
import { Checkbox } from "#/components/ui/checkbox";
import { FieldLabel } from "#/components/ui/field";
import {
	type ICreateResourcePayload,
	RESOURCE_TYPES,
} from "#/features/shared/courses/schema";
import type { IResource, ResourceType } from "#/features/shared/courses/types";
import { useLessonFieldOptions } from "#/features/shared/lessons/hooks";
import {
	buildScopeOptions,
	isSpecificStudentsScope,
	SCOPE_PREFIX,
	SPECIFIC_STUDENTS_VALUE,
	toScopePayload,
	WHOLE_COURSE_VALUE,
} from "#/features/shared/sections/constants";
import {
	useSectionOptions,
	useTargetableStudents,
} from "#/features/shared/sections/hooks";
import { FormStepper, type StepDef } from "./stepper/form-stepper";
import {
	AudienceArt,
	LessonContentArt,
	ResourceArt,
	VisibilityArt,
} from "./stepper/illustrations";

// Local form-values schema — a superset of the API payload (resourceSchema)
// with a few extra transient fields (body/dueAt/maxScore) that get folded
// into `metadata` on submit rather than sent to the backend as-is.
const resourceFormSchema = z.object({
	title: z.string().min(1, "Title is required"),
	type: z.enum(RESOURCE_TYPES),
	url: z.string(),
	description: z.string(),
	isFree: z.boolean(),
	body: z.string(),
	dueAt: z.string(),
	maxScore: z.number(),
	// Scope picker value: the whole-course sentinel, or a
	// `section:<id>` / `lesson:<id>` / `student:<id>` prefixed value. Only
	// surfaced when the form is given a `courseId`.
	scope: z.string(),
});

type ResourceValues = z.infer<typeof resourceFormSchema>;

interface ResourceFormProps {
	initialValues?: IResource;
	onSubmit: (values: ICreateResourcePayload) => void;
	isPending: boolean;
	/** Dismiss the surrounding dialog/drawer from the first step's Cancel. */
	onCancel?: () => void;
	/** Preselected type for new resources, e.g. "assignment" from that tab. */
	defaultType?: ResourceType;
	/**
	 * When set, adds a "Section" step so the resource can be course-wide or
	 * scoped to a section. Omit for section/student-scoped resource dialogs where
	 * the scope is already implied by the endpoint.
	 */
	courseId?: string;
	/** Preselected section for new resources, e.g. when created from a
	 * section's detail view. Falls back to "whole course" when omitted. */
	defaultSectionId?: string;
	/**
	 * Section detail view: the section scope is already implied by the endpoint,
	 * so instead of the full course/section/lesson picker, show a simple
	 * audience choice — "Everyone in this section" vs "Specific students" (from
	 * the course's enrolled students). Requires `courseId` for the student list.
	 */
	sectionScoped?: boolean;
	/**
	 * The section this resource is being created in, when the form is opened
	 * from a section's detail view. Enrollment can be partial, so this narrows
	 * the "Specific students" picker to the students enrolled in *this* section
	 * rather than everyone on the course.
	 */
	sectionId?: string;
}

const SECTION_AUDIENCE_OPTIONS = [
	{ value: WHOLE_COURSE_VALUE, label: "Everyone in this section" },
	{ value: SPECIFIC_STUDENTS_VALUE, label: "Specific students" },
];

const TYPE_OPTIONS: { label: string; value: ResourceType }[] = [
	{ label: "Link", value: "link" },
	{ label: "Text", value: "text" },
	{ label: "Image", value: "image" },
	{ label: "Video", value: "video" },
	{ label: "PDF / Document", value: "pdf" },
	{ label: "Assignment", value: "assignment" },
];

const ACCEPT_BY_TYPE: Partial<Record<ResourceType, string>> = {
	image: "image/*",
	video: "video/*",
	pdf: "application/pdf",
};

function MultiFileUpload({
	files,
	onChange,
	accept,
}: {
	files: string[];
	onChange: (files: string[]) => void;
	accept?: string;
}) {
	return (
		<div className="flex flex-col gap-3">
			{files.map((url, index) => (
				<AttachmentImageUpload
					// biome-ignore lint/suspicious/noArrayIndexKey: files are appended/removed by index, url can repeat
					key={index}
					value={url}
					onChange={(newUrl) => {
						const next = [...files];
						next[index] = newUrl;
						onChange(next);
					}}
					onRemove={() => onChange(files.filter((_, i) => i !== index))}
					accept={accept}
					folder="linking-dreams/resources"
				/>
			))}
			<AttachmentImageUpload
				key={files.length}
				value={undefined}
				onChange={(url) => onChange([...files, url])}
				onRemove={() => {}}
				accept={accept}
				folder="linking-dreams/resources"
				label="Add file"
			/>
		</div>
	);
}

export function ResourceForm({
	initialValues,
	onSubmit,
	isPending,
	onCancel,
	defaultType = "link",
	courseId,
	defaultSectionId,
	sectionScoped = false,
	sectionId,
}: ResourceFormProps) {
	const isEdit = !!initialValues;
	const metadata = initialValues?.metadata ?? {};
	const { options: sectionOptions } = useSectionOptions(courseId ?? "");
	const lessonOptions = useLessonFieldOptions(courseId ?? "");
	const students = useTargetableStudents({ courseId, sectionId });
	const scopeOptions = buildScopeOptions({
		sections: sectionOptions,
		lessons: lessonOptions,
		includeStudents: students.length > 0,
	});

	const [files, setFiles] = useState<string[]>(
		() => initialValues?.files?.map((f) => f.url) ?? [],
	);
	// Prefill the multi-student checklist from the row's currently-targeted
	// students (or the legacy single `studentId`) when editing.
	const [studentIds, setStudentIds] = useState<string[]>(
		() =>
			initialValues?.recipientIds ??
			(initialValues?.studentId ? [initialValues.studentId] : []),
	);

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			type: initialValues?.type ?? defaultType,
			url: initialValues?.url ?? "",
			description: initialValues?.description ?? "",
			isFree: initialValues?.isFree ?? false,
			body: typeof metadata.body === "string" ? metadata.body : "",
			dueAt: typeof metadata.dueAt === "string" ? metadata.dueAt : "",
			maxScore: typeof metadata.maxScore === "number" ? metadata.maxScore : 0,
			scope:
				initialValues?.recipientIds?.length || initialValues?.studentId
					? SPECIFIC_STUDENTS_VALUE
					: sectionScoped
						? WHOLE_COURSE_VALUE
						: initialValues?.lessonId
							? `${SCOPE_PREFIX.lesson}${initialValues.lessonId}`
							: initialValues?.sectionId
								? `${SCOPE_PREFIX.section}${initialValues.sectionId}`
								: defaultSectionId
									? `${SCOPE_PREFIX.section}${defaultSectionId}`
									: WHOLE_COURSE_VALUE,
		},
		validators: { onSubmit: resourceFormSchema },
		onSubmit: async ({ value }) => {
			const { body, dueAt, maxScore, scope, ...rest } = value;
			const nextMetadata: Record<string, unknown> = {};
			if (rest.type === "text") nextMetadata.body = body;
			if (rest.type === "assignment") {
				if (dueAt) nextMetadata.dueAt = dueAt;
				if (maxScore > 0) nextMetadata.maxScore = maxScore;
			}

			// Scope only applies to the course-level form (courseId set). Targeting
			// specific students sends `studentIds` instead of a single-scope field.
			const scopePayload = !courseId
				? {}
				: isSpecificStudentsScope(scope)
					? { studentIds }
					: toScopePayload(scope);

			onSubmit({
				...rest,
				metadata: nextMetadata,
				files: files.length > 0 ? files.map((url) => ({ url })) : undefined,
				...scopePayload,
			});
		},
	});

	const scopeValue = useStore(form.store, (s) => s.values.scope);
	const showStudentPicker = !!courseId && isSpecificStudentsScope(scopeValue);

	function toggleStudent(id: string, checked: boolean) {
		setStudentIds((prev) =>
			checked ? [...prev, id] : prev.filter((s) => s !== id),
		);
	}

	const steps: StepDef<ResourceValues>[] = [
		{
			key: "details",
			eyebrow: "Details",
			title: "What are you adding?",
			description: "Give the resource a title and pick its type.",
			art: ResourceArt,
			canAdvance: (v) => v.title.trim().length > 0,
			render: () => (
				<>
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="Resource title"
								autoFocus
							/>
						)}
					</form.AppField>

					<form.AppField name="type">
						{(field) => (
							<field.SelectField
								label="Type"
								placeholder="Select type"
								options={TYPE_OPTIONS}
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "description",
			eyebrow: "Description",
			title: "Describe it for students",
			description: "Optional — shown alongside the resource.",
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
			key: "content",
			eyebrow: "Content",
			title: "Add the content",
			description:
				"Attach files, paste a link, or write the material — depending on the type you chose.",
			art: LessonContentArt,
			multiline: true,
			fullWidth: true,
			canAdvance: () => true,
			render: () => (
				<form.Subscribe selector={(state) => state.values.type}>
					{(type) => {
						if (type === "link") {
							return (
								<form.AppField name="url">
									{(field) => (
										<field.TextField label="URL" placeholder="https://..." />
									)}
								</form.AppField>
							);
						}
						if (type === "text") {
							return (
								<form.AppField name="body">
									{(field) => (
										<field.RichTextField
											label="Content"
											description="Write the text content shown to students"
										/>
									)}
								</form.AppField>
							);
						}
						if (type === "assignment") {
							return (
								<>
									<form.AppField name="dueAt">
										{(field) => <field.DateTimeField label="Due date" />}
									</form.AppField>
									<form.AppField name="maxScore">
										{(field) => (
											<field.NumberField
												label="Max score"
												placeholder="100"
												min={0}
											/>
										)}
									</form.AppField>
									<FieldLabel>Attachment (optional)</FieldLabel>
									<MultiFileUpload files={files} onChange={setFiles} />
								</>
							);
						}
						return (
							<>
								<FieldLabel>Files</FieldLabel>
								<MultiFileUpload
									files={files}
									onChange={setFiles}
									accept={ACCEPT_BY_TYPE[type]}
								/>
							</>
						);
					}}
				</form.Subscribe>
			),
		},
		{
			key: "access",
			eyebrow: "Access",
			title: "Who can see this?",
			description:
				"Free resources are visible to everyone; otherwise students must be enrolled.",
			art: VisibilityArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="isFree">
					{(field) => (
						<field.SwitchField
							title="Free Resource"
							description="Visible to students without enrollment"
						/>
					)}
				</form.AppField>
			),
		},
	];

	if (sectionScoped) {
		steps.push({
			key: "audience-choice",
			eyebrow: "Audience",
			title: "Who is this for?",
			description:
				"Share it with everyone in this section, or target specific students.",
			art: AudienceArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="scope">
					{(field) => (
						<field.SelectField
							label="Audience"
							options={SECTION_AUDIENCE_OPTIONS}
						/>
					)}
				</form.AppField>
			),
		});
	}

	if (courseId && !sectionScoped) {
		steps.push({
			key: "section",
			eyebrow: "Scope",
			title: "Where does this belong?",
			description:
				"Keep it course-wide, or attach it to a specific section, lesson, or set of students so it only shows there.",
			art: VisibilityArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="scope">
					{(field) => (
						<field.SelectField
							label="Scope"
							placeholder="Whole course"
							options={scopeOptions}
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
			description: "Pick the students who should get this resource.",
			art: AudienceArt,
			canAdvance: () => studentIds.length > 0,
			render: () => (
				<div className="flex flex-col gap-2">
					<FieldLabel>Target students</FieldLabel>
					<div className="flex max-h-40 flex-col gap-1.5 overflow-y-auto rounded-md border p-2">
						{students.map((student) => (
							<label
								key={student.id}
								htmlFor={`resource-student-${student.id}`}
								className="flex items-center gap-2 text-sm"
							>
								<Checkbox
									id={`resource-student-${student.id}`}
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
				<FormStepper<ResourceValues>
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
