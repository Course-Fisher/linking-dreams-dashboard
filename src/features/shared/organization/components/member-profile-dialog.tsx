import { useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { FieldGroup, FieldLegend, FieldSet } from "#/components/ui/field";
import type { IMember, IResourceScope } from "../types";
import { ScopeFields, type ScopeOptionSources } from "./scope-fields";

const profileSchema = z.object({
	designation: z.string(),
	department: z.string(),
	lineManagerId: z.string(),
	role: z.string().min(1, "Select a role"),
});

type Option = { label: string; value: string };

const FORM_ID = "member-profile-form";

interface MemberProfileDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	member: IMember;
	roleOptions: Option[];
	memberOptions: Option[];
	scopeOptions: ScopeOptionSources;
	onSubmit: (value: {
		designation?: string;
		department?: string;
		lineManagerId: string | null;
		role: string;
		scopes: Record<string, IResourceScope>;
	}) => void;
	isPending?: boolean;
}

export function MemberProfileDialog({
	isOpen,
	onOpenChange,
	member,
	roleOptions,
	memberOptions,
	scopeOptions,
	onSubmit,
	isPending,
}: MemberProfileDialogProps) {
	const [scopes, setScopes] = useState<Record<string, IResourceScope>>(
		() => member.scopes ?? {},
	);

	const form = useAppForm({
		defaultValues: {
			designation: member.designation ?? "",
			department: member.department ?? "",
			lineManagerId: member.lineManagerId ?? "",
			role: member.role,
		},
		validators: { onSubmit: profileSchema },
		onSubmit: async ({ value }) => {
			onSubmit({
				designation: value.designation,
				department: value.department,
				lineManagerId: value.lineManagerId || null,
				role: value.role,
				scopes,
			});
		},
	});

	return (
		<CreateDialogV2
			title={`Edit ${member.user.name || member.user.email}`}
			description="Staff details, role, and which courses they can reach"
			isOpen={isOpen}
			onOpenChange={onOpenChange}
			modal={false}
		>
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

				<ScopeFields
					initialScopes={member.scopes}
					onChange={setScopes}
					options={scopeOptions}
				/>

				<form.AppForm>
					<div className="flex justify-end gap-3">
						<form.SubmitButton formId={FORM_ID} isPending={isPending}>
							Save member
						</form.SubmitButton>
					</div>
				</form.AppForm>
			</form>
		</CreateDialogV2>
	);
}
