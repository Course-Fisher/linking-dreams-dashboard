import { z } from "zod";
import { useAppForm } from "#/components/form";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import {
	FieldDescription,
	FieldGroup,
	FieldLegend,
	FieldSet,
} from "#/components/ui/field";
import type { IMember } from "../types";

const editSchema = z.object({
	name: z.string(),
	email: z.string(),
	password: z.string(),
	confirmPassword: z.string(),
	designation: z.string(),
	department: z.string(),
	lineManagerId: z.string(),
	role: z.string().min(1, "Select a role"),
});

const createSchema = editSchema
	.extend({
		name: z.string().min(1, "Full name is required"),
		email: z.string().email("Enter a valid email"),
		password: z.string().min(8, "Password must be at least 8 characters"),
	})
	.refine((value) => value.password === value.confirmPassword, {
		message: "Passwords don't match",
		path: ["confirmPassword"],
	});

export type MemberFormValues = {
	name: string;
	email: string;
	password: string;
	designation?: string;
	department?: string;
	lineManagerId?: string | null;
	role: string;
};

type Option = { label: string; value: string };

const FORM_ID = "member-form";

interface MemberFormDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	member?: IMember;
	roleOptions: Option[];
	memberOptions: Option[];
	onSubmit: (value: MemberFormValues) => void;
	isPending?: boolean;
}

export function MemberFormDialog({
	isOpen,
	onOpenChange,
	member,
	roleOptions,
	memberOptions,
	onSubmit,
	isPending,
}: MemberFormDialogProps) {
	const isEdit = !!member;

	const form = useAppForm({
		defaultValues: {
			name: member?.user.name ?? "",
			email: member?.user.email ?? "",
			password: "",
			confirmPassword: "",
			designation: member?.designation ?? "",
			department: member?.department ?? "",
			lineManagerId: member?.lineManagerId ?? "",
			role: member?.role ?? "member",
		},
		validators: { onSubmit: isEdit ? editSchema : createSchema },
		onSubmit: async ({ value }) => {
			onSubmit({
				name: value.name,
				email: value.email,
				password: value.password,
				designation: value.designation || undefined,
				department: value.department || undefined,
				lineManagerId: value.lineManagerId || (isEdit ? null : undefined),
				role: value.role,
			});
		},
	});

	return (
		<CreateDialogV2
			title={
				isEdit
					? `Edit ${member.user.name || member.user.email}`
					: "Add team member"
			}
			description={
				isEdit
					? "Staff details and role, course access comes from the role"
					: "Create the account and pass the credentials on yourself"
			}
			isOpen={isOpen}
			onOpenChange={onOpenChange}
			modal={false}
		>
			{roleOptions.length === 0 ? (
				<EmptyState title="No roles yet, create one before adding a member." />
			) : (
				<form
					id={FORM_ID}
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						form.handleSubmit();
					}}
					className="flex flex-col gap-6"
				>
					<FieldSet>
						<FieldLegend variant="label">Basic info</FieldLegend>
						<FieldGroup>
							{!isEdit && (
								<form.AppField name="name">
									{(field) => (
										<field.TextField
											label="Full name"
											placeholder="Jane Sharma"
										/>
									)}
								</form.AppField>
							)}
							<form.AppField name="designation">
								{(field) => (
									<field.TextField
										label="Designation"
										placeholder="Course Coordinator"
									/>
								)}
							</form.AppField>
							<form.AppField name="department">
								{(field) => (
									<field.TextField label="Department" placeholder="Academics" />
								)}
							</form.AppField>
							<form.AppField name="lineManagerId">
								{(field) => (
									<field.ComboboxField
										label="Line manager"
										items={memberOptions}
										placeholder="Search a team member"
										emptyText="No other members"
									/>
								)}
							</form.AppField>
						</FieldGroup>
					</FieldSet>

					{!isEdit && (
						<FieldSet>
							<FieldLegend variant="label">Account credentials</FieldLegend>
							<FieldDescription>
								No email is sent. Give these to the member yourself, they sign
								in with them straight away.
							</FieldDescription>
							<FieldGroup>
								<form.AppField name="email">
									{(field) => (
										<field.TextField
											label="Email address"
											placeholder="teammate@example.com"
										/>
									)}
								</form.AppField>
								<form.AppField name="password">
									{(field) => (
										<field.TextField
											label="Password"
											type="password"
											placeholder="At least 8 characters"
										/>
									)}
								</form.AppField>
								<form.AppField name="confirmPassword">
									{(field) => (
										<field.TextField
											label="Confirm password"
											type="password"
											placeholder="Re-enter the password"
										/>
									)}
								</form.AppField>
							</FieldGroup>
						</FieldSet>
					)}

					<FieldSet>
						<FieldLegend variant="label">Role</FieldLegend>
						<FieldDescription>
							The role carries both the permissions and the course access, edit
							the role itself to change either.
						</FieldDescription>
						<form.AppField name="role">
							{(field) => (
								<field.ComboboxField
									label="Role"
									items={roleOptions}
									placeholder="Search a role"
									emptyText="No roles found"
								/>
							)}
						</form.AppField>
					</FieldSet>

					<form.AppForm>
						<div className="flex justify-end gap-3">
							<form.SubmitButton formId={FORM_ID} isPending={isPending}>
								{isEdit ? "Save member" : "Create member"}
							</form.SubmitButton>
						</div>
					</form.AppForm>
				</form>
			)}
		</CreateDialogV2>
	);
}
