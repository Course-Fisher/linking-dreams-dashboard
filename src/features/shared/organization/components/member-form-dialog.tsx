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

const USERNAME_PATTERN = /^[a-zA-Z0-9_.]+$/;

const usernameField = z
	.string()
	.min(3, "Username must be at least 3 characters")
	.max(30, "Username must be at most 30 characters")
	.regex(
		USERNAME_PATTERN,
		"Letters, numbers, underscores and dots only, no spaces",
	);

const editSchema = z.object({
	name: z.string(),
	username: z.union([usernameField, z.literal("")]),
	password: z.string(),
	role: z.string().min(1, "Select a role"),
});

const createSchema = editSchema.extend({
	name: z.string().min(1, "Full name is required"),
	password: z.string().min(8, "Password must be at least 8 characters"),
});

type MemberFormShape = z.infer<typeof editSchema>;

export type MemberFormValues = {
	name: string;
	username?: string;
	password: string;
	role: string;
};

type Option = { label: string; value: string };

interface MemberFormDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	member?: IMember;
	roleOptions: Option[];
	onSubmit: (value: MemberFormValues) => void;
	isPending?: boolean;
}

export function MemberFormDialog({
	isOpen,
	onOpenChange,
	member,
	roleOptions,
	onSubmit,
	isPending,
}: MemberFormDialogProps) {
	const isEdit = !!member;

	const form = useAppForm({
		defaultValues: {
			name: member?.user.name ?? "",
			username: member?.username ?? "",
			password: "",
			role: member?.role ?? "member",
		},
		validators: { onSubmit: isEdit ? editSchema : createSchema },
		onSubmit: async ({ value }) => {
			onSubmit({
				name: value.name,
				username: value.username || undefined,
				password: value.password,
				role: value.role,
			});
		},
	});

	const roleField = (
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
	);

	const steps: StepDef<MemberFormShape>[] = [];

	if (isEdit) {
		steps.push({
			key: "member",
			eyebrow: "Member",
			title: "Edit member",
			description:
				"Change their sign-in name, set a new password, or move them to another role.",
			art: MemberProfileArt,
			canAdvance: (v) =>
				v.role.trim().length > 0 &&
				(v.username === "" || USERNAME_PATTERN.test(v.username)) &&
				(v.password === "" || v.password.length >= 8),
			render: () => (
				<FieldGroup>
					<form.AppField name="username">
						{(field) => (
							<field.TextField
								label="Username"
								placeholder="jane.sharma"
								description="What they type to sign in. Changing it signs them in under the new name from now on."
							/>
						)}
					</form.AppField>
					<form.AppField name="password">
						{(field) => (
							<field.TextField
								label="New password"
								type="text"
								placeholder="Leave blank to keep the current one"
							/>
						)}
					</form.AppField>
					{roleField}
				</FieldGroup>
			),
		});
	} else {
		steps.push({
			key: "credentials",
			eyebrow: "Account",
			title: "Create the sign-in",
			description:
				"No email is sent. Give the username and password to the member yourself, they sign in with those at the admin console.",
			art: MemberCredentialsArt,
			canAdvance: (v) =>
				v.name.trim().length > 0 &&
				USERNAME_PATTERN.test(v.username) &&
				v.username.length >= 3 &&
				v.password.length >= 8,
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
					<form.AppField name="username">
						{(field) => (
							<field.TextField
								label="Username"
								placeholder="jane.sharma"
								description="What they type to sign in. Not case-sensitive."
							/>
						)}
					</form.AppField>
					<form.AppField name="password">
						{(field) => (
							<field.TextField
								label="Password"
								type="text"
								placeholder="At least 8 characters"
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
			render: () => roleField,
		});
	}

	return (
		<FormDialog
			title={isEdit ? "Edit member" : "Add member"}
			description="Staff details and role"
			open={isOpen}
			onOpenChange={onOpenChange}
			modal={false}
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
