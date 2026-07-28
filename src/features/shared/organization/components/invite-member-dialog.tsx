import { useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { FieldGroup, FieldLegend, FieldSet } from "#/components/ui/field";
import type { IResourceScope } from "../types";
import { ScopeFields, type ScopeOptionSources } from "./scope-fields";

const inviteMemberSchema = z.object({
	email: z.string().email("Enter a valid email"),
	role: z.string().min(1, "Select a role"),
	designation: z.string(),
	department: z.string(),
	lineManagerId: z.string(),
});

type ComboboxOption = { label: string; value: string };

const INVITE_MEMBER_FORM_ID = "invite-member-form";

interface InviteMemberDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	roleOptions: ComboboxOption[];
	memberOptions: ComboboxOption[];
	scopeOptions: ScopeOptionSources;
	onSubmit: (value: {
		email: string;
		role: string;
		designation?: string;
		department?: string;
		lineManagerId?: string;
		scopes: Record<string, IResourceScope>;
	}) => void;
	isPending?: boolean;
}

export function InviteMemberDialog({
	isOpen,
	onOpenChange,
	roleOptions,
	memberOptions,
	scopeOptions,
	onSubmit,
	isPending,
}: InviteMemberDialogProps) {
	const [scopes, setScopes] = useState<Record<string, IResourceScope>>({});

	const form = useAppForm({
		defaultValues: {
			email: "",
			role: "member",
			designation: "",
			department: "",
			lineManagerId: "",
		},
		validators: { onSubmit: inviteMemberSchema },
		onSubmit: async ({ value }) => {
			onSubmit({
				email: value.email,
				role: value.role,
				designation: value.designation || undefined,
				department: value.department || undefined,
				lineManagerId: value.lineManagerId || undefined,
				scopes,
			});
		},
	});

	return (
		<CreateDialogV2
			title="Invite team member"
			description="Send an email invite, the recipient doesn't need an account yet"
			isOpen={isOpen}
			onOpenChange={onOpenChange}
			modal={false}
		>
			{roleOptions.length === 0 ? (
				<EmptyState title="No roles yet, create one before inviting a member." />
			) : (
				<form
					id={INVITE_MEMBER_FORM_ID}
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
							<form.AppField name="email">
								{(field) => (
									<field.TextField
										label="Email address"
										placeholder="teammate@example.com"
									/>
								)}
							</form.AppField>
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
										emptyText="No members yet"
									/>
								)}
							</form.AppField>
						</FieldGroup>
					</FieldSet>

					<FieldSet>
						<FieldLegend variant="label">Role</FieldLegend>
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

					<ScopeFields onChange={setScopes} options={scopeOptions} />

					<form.AppForm>
						<div className="flex justify-end gap-3">
							<form.SubmitButton
								formId={INVITE_MEMBER_FORM_ID}
								isPending={isPending}
							>
								Send invite
							</form.SubmitButton>
						</div>
					</form.AppForm>
				</form>
			)}
		</CreateDialogV2>
	);
}
