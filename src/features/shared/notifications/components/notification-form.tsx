import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useAppForm } from "#/components/form";
import { FieldGroup, FieldSeparator } from "#/components/ui/field";
import {
	getAdminDashboardCoursesOptions,
	getInstructorDashboardCoursesOptions,
} from "#/features/shared/courses/queries";
import {
	type ISendNotificationPayload,
	sendNotificationSchema,
} from "#/features/shared/notifications/schema";
import type { INotification } from "#/features/shared/notifications/types";
import {
	getAdminDashboardStudentsOptions,
	getInstructorDashboardStudentsOptions,
} from "#/features/shared/students/queries";

interface NotificationFormProps {
	initialValues?: INotification;
	onSubmit: (values: ISendNotificationPayload) => void;
	isPending: boolean;
	role: "admin" | "instructor";
}

const typeOptions = [
	{ label: "Info", value: "info" },
	{ label: "Success", value: "success" },
	{ label: "Warning", value: "warning" },
	{ label: "Error", value: "error" },
];

export function NotificationForm({
	initialValues,
	onSubmit,
	isPending,
	role,
}: NotificationFormProps) {
	const isEdit = !!initialValues;

	const form = useAppForm({
		defaultValues: {
			title: "",
			message: "",
			type: "info" as ISendNotificationPayload["type"],
			recipientType: "course" as ISendNotificationPayload["recipientType"],
			courseId: "",
			studentId: "",
		},
		validators: { onSubmit: sendNotificationSchema },
		onSubmit: async ({ value }) => onSubmit(value),
	});

	const recipientType = useStore(
		form.store,
		(state) => state.values.recipientType,
	);

	const { data: adminCourses, isLoading: isAdminCoursesLoading } = useQuery({
		...getAdminDashboardCoursesOptions(),
		enabled: role === "admin" && recipientType === "course",
	});
	const { data: instructorCourses, isLoading: isInstructorCoursesLoading } =
		useQuery({
			...getInstructorDashboardCoursesOptions(),
			enabled: role === "instructor" && recipientType === "course",
		});
	const courses = role === "admin" ? adminCourses : instructorCourses;
	const isCoursesLoading =
		role === "admin" ? isAdminCoursesLoading : isInstructorCoursesLoading;

	const { data: adminStudents, isLoading: isAdminStudentsLoading } = useQuery({
		...getAdminDashboardStudentsOptions(),
		enabled: role === "admin" && recipientType === "student",
	});
	const { data: instructorStudents, isLoading: isInstructorStudentsLoading } =
		useQuery({
			...getInstructorDashboardStudentsOptions(),
			enabled: role === "instructor" && recipientType === "student",
		});
	const students = role === "admin" ? adminStudents : instructorStudents;
	const isStudentsLoading =
		role === "admin" ? isAdminStudentsLoading : isInstructorStudentsLoading;

	const courseOptions = useMemo(
		() => (courses?.data ?? []).map((c) => ({ label: c.title, value: c.id })),
		[courses],
	);
	const studentOptions = useMemo(
		() => (students?.data ?? []).map((s) => ({ label: s.name, value: s.id })),
		[students],
	);

	const recipientOptions = useMemo(
		() => [
			...(role === "admin" ? [{ label: "Everyone", value: "all" }] : []),
			{ label: "Entire Course", value: "course" },
			{ label: "Specific Student", value: "student" },
		],
		[role],
	);

	return (
		<div className="flex flex-col gap-6">
			<form
				id="notification-form"
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="Notification title"
								autoFocus
							/>
						)}
					</form.AppField>

					<form.AppField name="message">
						{(field) => (
							<field.TextareaField
								label="Message"
								placeholder="Type your message here..."
								rows={5}
							/>
						)}
					</form.AppField>

					<FieldSeparator />

					<p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
						Delivery
					</p>

					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<form.AppField name="type">
							{(field) => (
								<field.SelectField
									label="Alert Type"
									placeholder="Select type"
									options={typeOptions}
								/>
							)}
						</form.AppField>

						<form.AppField name="recipientType">
							{(field) => (
								<field.SelectField
									label="Send To"
									placeholder="Select recipient"
									options={recipientOptions}
								/>
							)}
						</form.AppField>
					</div>

					{recipientType === "course" && (
						<form.AppField name="courseId">
							{(field) => (
								<field.ComboboxField
									label="Select Course"
									items={courseOptions}
									placeholder="Select a course..."
									searchPlaceholder="Search courses..."
									isLoading={isCoursesLoading}
								/>
							)}
						</form.AppField>
					)}

					{recipientType === "student" && (
						<form.AppField name="studentId">
							{(field) => (
								<field.ComboboxField
									label="Select Student"
									items={studentOptions}
									placeholder="Select a student..."
									searchPlaceholder="Search students..."
									isLoading={isStudentsLoading}
								/>
							)}
						</form.AppField>
					)}
				</FieldGroup>
			</form>

			<form.AppForm>
				<div className="flex justify-end gap-3">
					<form.SubmitButton formId="notification-form" isPending={isPending}>
						{isEdit ? "Update Notification" : "Send Notification"}
					</form.SubmitButton>
				</div>
			</form.AppForm>
		</div>
	);
}
