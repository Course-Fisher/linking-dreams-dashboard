import { useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { Button } from "#/components/ui/button";
import { FieldDescription, FieldLegend, FieldSet } from "#/components/ui/field";
import {
	groupForResource,
	MENU_GROUPS,
} from "#/features/shared/organization/menus";
import { useTranslation } from "#/lib/i18n";
import type { IOrganizationRole, IRoleScope } from "../types";
import { PermissionMatrix } from "./permission-matrix";
import { EMPTY_SCOPE, isNarrowed, RoleScopeField } from "./scope-fields";

const roleSchema = z.object({
	name: z.string().min(1, "Role name is required"),
	permission: z.record(z.string(), z.array(z.string())),
});

type RoleFormValues = z.infer<typeof roleSchema>;

interface RoleFormDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	resources: string[];
	scopeAwareResources: string[];
	resourceActions?: Record<string, string[]>;
	initialValues?: IOrganizationRole;
	onSubmit: (value: RoleFormValues & { scope: IRoleScope }) => void;
	isPending?: boolean;
}

export function RoleFormDialog({
	isOpen,
	onOpenChange,
	resources,
	scopeAwareResources,
	resourceActions,
	initialValues,
	onSubmit,
	isPending,
}: RoleFormDialogProps) {
	const isEdit = !!initialValues;
	const { t } = useTranslation();

	const [scope, setScope] = useState<IRoleScope>(
		() => initialValues?.scope ?? EMPTY_SCOPE,
	);
	const [restricted, setRestricted] = useState(() =>
		isNarrowed(initialValues?.scope),
	);

	const groups = MENU_GROUPS.map(({ group, titleKey }) => ({
		key: group,
		label: t(titleKey),
		resources: resources.filter(
			(resource) => groupForResource(resource) === group,
		),
	}));

	const form = useAppForm({
		defaultValues: {
			name: initialValues?.role ?? "",
			permission: initialValues?.permission ?? ({} as Record<string, string[]>),
		},
		validators: { onSubmit: roleSchema },
		onSubmit: async ({ value }) => {
			onSubmit({
				...value,
				scope: restricted ? scope : EMPTY_SCOPE,
			});
		},
	});

	const isEmptyScope = restricted && !isNarrowed(scope);

	return (
		<FormDialog
			title={isEdit ? "Edit role" : "Create role"}
			description="Choose which courses this role covers, then what it can do"
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			<form
				onSubmit={(event) => {
					event.preventDefault();
					event.stopPropagation();
					void form.handleSubmit();
				}}
				className="flex flex-col gap-6"
			>
				<FieldSet>
					<FieldLegend variant="label">Name</FieldLegend>
					<FieldDescription>
						{isEdit
							? "The role's identifier, locked once created."
							: "A short, lowercase identifier. It can't be changed later."}
					</FieldDescription>
					<form.AppField name="name">
						{(field) => (
							<field.TextField
								label="Role name"
								placeholder="finance-admin"
								disabled={isEdit}
								autoFocus={!isEdit}
							/>
						)}
					</form.AppField>
				</FieldSet>

				<FieldSet>
					<FieldLegend variant="label">Course access</FieldLegend>
					<FieldDescription>
						Everything this role sees follows from here, courses, enrolments,
						transactions, learners, revenue and the activity log.
					</FieldDescription>
					<RoleScopeField
						value={scope}
						restricted={restricted}
						onRestrictedChange={setRestricted}
						onChange={setScope}
					/>
				</FieldSet>

				<FieldSet>
					<FieldLegend variant="label">Permissions</FieldLegend>
					<FieldDescription>
						Anything with View appears in this role's sidebar.
					</FieldDescription>
					<form.AppField name="permission">
						{(field) => (
							<PermissionMatrix
								groups={groups}
								value={field.state.value}
								onChange={(next) => field.handleChange(next)}
								resourceActions={resourceActions}
								scopeAwareResources={scopeAwareResources}
								isNarrowed={restricted}
							/>
						)}
					</form.AppField>
				</FieldSet>

				<div className="flex items-center justify-end gap-2">
					<Button
						type="button"
						variant="outline"
						onClick={() => onOpenChange(false)}
					>
						Cancel
					</Button>
					<Button type="submit" disabled={isPending || isEmptyScope}>
						{isPending
							? isEdit
								? "Saving…"
								: "Creating…"
							: isEdit
								? "Save"
								: "Create"}
					</Button>
				</div>
			</form>
		</FormDialog>
	);
}
