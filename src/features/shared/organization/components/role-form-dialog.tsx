import { useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { FieldDescription, FieldLegend, FieldSet } from "#/components/ui/field";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	groupForResource,
	MENU_GROUPS,
} from "#/features/shared/organization/menus";
import { useTranslation } from "#/lib/i18n";
import type { IOrganizationRole, IResourceScope } from "../types";
import {
	RoleIdentityArt,
	RolePermissionsArt,
} from "./organization-illustrations";
import { PermissionMatrix } from "./permission-matrix";
import { EMPTY_SCOPE, isNarrowed, SCOPED_RESOURCES } from "./scope-fields";

const roleSchema = z.object({
	name: z.string().min(1, "Role name is required"),
	permission: z.record(z.string(), z.array(z.string())),
});

type RoleFormValues = z.infer<typeof roleSchema>;

interface RoleFormDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	resources: string[];
	initialValues?: IOrganizationRole;
	scopeStep: React.ComponentType<{
		resource: string;
		value: IResourceScope;
		restricted: boolean;
		onRestrictedChange: (restricted: boolean) => void;
		onChange: (scope: IResourceScope) => void;
	}>;
	onSubmit: (
		value: RoleFormValues & { scopes: Record<string, IResourceScope> },
	) => void;
	isPending?: boolean;
}

export function RoleFormDialog({
	isOpen,
	onOpenChange,
	resources,
	initialValues,
	scopeStep: ScopeStep,
	onSubmit,
	isPending,
}: RoleFormDialogProps) {
	const isEdit = !!initialValues;
	const { t } = useTranslation();

	const [scopes, setScopes] = useState<Record<string, IResourceScope>>(
		() => initialValues?.scopes ?? {},
	);
	const [restricted, setRestricted] = useState<Record<string, boolean>>(() =>
		Object.fromEntries(
			SCOPED_RESOURCES.map((resource) => [
				resource,
				isNarrowed(initialValues?.scopes?.[resource]),
			]),
		),
	);

	const form = useAppForm({
		defaultValues: {
			name: initialValues?.role ?? "",
			permission: initialValues?.permission ?? ({} as Record<string, string[]>),
		},
		validators: { onSubmit: roleSchema },
		onSubmit: async ({ value }) => {
			onSubmit({
				...value,
				scopes: Object.fromEntries(
					SCOPED_RESOURCES.map((resource) => [
						resource,
						restricted[resource]
							? (scopes[resource] ?? EMPTY_SCOPE)
							: EMPTY_SCOPE,
					]),
				),
			});
		},
	});

	const buildSteps = (values: RoleFormValues): StepDef<RoleFormValues>[] => {
		const steps: StepDef<RoleFormValues>[] = [
			{
				key: "identity",
				eyebrow: "Identity",
				title: "Name this role",
				description: isEdit
					? "The role's identifier, locked once created."
					: "A short, lowercase identifier for this role. It can't be changed later.",
				art: RoleIdentityArt,
				canAdvance: (v) => v.name.trim().length > 0,
				render: () => (
					<form.AppField name="name">
						{(field) => (
							<field.TextField
								label="Role name"
								placeholder="finance-admin"
								disabled={isEdit}
								autoFocus
							/>
						)}
					</form.AppField>
				),
			},
		];

		for (const { group, titleKey } of MENU_GROUPS) {
			const groupResources = resources.filter(
				(resource) => groupForResource(resource) === group,
			);
			if (groupResources.length === 0) continue;

			steps.push({
				key: `permissions:${group}`,
				eyebrow: "Access",
				title: t(titleKey),
				description: "Tick the actions this role can perform in this module.",
				art: RolePermissionsArt,
				canAdvance: () => true,
				render: () => (
					<form.AppField name="permission">
						{(field) => (
							<FieldSet>
								<FieldLegend variant="label">{t(titleKey)}</FieldLegend>
								<FieldDescription>
									Only the modules in this group, the rest have their own
									steps.
								</FieldDescription>
								<PermissionMatrix
									resources={groupResources}
									value={field.state.value}
									onChange={(next) => field.handleChange(next)}
								/>
							</FieldSet>
						)}
					</form.AppField>
				),
			});
		}

		for (const resource of SCOPED_RESOURCES) {
			if (!resources.includes(resource)) continue;
			if ((values.permission?.[resource] ?? []).length === 0) continue;

			steps.push({
				key: `scope:${resource}`,
				eyebrow: "Scope",
				title: `${resource.charAt(0).toUpperCase()}${resource.slice(1)} access`,
				description:
					"Which courses this applies to. Leave on All unless the role should only cover part of the catalogue.",
				art: RolePermissionsArt,
				canAdvance: () => true,
				render: () => (
					<FieldSet>
						<FieldLegend variant="label">Course access</FieldLegend>
						<ScopeStep
							resource={resource}
							value={scopes[resource] ?? EMPTY_SCOPE}
							restricted={!!restricted[resource]}
							onRestrictedChange={(next) =>
								setRestricted((current) => ({ ...current, [resource]: next }))
							}
							onChange={(scope) =>
								setScopes((current) => ({ ...current, [resource]: scope }))
							}
						/>
					</FieldSet>
				),
			});
		}

		return steps;
	};

	return (
		<FormDialog
			title={isEdit ? "Edit" : "Create"}
			description="Choose what this role can do, and which courses it applies to"
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			<form.Subscribe selector={(s) => s.values}>
				{(values) => (
					<FormStepper<RoleFormValues>
						steps={buildSteps(values)}
						values={values}
						eyebrow={isEdit ? "Edit" : "Create"}
						submitLabel={isEdit ? "Save" : "Create"}
						pendingLabel={isEdit ? "Saving…" : "Creating…"}
						isPending={!!isPending}
						onComplete={() => form.handleSubmit()}
						onCancel={() => onOpenChange(false)}
					/>
				)}
			</form.Subscribe>
		</FormDialog>
	);
}
