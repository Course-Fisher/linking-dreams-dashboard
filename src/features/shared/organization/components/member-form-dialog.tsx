import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { FieldGroup } from "#/components/ui/field";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import type { IMember } from "../types";
import {
	MemberCredentialsArt,
	MemberProfileArt,
	RolePermissionsArt,
} from "./organization-illustrations";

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

type MemberFormShape = z.infer<typeof editSchema>;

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

	const steps: StepDef<MemberFormShape>[] = [];

	if (!isEdit) {
		steps.push({
			key: "credentials",
			eyebrow: "Account",
			title: "Create the sign-in",
			description:
				"No email is sent. Give these to the member yourself, they can sign in straight away.",
			art: MemberCredentialsArt,
			canAdvance: (v) =>
				v.name.trim().length > 0 &&
				/^\S+@\S+\.\S+$/.test(v.email) &&
				v.password.length >= 8 &&
				v.password === v.confirmPassword,
			render: () => (
				<FieldGroup>
					<form.AppField name="name">
						{(field) => (
							<field.TextField
								label="Full name"
								placeholder="Jane Sharma"
								autoFocus
							/>
						)}
					</form.AppField>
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
			),
		});
	}

	steps.push({
		key: "profile",
		eyebrow: "Profile",
		title: "Where they sit",
		description: "Job title, department, and who they report to. All optional.",
		art: MemberProfileArt,
		canAdvance: () => true,
		render: () => (
			<FieldGroup>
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
		),
	});

	steps.push({
		key: "role",
		eyebrow: "Access",
		title: "Pick their role",
		description:
			"The role carries both the permissions and the course access, edit the role itself to change either.",
		art: RolePermissionsArt,
		canAdvance: (v) => v.role.trim().length > 0,
		render: () => (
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
		),
	});

	return (
		<FormDialog
			title={isEdit ? "Edit member" : "Add member"}
			description="Staff details and role"
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			{roleOptions.length === 0 ? (
				<EmptyState title="No roles yet, create one before adding a member." />
			) : (
				<form.Subscribe selector={(s) => s.values}>
					{(values) => (
						<FormStepper<MemberFormShape>
							steps={steps}
							values={values}
							eyebrow={isEdit ? "Edit" : "Add"}
							submitLabel={isEdit ? "Save" : "Create member"}
							pendingLabel={isEdit ? "Saving…" : "Creating…"}
							isPending={!!isPending}
							onComplete={() => form.handleSubmit()}
							onCancel={() => onOpenChange(false)}
						/>
					)}
				</form.Subscribe>
			)}
		</FormDialog>
	);
}
