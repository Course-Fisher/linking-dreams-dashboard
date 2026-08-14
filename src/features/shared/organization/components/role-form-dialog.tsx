import { useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	groupForResource,
	MENU_GROUPS,
} from "#/features/shared/organization/menus";
import { useTranslation } from "#/lib/i18n";
import type { IOrganizationRole, IRoleScope } from "../types";
import {
	RoleIdentityArt,
	RolePermissionsArt,
	RoleReviewArt,
	RoleScopeArt,
} from "./organization-illustrations";
import { PermissionToggleList } from "./permission-toggle-list";
import { RoleReview } from "./role-review";
import {
	EMPTY_SCOPE,
	isNarrowed,
	ScopeCategoryStep,
	ScopeCourseStep,
	ScopeInstructorStep,
	ScopeReachStep,
} from "./scope-fields";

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

	const populatedGroups = MENU_GROUPS.map(({ group, titleKey }) => ({
		key: group,
		label: t(titleKey),
		resources: resources.filter(
			(resource) => groupForResource(resource) === group,
		),
	})).filter((group) => group.resources.length > 0);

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

	const steps: StepDef<RoleFormValues>[] = [
		{
			key: "name",
			eyebrow: isEdit ? "Edit" : "New",
			title: "Name this role",
			description: isEdit
				? "The role's identifier, locked once created."
				: "A short, lowercase identifier. It can't be changed later.",
			art: RoleIdentityArt,
			fullWidth: true,
			canAdvance: (v) => isEdit || v.name.trim().length > 0,
			render: () => (
				<div className="max-w-md">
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
				</div>
			),
		},
		{
			key: "reach",
			eyebrow: "Access",
			title: "How much of the platform does this role cover?",
			description:
				"Everything this role sees follows from here, courses, enrolments, transactions, learners, revenue and the activity log.",
			art: RoleScopeArt,
			fullWidth: true,
			canAdvance: () => true,
			render: () => (
				<ScopeReachStep
					restricted={restricted}
					onRestrictedChange={setRestricted}
					onChange={setScope}
				/>
			),
		},
		...(restricted
			? ([
					{
						key: "categories",
						eyebrow: "Access",
						title: "Which categories?",
						description:
							"Pick the categories this role works in. Instructors and their courses are narrowed from these in the next two steps.",
						art: RoleScopeArt,
						fullWidth: true,
						canAdvance: () => !isEmptyScope,
						render: () => (
							<ScopeCategoryStep value={scope} onChange={setScope} />
						),
					},
					{
						key: "instructors",
						eyebrow: "Access",
						title: "Which instructors?",
						description:
							"The people teaching in the categories you picked. Leave it empty to cover all of them.",
						art: RoleScopeArt,
						fullWidth: true,
						canAdvance: () => true,
						render: () => (
							<ScopeInstructorStep value={scope} onChange={setScope} />
						),
					},
					{
						key: "courses",
						eyebrow: "Access",
						title: "Which courses?",
						description:
							"What the levels above resolve to. Name individual courses, or leave it empty to take the lot.",
						art: RoleScopeArt,
						fullWidth: true,
						canAdvance: () => true,
						render: () => <ScopeCourseStep value={scope} onChange={setScope} />,
					},
				] satisfies StepDef<RoleFormValues>[])
			: []),
		...populatedGroups.map(
			(group): StepDef<RoleFormValues> => ({
				key: `permissions-${group.key}`,
				eyebrow: "Permissions",
				title: group.label,
				description:
					"Tick what this role can do here. The switch takes everything a module offers.",
				art: RolePermissionsArt,
				fullWidth: true,
				canAdvance: () => true,
				render: () => (
					<form.AppField name="permission">
						{(field) => (
							<PermissionToggleList
								groups={[group]}
								value={field.state.value}
								onChange={(next) => field.handleChange(next)}
								resourceActions={resourceActions}
								scopeAwareResources={scopeAwareResources}
								isNarrowed={restricted}
							/>
						)}
					</form.AppField>
				),
			}),
		),
		{
			key: "review",
			eyebrow: "Review",
			title: isEdit ? "Review your changes" : "Review this role",
			description: "Check it over, this is what the role will be able to do.",
			art: RoleReviewArt,
			fullWidth: true,
			canAdvance: () => true,
			render: () => (
				<form.Subscribe selector={(s) => s.values}>
					{(values) => (
						<RoleReview
							name={values.name}
							permission={values.permission}
							scope={scope}
							restricted={restricted}
							resourceActions={resourceActions}
						/>
					)}
				</form.Subscribe>
			),
		},
	];

	return (
		<FormDialog
			title={isEdit ? "Edit role" : "Create role"}
			description="Choose which courses this role covers, then what it can do"
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			<form.Subscribe selector={(s) => s.values}>
				{(values) => (
					<FormStepper<RoleFormValues>
						steps={steps}
						values={values}
						eyebrow={isEdit ? "Edit" : "New"}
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
