import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { StudentPickerField } from "#/components/shared/student-picker-field";
import { fetchCourses } from "#/features/admin/courses/services";
import { getEnrollmentInstructorOptions } from "#/features/admin/enrollments/queries";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	AudienceArt,
	LessonContentArt,
} from "#/features/shared/courses/components/stepper/illustrations";
import { useBroadcastNotification } from "#/features/shared/notifications/mutations";
import { getSendableNotificationTypesOptions } from "#/features/shared/notifications/queries";
import {
	type ICreateNotificationPayload,
	NOTIFICATION_AUDIENCES,
} from "#/features/shared/notifications/schema";
import { getUsersOptions } from "#/features/shared/organization/queries";

type Audience = (typeof NOTIFICATION_AUDIENCES)[number];

const AUDIENCE_OPTIONS: {
	value: Audience;
	label: string;
	description: string;
}[] = [
	{
		value: "students",
		label: "Specific students",
		description: "Pick individual people",
	},
	{
		value: "course",
		label: "Enrolled in a course",
		description: "Everyone enrolled in one course",
	},
	{
		value: "category",
		label: "Enrolled in a category",
		description: "Everyone enrolled in any course under a category",
	},
	{
		value: "instructor",
		label: "Enrolled with an instructor",
		description: "Everyone enrolled in any course this instructor teaches",
	},
	{
		value: "unenrolled",
		label: "Not enrolled anywhere",
		description: "Students with no enrollments at all",
	},
	{
		value: "all_students",
		label: "All students",
		description: "Every student account on the platform",
	},
	{
		value: "all_instructors",
		label: "All instructors",
		description: "Every instructor account on the platform",
	},
];

const schema = z
	.object({
		type: z.string().min(1),
		audience: z.enum(NOTIFICATION_AUDIENCES),
		courseId: z.string(),
		categoryId: z.string(),
		instructorId: z.string(),
		message: z.string().min(1, "Message is required").max(500),
		imageUrl: z.string(),
	})
	.refine((v) => v.audience !== "course" || v.courseId.length > 0, {
		message: "Pick a course",
		path: ["courseId"],
	})
	.refine((v) => v.audience !== "category" || v.categoryId.length > 0, {
		message: "Pick a category",
		path: ["categoryId"],
	})
	.refine((v) => v.audience !== "instructor" || v.instructorId.length > 0, {
		message: "Pick an instructor",
		path: ["instructorId"],
	});

type SendNotificationValues = z.infer<typeof schema>;

export function SendNotificationDialog({
	isOpen,
	onOpenChange,
}: {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const { data: users = [] } = useQuery(getUsersOptions());
	const { data: sendableTypes = [] } = useQuery(
		getSendableNotificationTypesOptions("admin"),
	);
	const { data: categories = [] } = useQuery(getCategoriesOptions());
	const { data: courses } = useQuery({
		queryKey: ["admin", "notifications", "course-options"] as const,
		queryFn: () => fetchCourses({ limit: 100 }),
	});
	const { data: instructorOptions = [] } = useQuery(
		getEnrollmentInstructorOptions(),
	);
	const mutation = useBroadcastNotification();

	const [studentIds, setStudentIds] = useState<string[]>([]);

	function toggleStudent(id: string, checked: boolean) {
		setStudentIds((prev) =>
			checked ? [...prev, id] : prev.filter((s) => s !== id),
		);
	}

	const form = useAppForm({
		defaultValues: {
			type: "announcement",
			audience: "students" as Audience,
			courseId: "",
			categoryId: "",
			instructorId: "",
			message: "",
			imageUrl: "",
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			await mutation.mutateAsync({
				type: value.type as ICreateNotificationPayload["type"],
				message: value.message,
				imageUrl: value.imageUrl || undefined,
				audience: value.audience,
				studentIds: value.audience === "students" ? studentIds : undefined,
				courseId:
					value.audience === "course" ? Number(value.courseId) : undefined,
				categoryId:
					value.audience === "category" ? Number(value.categoryId) : undefined,
				instructorId:
					value.audience === "instructor" ? value.instructorId : undefined,
			});
			onOpenChange(false);
			form.reset();
			setStudentIds([]);
		},
	});

	const audience = useStore(form.store, (s) => s.values.audience);

	const studentOptions = users.map((user) => ({
		id: user.id,
		name: user.name,
		email: user.email,
		image: user.image,
	}));
	const courseOptions = (courses?.data ?? []).map((course) => ({
		label: course.title,
		value: String(course.id),
	}));
	const categoryOptions = categories.map((category) => ({
		label: category.title,
		value: String(category.id),
	}));
	const typeOptions = sendableTypes;

	const steps: StepDef<SendNotificationValues>[] = [
		{
			key: "type-audience",
			eyebrow: "Type",
			title: "What is this, and who's it for?",
			description: "Sets the badge shown in their notification bell.",
			art: AudienceArt,
			canAdvance: (v) => v.type.length > 0,
			render: () => (
				<>
					<form.AppField name="type">
						{(field) => (
							<field.ComboboxField
								label="Type"
								placeholder="Search types…"
								items={typeOptions}
							/>
						)}
					</form.AppField>
					<form.AppField name="audience">
						{(field) => (
							<field.SelectField
								label="Audience"
								options={AUDIENCE_OPTIONS}
								description={
									AUDIENCE_OPTIONS.find((o) => o.value === audience)
										?.description
								}
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "recipients",
			eyebrow: "Recipients",
			title: "Who exactly?",
			description: "Narrow the audience you just picked down to the people.",
			art: AudienceArt,
			canAdvance: (v) => {
				if (v.audience === "students") return studentIds.length > 0;
				if (v.audience === "course") return v.courseId.length > 0;
				if (v.audience === "category") return v.categoryId.length > 0;
				if (v.audience === "instructor") return v.instructorId.length > 0;
				return true;
			},
			render: () => {
				if (audience === "students") {
					return (
						<StudentPickerField
							label="Recipients"
							students={studentOptions}
							value={studentIds}
							onToggle={toggleStudent}
							onReplace={setStudentIds}
						/>
					);
				}
				if (audience === "course") {
					return (
						<form.AppField name="courseId">
							{(field) => (
								<field.ComboboxField
									label="Course"
									placeholder="Search courses…"
									items={courseOptions}
								/>
							)}
						</form.AppField>
					);
				}
				if (audience === "category") {
					return (
						<form.AppField name="categoryId">
							{(field) => (
								<field.ComboboxField
									label="Category"
									placeholder="Search categories…"
									items={categoryOptions}
								/>
							)}
						</form.AppField>
					);
				}
				if (audience === "instructor") {
					return (
						<form.AppField name="instructorId">
							{(field) => (
								<field.ComboboxField
									label="Instructor"
									placeholder="Search instructors…"
									items={instructorOptions}
								/>
							)}
						</form.AppField>
					);
				}
				return (
					<p className="text-sm text-muted-foreground">
						{AUDIENCE_OPTIONS.find((o) => o.value === audience)?.description}:
						nothing to pick, this resolves automatically when it's sent.
					</p>
				);
			},
		},
		{
			key: "message",
			eyebrow: "Message",
			title: "Write the message",
			description:
				"An image is optional, a plain text notification works too.",
			art: LessonContentArt,
			canAdvance: (v) => v.message.trim().length > 0,
			multiline: true,
			fullWidth: true,
			render: () => (
				<>
					<form.AppField name="message">
						{(field) => (
							<field.TextareaField
								label="Message"
								rows={6}
								placeholder="What should they see?"
							/>
						)}
					</form.AppField>
					<form.AppField name="imageUrl">
						{(field) => (
							<field.AttachmentImageField
								label="Image (optional)"
								folder="linking-dreams/notifications"
								uploadLabel="Attach an image"
							/>
						)}
					</form.AppField>
				</>
			),
		},
	];

	return (
		<FormDialog
			title="Send a notification"
			description="Delivered immediately to everyone in the chosen audience."
			open={isOpen}
			onOpenChange={onOpenChange}
			modal={false}
		>
			<form.Subscribe selector={(s) => s.values}>
				{(values) => (
					<FormStepper<SendNotificationValues>
						steps={steps}
						values={values}
						eyebrow="Send"
						submitLabel="Send"
						pendingLabel="Sending…"
						isPending={mutation.isPending}
						onComplete={() => form.handleSubmit()}
						onCancel={() => onOpenChange(false)}
					/>
				)}
			</form.Subscribe>
		</FormDialog>
	);
}
